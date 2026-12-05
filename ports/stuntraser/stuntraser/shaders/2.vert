#version 310 es
#ifdef GL_ARB_shader_draw_parameters
#extension GL_ARB_shader_draw_parameters : enable
#endif

layout(binding = 0, std140) uniform D
{
    vec4 f[8];
    ivec4 i[8];
} u;

layout(binding = 1) uniform highp usampler2D stun_words;

layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 5) uniform highp usampler2D ti0;
layout(binding = 7) uniform highp usampler2D ti2;
layout(binding = 2) uniform highp sampler2D tc0;
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 8) uniform highp sampler2DArray ta0;
layout(binding = 9) uniform highp sampler2DArray ta1;
layout(binding = 10) uniform highp sampler2DArray ta2;
layout(binding = 11) uniform highp sampler2D tsub;
layout(binding = 12) uniform highp sampler2D taux;

#ifdef GL_ARB_shader_draw_parameters
#define SPIRV_Cross_BaseInstance gl_BaseInstanceARB
#else
uniform int SPIRV_Cross_BaseInstance;
#endif
layout(location = 0) flat out uvec2 v_e;
out vec2 stun_varying_1;

bool keep_to(inout vec2 p0, inout vec2 p1, vec4 r)
{
    p0 = max(p0, r.xy);
    p1 = min(p1, r.zw);
    bool _192 = p0.x < p1.x;
    bool _200;
    if (_192)
    {
        _200 = p0.y < p1.y;
    }
    else
    {
        _200 = _192;
    }
    return _200;
}

int imod(int a, int m)
{
    int r = a % m;
    int _209;
    if (r < 0)
    {
        _209 = r + m;
    }
    else
    {
        _209 = r;
    }
    return _209;
}

int fdiv(int a, int m)
{
    int param = a;
    int param_1 = m;
    return (a - imod(param, param_1)) / m;
}

uint tile_texel(uint t, int x, int y, int s, int cols)
{
    if (((int(t) / cols) * s) >= textureSize(ti0, 0).y)
    {
        return 0u;
    }
    return texelFetch(ti0, ivec2(((int(t) % cols) * s) + x, ((int(t) / cols) * s) + y), 0).x;
}

vec2 m7_line_round(int row)
{
    ivec2 a = u.i[4].xy * ivec2(u.i[4].z + (u.i[4].w * row));
    ivec2 b = u.i[4].xy * ivec2(u.i[4].z + (u.i[4].w * u.i[5].y));
    return vec2(((a & ivec2(-64)) - a) - ((b & ivec2(-64)) - b)) / vec2(256.0);
}

uint m7_texel(inout ivec2 p, int outside, int cols, int tpp)
{
    if (((p.x | p.y) & (-1024)) != 0)
    {
        if (outside == 1)
        {
            return 256u;
        }
        if (outside == 2)
        {
            return texelFetch(ti1, ivec2(((p.x & 7) * tpp) + (tpp / 2), ((p.y & 7) * tpp) + (tpp / 2)), 0).x;
        }
        p &= ivec2(1023);
    }
    return texelFetch(ti0, p, 0).x;
}

vec2 corner(int i)
{
    return vec2(float(((i == 1) || (i == 2)) || (i == 4)), float(((i == 2) || (i == 4)) || (i == 5)));
}

vec4 oriented(inout vec2 n, float depth)
{
    int code = int(u.f[0].w);
    if ((code & 8) != 0)
    {
        n.x = -n.x;
    }
    switch ((code >> 1) & 3)
    {
        case 1:
        {
            n = vec2(-n.y, n.x);
            break;
        }
        case 2:
        {
            n = -n;
            break;
        }
        case 3:
        {
            n = vec2(n.y, -n.x);
            break;
        }
    }
    float _123;
    if ((code & 1) != 0)
    {
        _123 = n.y;
    }
    else
    {
        _123 = -n.y;
    }
    return vec4(n.x, _123, depth, 1.0);
}

vec4 clip_at(vec2 p, float depth)
{
    vec2 param = (p * (vec2(2.0) / u.f[1].xy)) - vec2(1.0);
    float param_1 = depth;
    vec4 _152 = oriented(param, param_1);
    return _152;
}

