#version 320 es

layout(binding = 0, std140) uniform D
{
    vec4 f[8];
    ivec4 i[8];
} u;

layout(binding = 1) uniform highp usampler2D stun_words;

layout(binding = 2) uniform highp sampler2D tc0;
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 5) uniform highp usampler2D ti0;
layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 7) uniform highp usampler2D ti2;
layout(binding = 8) uniform highp sampler2DArray ta0;
layout(binding = 9) uniform highp sampler2DArray ta1;
layout(binding = 10) uniform highp sampler2DArray ta2;
layout(binding = 11) uniform highp sampler2D tsub;
layout(binding = 12) uniform highp sampler2D taux;

layout(location = 0) out vec2 v_uv;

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

vec4 clip_at_target(vec2 p)
{
    vec2 param = (p * (vec2(2.0) / u.f[0].xy)) - vec2(1.0);
    float param_1 = 0.0;
    vec4 _115 = oriented(param, param_1);
    return _115;
}

void main()
{
    int param = gl_VertexID;
    vec2 k = corner(param);
    vec2 a = u.f[4].xy;
    vec2 b = u.f[4].zw;
    vec2 c = u.f[5].xy;
    v_uv = k * vec2(u.i[0].xy);
    vec2 param_1 = (a + ((b - a) * k.x)) + ((c - a) * k.y);
    gl_Position = clip_at_target(param_1);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
}

