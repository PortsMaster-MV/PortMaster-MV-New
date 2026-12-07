/* Render cadence for the native GMLoader window. GameMaker Draw events still run. */
#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#ifdef CHECK_HANDOFF
#include <stdio.h>
#endif

#define GL_FRAMEBUFFER 0x8D40u
#define GL_DRAW_FRAMEBUFFER 0x8CA9u
#define GL_DRAW_FRAMEBUFFER_BINDING 0x8CA6u

static __thread bool alternate;
static __thread bool marked_frame;
static __thread bool tracked_target;
static __thread unsigned int framebuffer;
static __thread unsigned int application_framebuffer;

static __thread char *(*next_getenv)(const char *);
static void *(*next_proc)(const char *);
static void (*next_swap)(void *);
static void (*next_get_integer)(unsigned int, int *);
static void (*next_bind)(unsigned int, unsigned int);
static void (*next_clear)(unsigned int);
static void (*next_arrays)(unsigned int, int, int);
static void (*next_elements)(unsigned int, int, unsigned int, const void *);

char *getenv(const char *name)
{
    if (strcmp(name, "ZELDADOI_FRAMESKIP_BEGIN_DRAW") == 0) {
        if (!marked_frame && alternate && next_get_integer && next_bind) {
            int active = 0;
            next_get_integer(GL_DRAW_FRAMEBUFFER_BINDING, &active);
            framebuffer = (unsigned int)active;
            application_framebuffer = framebuffer;
            tracked_target = true;
        }
        marked_frame = true;
        return NULL;
    }
    if (!next_getenv)
        next_getenv = dlsym(RTLD_NEXT, "getenv");
    return next_getenv(name);
}

static bool skip_graphics(void)
{
    /* Other framebuffer targets can be persistent textures or lighting fields. */
    return tracked_target && (framebuffer == 0 || framebuffer == application_framebuffer);
}

static void bind_framebuffer(unsigned int target, unsigned int name)
{
    if (target == GL_FRAMEBUFFER || target == GL_DRAW_FRAMEBUFFER)
        framebuffer = name;
    next_bind(target, name);
}

static void clear_buffers(unsigned int mask)
{
    if (!skip_graphics())
        next_clear(mask);
}

static void draw_arrays(unsigned int mode, int first, int count)
{
    if (!skip_graphics())
        next_arrays(mode, first, count);
}

static void draw_elements(unsigned int mode, int count, unsigned int type, const void *indices)
{
    if (!skip_graphics())
        next_elements(mode, count, type, indices);
}

void *SDL_GL_GetProcAddress(const char *name)
{
    if (!next_proc)
        next_proc = dlsym(RTLD_NEXT, "SDL_GL_GetProcAddress");
    void *address = next_proc(name);
    if (!address)
        return NULL;
    if (strcmp(name, "glBindFramebuffer") == 0) {
        next_bind = address;
        return bind_framebuffer;
    }
    if (strcmp(name, "glGetIntegerv") == 0)
        next_get_integer = address;
    if (strcmp(name, "glClear") == 0) {
        next_clear = address;
        return clear_buffers;
    }
    if (strcmp(name, "glDrawArrays") == 0) {
        next_arrays = address;
        return draw_arrays;
    }
    if (strcmp(name, "glDrawElements") == 0) {
        next_elements = address;
        return draw_elements;
    }
    return address;
}

void SDL_GL_SwapWindow(void *window)
{
    if (!next_swap)
        next_swap = dlsym(RTLD_NEXT, "SDL_GL_SwapWindow");
    bool present = !marked_frame || !alternate;
    if (present)
        next_swap(window);
#ifdef CHECK_HANDOFF
    static __thread unsigned int calls, marked, presented, marked_presented;
    calls++;
    presented += present;
    marked += marked_frame;
    marked_presented += marked_frame && present;
    if (calls % 120 == 0)
        fprintf(stderr, "frameskip probe calls=%u marked=%u presents=%u marked_presents=%u\n",
                calls, marked, presented, marked_presented);
#endif
    alternate = marked_frame && !alternate;
    marked_frame = false;
    tracked_target = false;
}
