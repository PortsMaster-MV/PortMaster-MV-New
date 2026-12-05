#version 310 es
#ifdef GL_ARB_shader_draw_parameters
#extension GL_ARB_shader_draw_parameters : enable
#endif

out highp vec3 stun_varying_15;

layout(binding = 0, std140) uniform D
{
    vec4 f[8];
    ivec4 i[8];
} u;

layout(binding = 1) uniform highp usampler2D stun_words;

layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 2) uniform highp sampler2D tc0;
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 5) uniform highp usampler2D ti0;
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
out vec2 stun_varying_2;
out vec4 stun_varying_1;

uint mesh_word(int k)
{
    return texelFetch(ti1, ivec2(k & 1023, k >> 10), 0).x;
}

float mesh_float(int k)
{
    int param = k;
    return uintBitsToFloat(mesh_word(param));
}

float wordf(int k)
{
    return uintBitsToFloat(texelFetch(stun_words, ivec2(int(k) & 1023, int(k) >> 10), 0).r);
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
    float _89;
    if ((code & 1) != 0)
    {
        _89 = n.y;
    }
    else
    {
        _89 = -n.y;
    }
    return vec4(n.x, _89, depth, 1.0);
}

void main()
{
    int vb = u.i[2].x;
    int k = gl_VertexID * 6;
    int ib = (vb + 20) + ((gl_InstanceID + SPIRV_Cross_BaseInstance) * 4);
    int param = k;
    int param_1 = k + 1;
    int param_2 = k + 2;
    vec3 model = vec3(mesh_float(param), mesh_float(param_1), mesh_float(param_2));
    int param_3 = k + 5;
    uint c = mesh_word(param_3);
    int param_4 = ib;
    int param_5 = ib + 1;
    int param_6 = ib + 2;
    int param_7 = ib + 3;
    vec4 inst = vec4(wordf(param_4), wordf(param_5), wordf(param_6), wordf(param_7));
    int param_8 = vb;
    int param_9 = vb + 1;
    int param_10 = vb + 2;
    vec3 d = ((model * inst.w) + inst.xyz) - vec3(wordf(param_8), wordf(param_9), wordf(param_10));
    int param_11 = vb + 3;
    int param_12 = vb + 4;
    int param_13 = vb + 5;
    int param_14 = vb + 6;
    int param_15 = vb + 7;
    int param_16 = vb + 8;
    int param_17 = vb + 9;
    int param_18 = vb + 10;
    int param_19 = vb + 11;
    vec3 view = vec3(dot(vec3(wordf(param_11), wordf(param_12), wordf(param_13)), d), dot(vec3(wordf(param_14), wordf(param_15), wordf(param_16)), d), dot(vec3(wordf(param_17), wordf(param_18), wordf(param_19)), d));
    int param_20 = vb + 12;
    float f = wordf(param_20);
    int param_21 = vb + 15;
    float near = wordf(param_21);
    int param_22 = vb + 16;
    float da = wordf(param_22);
    int param_23 = vb + 17;
    float db = wordf(param_23);
    int param_24 = vb + 18;
    float dmax = wordf(param_24);
    int param_25 = vb + 13;
    int param_26 = vb + 14;
    vec2 centre = vec2(wordf(param_25), wordf(param_26));
    float Z = view.z;
    vec2 pz = ((centre * Z) + (view.xy * f)) * u.f[6].xy;
    vec2 _336;
    if (abs(Z) > 9.9999999747524270787835121154785e-07)
    {
        _336 = pz / vec2(Z);
    }
    else
    {
        _336 = vec2(0.0);
    }
    vec2 p = _336;
    float dz = (da * Z) - db;
    float z01 = u.f[6].w - u.f[6].z;
    float zc = ((u.f[6].z + (z01 * da)) * Z) - (z01 * db);
    vec2 param_27 = (pz * (vec2(2.0) / u.f[1].xy)) - vec2(Z);
    float param_28 = zc;
    vec4 _387 = oriented(param_27, param_28);
    vec4 g = _387;
    g.w = Z;
    gl_Position = g;
    stun_varying_15[0] = Z - near;
    stun_varying_15[1] = dz;
    stun_varying_15[2] = ((dmax - da) * Z) + db;
    int param_29 = k + 3;
    int param_30 = k + 4;
    stun_varying_0 = vec2(mesh_float(param_29), mesh_float(param_30));
    stun_varying_2 = p;
    stun_varying_1 = vec4(float((c >> uint(16)) & 255u), float((c >> uint(8)) & 255u), float(c & 255u), float(c >> uint(24))) / vec4(255.0);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
    stun_varying_2 *= gl_Position.w;
}