void main()
{
    int bx = u.i[0].x + ((gl_InstanceID + SPIRV_Cross_BaseInstance) % u.i[0].z);
    int by = u.i[0].y + ((gl_InstanceID + SPIRV_Cross_BaseInstance) / u.i[0].z);
    float m = u.f[6].x;
    vec2 b0 = u.f[6].yz + (vec2(float(bx), float(by)) * m);
    vec2 b1 = b0 + vec2(m);
    vec2 q0 = b0;
    vec2 q1 = b1;
    int kind = u.i[6].x;
    bool high = false;
    vec2 param = q0;
    vec2 param_1 = q1;
    vec4 param_2 = u.f[2];
    bool _432 = keep_to(param, param_1, param_2);
    q0 = param;
    q1 = param_1;
    if (!_432)
    {
        gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
        gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
        return;
    }
    if (kind == 0)
    {
        int sxs = int(u.f[4].x);
        int sys = int(u.f[4].y);
        int lx = (sxs * int(b0.x)) + int(u.f[4].z);
        int ly = (sys * int(b0.y)) + int(u.f[4].w);
        if (u.i[3].w != 0)
        {
            int sx = u.i[5].y;
            int sy = u.i[5].z;
            int hires = u.i[5].w;
            int optw = (hires != 0) ? 16 : 8;
            int _501;
            if (hires != 0)
            {
                _501 = (sx << 1) & 7;
            }
            else
            {
                _501 = sx & 7;
            }
            int fine = _501;
            int param_3 = (lx - (sxs * sx)) + fine;
            int param_4 = optw;
            int col = fdiv(param_3, param_4);
            int first = int((u.i[3].w & 4) != 0);
            if ((col > 0) || (first != 0))
            {
                int w3 = u.i[4].x;
                int h3 = u.i[4].y;
                int x3 = u.i[4].z;
                int y3 = u.i[4].w;
                int bit = u.i[5].x;
                int nsy = sy;
                int look = -1;
                int param_5 = ((((col - 1) + first) * 8) + (x3 & (-8))) >> 3;
                int param_6 = w3;
                int obx = imod(param_5, param_6);
                int param_7 = y3 >> 3;
                int param_8 = h3;
                uint hv = texelFetch(ti2, ivec2(obx, imod(param_7, param_8)), 0).x;
                if ((u.i[3].w & 3) == 2)
                {
                    if (((hv >> uint(bit)) & 1u) != 0u)
                    {
                        if (((hv >> uint(21)) & 1u) != 0u)
                        {
                            nsy = int(hv & 1023u);
                        }
                        else
                        {
                            look = int(hv & 1016u);
                        }
                    }
                }
                else
                {
                    int param_9 = (y3 + 8) >> 3;
                    int param_10 = h3;
                    uint vv = texelFetch(ti2, ivec2(obx, imod(param_9, param_10)), 0).x;
                    if (((hv >> uint(bit)) & 1u) != 0u)
                    {
                        look = int(hv & 1016u);
                    }
                    if (((vv >> uint(bit)) & 1u) != 0u)
                    {
                        nsy = int(vv & 1023u);
                    }
                }
                if (look >= 0)
                {
                    lx += (look - ((sx * sxs) & (-8)));
                }
                ly += (nsy - sy);
            }
        }
        int mw = u.i[1].x;
        int mh = u.i[1].y;
        int tw = u.i[1].z;
        int th = u.i[1].w;
        int tpp = u.i[2].x;
        if (u.i[2].z != 0)
        {
            int param_11 = lx;
            int param_12 = mw * tw;
            lx = imod(param_11, param_12);
            int param_13 = ly;
            int param_14 = mh * th;
            ly = imod(param_13, param_14);
        }
        else
        {
            bool _704 = (lx < 0) || (ly < 0);
            bool _713;
            if (!_704)
            {
                _713 = lx >= (mw * tw);
            }
            else
            {
                _713 = _704;
            }
            bool _722;
            if (!_713)
            {
                _722 = ly >= (mh * th);
            }
            else
            {
                _722 = _713;
            }
            if (_722)
            {
                gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
                gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
                return;
            }
        }
        uint e = texelFetch(ti1, ivec2(lx / tw, ly / th), 0).x;
        int px = lx % tw;
        int py = ly % th;
        if (((e >> uint(20)) & 1u) != 0u)
        {
            px = (tw - 1) - px;
        }
        if (((e >> uint(21)) & 1u) != 0u)
        {
            py = (th - 1) - py;
        }
        uint ch = ((e & 65535u) + uint(px >= 8)) + ((py >= 8) ? 16u : 0u);
        uint param_15 = ch;
        int param_16 = ((px & 7) * tpp) + (tpp / 2);
        int param_17 = ((py & 7) * tpp) + (tpp / 2);
        int param_18 = 8 * tpp;
        int param_19 = u.i[2].y;
        uint c = tile_texel(param_15, param_16, param_17, param_18, param_19);
        if (c == 0u)
        {
            gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
            gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
            return;
        }
        v_e = uvec2(c, (e >> uint(16)) & 7u);
        high = ((e >> uint(19)) & 1u) != 0u;
    }
    else
    {
        int param_20 = int(floor(b0.y));
        ivec2 t = ivec2(floor(vec2(dot(u.f[4].xyz, vec3(b0, 1.0)), dot(u.f[5].xyz, vec3(b0, 1.0))) + m7_line_round(param_20)));
        ivec2 param_21 = t;
        int param_22 = u.i[6].y;
        int param_23 = 0;
        int param_24 = u.i[6].z;
        uint _866 = m7_texel(param_21, param_22, param_23, param_24);
        uint p = _866;
        if (kind == 1)
        {
            if ((p == 0u) || (p == 256u))
            {
                gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
                gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
                return;
            }
            v_e = uvec2(p, 0u);
        }
        else
        {
            bool _884 = p == 256u;
            bool _892;
            if (!_884)
            {
                _892 = (p & 127u) == 0u;
            }
            else
            {
                _892 = _884;
            }
            if (_892)
            {
                gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
                gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
                return;
            }
            v_e = uvec2(p & 127u, 0u);
            high = (p & 128u) != 0u;
        }
    }
    int param_25 = gl_VertexID;
    stun_varying_1 = mix(q0, q1, corner(param_25));
    float _914;
    if (high)
    {
        _914 = u.f[3].z;
    }
    else
    {
        _914 = u.f[3].y;
    }
    vec2 param_26 = stun_varying_1;
    float param_27 = _914;
    gl_Position = clip_at(param_26, param_27);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
    stun_varying_1 *= gl_Position.w;
}

