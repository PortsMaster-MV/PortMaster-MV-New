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

#ifdef GL_ARB_shader_draw_parameters
#define SPIRV_Cross_BaseInstance gl_BaseInstanceARB
#else
uniform int SPIRV_Cross_BaseInstance;
#endif
out vec2 stun_varying_0;
layout(location = 1) flat out uvec3 v_s;
out vec2 stun_varying_2;

uint word(int k)
{
    return texelFetch(stun_words, ivec2(int(k) & 1023, int(k) >> 10), 0).r;
}

bool keep_to(inout vec2 p0, inout vec2 p1, vec4 r)
{
    p0 = max(p0, r.xy);
    p1 = min(p1, r.zw);
    bool _166 = p0.x < p1.x;
    bool _174;
    if (_166)
    {
        _174 = p0.y < p1.y;
    }
    else
    {
        _174 = _166;
    }
    return _174;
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
    float _97;
    if ((code & 1) != 0)
    {
        _97 = n.y;
    }
    else
    {
        _97 = -n.y;
    }
    return vec4(n.x, _97, depth, 1.0);
}

vec4 clip_at(vec2 p, float depth)
{
    vec2 param = (p * (vec2(2.0) / u.f[1].xy)) - vec2(1.0);
    float param_1 = depth;
    vec4 _126 = oriented(param, param_1);
    return _126;
}

void main()
{
    int k = u.i[0].x + ((gl_InstanceID + SPIRV_Cross_BaseInstance) * 10);
    int param = k;
    int param_1 = k + 1;
    vec2 p0 = vec2(float(int(word(param))), float(int(word(param_1))));
    int param_2 = k + 2;
    int param_3 = k + 3;
    vec2 p1 = vec2(float(int(word(param_2))), float(int(word(param_3))));
    int param_4 = k + 5;
    vec2 l0 = vec2(0.0, float(int(word(param_4))));
    int param_5 = k + 6;
    uint size = word(param_5);
    int param_6 = k + 7;
    uint n = word(param_6);
    int param_7 = k + 8;
    int param_8 = k + 9;
    vec2 fr = vec2(float(int(word(param_7))), float(int(word(param_8)))) / vec2(256.0);
    p0 += fr;
    p1 += fr;
    vec2 q0 = p0;
    vec2 q1 = p1;
    vec2 param_9 = q0;
    vec2 param_10 = q1;
    vec4 param_11 = u.f[2];
    bool _280 = keep_to(param_9, param_10, param_11);
    q0 = param_9;
    q1 = param_10;
    if (!_280)
    {
        gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
        gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
        return;
    }
    int param_12 = gl_VertexID;
    vec2 p = mix(q0, q1, corner(param_12));
    vec2 t = l0 + ((p - p0) * vec2(1.0, u.f[3].z));
    if (((n >> uint(21)) & 1u) != 0u)
    {
        t.x = float((size & 65535u) * 8u) - t.x;
    }
    if (((n >> uint(22)) & 1u) != 0u)
    {
        float w = float((size & 65535u) * 8u);
        float h = float((size >> uint(16)) * 8u);
        float top = h;
        if (h == (2.0 * w))
        {
            float _360;
            if (l0.y < w)
            {
                _360 = w;
            }
            else
            {
                _360 = 3.0 * w;
            }
            top = _360;
        }
        t.y = top - t.y;
    }
    stun_varying_0 = t * float(u.i[0].z);
    int param_13 = k + 4;
    v_s = uvec3(n, size, word(param_13));
    stun_varying_2 = p;
    vec2 param_14 = p;
    float param_15 = u.f[4][int((n >> uint(19)) & 3u)];
    gl_Position = clip_at(param_14, param_15);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
    stun_varying_2 *= gl_Position.w;
}

