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
out vec2 stun_varying_2;
out vec4 stun_varying_1;

float wordf(int k)
{
    return uintBitsToFloat(texelFetch(stun_words, ivec2(int(k) & 1023, int(k) >> 10), 0).r);
}

uint word(int k)
{
    return texelFetch(stun_words, ivec2(int(k) & 1023, int(k) >> 10), 0).r;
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
    float _90;
    if ((code & 1) != 0)
    {
        _90 = n.y;
    }
    else
    {
        _90 = -n.y;
    }
    return vec4(n.x, _90, depth, 1.0);
}

vec4 clip_at(vec2 p, float depth)
{
    vec2 param = (p * (vec2(2.0) / u.f[1].xy)) - vec2(1.0);
    float param_1 = depth;
    vec4 _119 = oriented(param, param_1);
    return _119;
}

void main()
{
    int k = u.i[0].x + (gl_VertexID * 7);
    int param = k + 3;
    float w = wordf(param);
    int param_1 = k + 6;
    uint c = word(param_1);
    if (w == 0.0)
    {
        w = 1.0;
    }
    int param_2 = k;
    int param_3 = k + 1;
    vec2 p = vec2(wordf(param_2), wordf(param_3)) * u.f[6].xy;
    int param_4 = k + 2;
    vec2 param_5 = p;
    float param_6 = mix(u.f[6].z, u.f[6].w, wordf(param_4));
    gl_Position = clip_at(param_5, param_6) * w;
    int param_7 = k + 4;
    int param_8 = k + 5;
    stun_varying_0 = vec2(wordf(param_7), wordf(param_8));
    stun_varying_2 = p;
    stun_varying_1 = vec4(float((c >> uint(16)) & 255u), float((c >> uint(8)) & 255u), float(c & 255u), float(c >> uint(24))) / vec4(255.0);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
    stun_varying_2 *= gl_Position.w;
}

