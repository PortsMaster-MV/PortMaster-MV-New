#version 310 es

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

out vec2 stun_varying_0;
out vec2 stun_varying_1;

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
    vec4 r = u.f[2];
    int param = gl_VertexID;
    vec2 p = mix(r.xy, r.zw, corner(param));
    stun_varying_0 = vec2(dot(u.f[4].xyz, vec3(p, 1.0)), dot(u.f[5].xyz, vec3(p, 1.0)));
    stun_varying_1 = p;
    float _189;
    if (u.i[6].x == 3)
    {
        _189 = u.f[3].z;
    }
    else
    {
        _189 = u.f[3].y;
    }
    vec2 param_1 = p;
    float param_2 = _189;
    gl_Position = clip_at(param_1, param_2);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
    stun_varying_1 *= gl_Position.w;
}

