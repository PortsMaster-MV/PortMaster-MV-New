#version 320 es
precision mediump float;
precision highp int;

layout(binding = 0, std140) uniform D
{
    highp vec4 f[8];
    ivec4 i[8];
} u;

layout(binding = 1) uniform highp usampler2D stun_words;

layout(binding = 2) uniform highp sampler2D tc0;
layout(binding = 5) uniform highp usampler2D ti0;
layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 7) uniform highp usampler2D ti2;
layout(binding = 8) uniform highp sampler2DArray ta0;
layout(binding = 9) uniform highp sampler2DArray ta1;
layout(binding = 10) uniform highp sampler2DArray ta2;
layout(binding = 11) uniform highp sampler2D tsub;
layout(binding = 12) uniform highp sampler2D taux;

layout(location = 0) out highp vec4 o;

highp vec3 bgr15(uint c)
{
    uvec3 v = uvec3(c & 31u, (c >> uint(5)) & 31u, (c >> uint(10)) & 31u);
    return vec3((v << uvec3(ivec3(3))) | (v >> uvec3(ivec3(2)))) / vec3(255.0);
}

highp vec3 direct(uint c, uint p)
{
    uint param = ((((c & 7u) << uint(2)) | ((p & 1u) << uint(1))) | ((((c & 56u) >> uint(1)) | (p & 2u)) << uint(5))) | ((((c & 192u) >> uint(3)) | (p & 4u)) << uint(10));
    return bgr15(param);
}

highp vec3 palette(uint e, int v)
{
    return texelFetch(tc0, ivec2(int(e), v), 0).xyz;
}

highp vec4 tint_of(uint t, int kind)
{
    if (kind == 1)
    {
        highp vec4 _122;
        if (t != 0u)
        {
            highp vec3 _137;
            if (u.i[3].z != 0)
            {
                uint param = t;
                uint param_1 = 0u;
                _137 = direct(param, param_1);
            }
            else
            {
                uint param_2 = t;
                int param_3 = u.i[2].w;
                _137 = palette(param_2, param_3);
            }
            _122 = vec4(_137, 1.0);
        }
        else
        {
            _122 = vec4(0.0);
        }
        return _122;
    }
    bool _166 = (t & 127u) != 0u;
    bool _176;
    if (_166)
    {
        _176 = (t >> uint(7)) == uint(kind - 2);
    }
    else
    {
        _176 = _166;
    }
    if (_176)
    {
        uint param_4 = t & 127u;
        int param_5 = u.i[2].w;
        return vec4(palette(param_4, param_5), 1.0);
    }
    return vec4(0.0);
}

void main()
{
    ivec2 p = ivec2(gl_FragCoord.xy);
    int kind = u.i[6].x;
    int tpp = u.i[0].y;
    int b = u.i[0].z;
    ivec4 sum = ivec4(0);
    int n = b * b;
    uint _249;
    for (int j = 0; j < b; j++)
    {
        for (int i = 0; i < b; i++)
        {
            ivec2 q = (p * ivec2(b)) + ivec2(i, j);
            if (u.i[0].x == 0)
            {
                _249 = texelFetch(ti0, q, 0).x;
            }
            else
            {
                _249 = texelFetch(ti1, ((q & ivec2(7)) * ivec2(tpp)) + ivec2(tpp / 2), 0).x;
            }
            uint t = _249;
            uint param = t;
            int param_1 = kind;
            sum += ivec4(floor((tint_of(param, param_1) * 255.0) + vec4(0.5)));
        }
    }
    o = vec4((sum + ivec4(n / 2)) / ivec4(n)) / vec4(255.0);
}

