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

layout(binding = 5) uniform highp usampler2D ti0;
layout(binding = 2) uniform highp sampler2D tc0;
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 7) uniform highp usampler2D ti2;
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
layout(location = 0) flat out uint v_tile;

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
    float _86;
    if ((code & 1) != 0)
    {
        _86 = n.y;
    }
    else
    {
        _86 = -n.y;
    }
    return vec4(n.x, _86, depth, 1.0);
}

vec4 clip_at(vec2 p, float depth)
{
    vec2 param = (p * (vec2(2.0) / u.f[1].xy)) - vec2(1.0);
    float param_1 = depth;
    vec4 _115 = oriented(param, param_1);
    return _115;
}

void main()
{
    int mx = (gl_InstanceID + SPIRV_Cross_BaseInstance) % 128;
    int my = (gl_InstanceID + SPIRV_Cross_BaseInstance) / 128;
    bool _158 = mx < u.i[0].x;
    bool _165;
    if (_158)
    {
        _165 = my < u.i[0].y;
    }
    else
    {
        _165 = _158;
    }
    uint _167;
    if (_165)
    {
        _167 = texelFetch(ti0, ivec2(mx, my), 0).x & 255u;
    }
    else
    {
        _167 = 0u;
    }
    v_tile = _167;
    int param = gl_VertexID;
    vec2 param_1 = (vec2(float(mx), float(my)) + corner(param)) * 8.0;
    float param_2 = 0.0;
    gl_Position = clip_at(param_1, param_2);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
}

