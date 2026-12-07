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

out vec2 stun_varying_2;
out vec2 stun_varying_0;
out vec4 stun_varying_1;

vec2 corner(int i)
{
    return vec2(float(((i == 1) || (i == 2)) || (i == 4)), float(((i == 2) || (i == 4)) || (i == 5)));
}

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
    float _94;
    if ((code & 1) != 0)
    {
        _94 = n.y;
    }
    else
    {
        _94 = -n.y;
    }
    return vec4(n.x, _94, depth, 1.0);
}

vec4 clip_at(vec2 p, float depth)
{
    vec2 param = (p * (vec2(2.0) / u.f[1].xy)) - vec2(1.0);
    float param_1 = depth;
    vec4 _123 = oriented(param, param_1);
    return _123;
}

void main()
{
    int line = gl_VertexID / 6;
    int param = gl_VertexID % 6;
    vec2 k = corner(param);
    int a = u.i[0].x + (line * 14);
    int b = a + 7;
    int e = (k.x < 0.5) ? a : b;
    int param_1 = a;
    int param_2 = a + 1;
    vec2 pa = vec2(wordf(param_1), wordf(param_2));
    int param_3 = b;
    int param_4 = b + 1;
    vec2 pb = vec2(wordf(param_3), wordf(param_4));
    vec2 d = pb - pa;
    int param_5 = e + 3;
    float w = wordf(param_5);
    int param_6 = e + 6;
    uint c = word(param_6);
    if (w == 0.0)
    {
        w = 1.0;
    }
    vec2 _240;
    if (dot(d, d) > 0.0)
    {
        _240 = normalize(d);
    }
    else
    {
        _240 = vec2(1.0, 0.0);
    }
    vec2 along = _240;
    vec2 across = vec2(-along.y, along.x);
    vec2 _259;
    if (k.x < 0.5)
    {
        _259 = pa - (along * 0.5);
    }
    else
    {
        _259 = pb + (along * 0.5);
    }
    vec2 p = _259 + (across * (k.y - 0.5));
    stun_varying_2 = p * u.f[6].xy;
    int param_7 = e + 2;
    vec2 param_8 = stun_varying_2;
    float param_9 = mix(u.f[6].z, u.f[6].w, wordf(param_7));
    gl_Position = clip_at(param_8, param_9) * w;
    int param_10 = e + 4;
    int param_11 = e + 5;
    stun_varying_0 = vec2(wordf(param_10), wordf(param_11));
    stun_varying_1 = vec4(float((c >> uint(16)) & 255u), float((c >> uint(8)) & 255u), float(c & 255u), float(c >> uint(24))) / vec4(255.0);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
    stun_varying_2 *= gl_Position.w;
}

