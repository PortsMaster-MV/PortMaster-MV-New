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

layout(location = 0) in highp vec2 v_uv;
layout(location = 0) out highp vec4 o;

void main()
{
    ivec2 last = u.i[0].xy - ivec2(1);
    highp vec2 f = v_uv - vec2(0.5);
    highp vec2 b = floor(f);
    highp vec2 t = f - b;
    highp vec4 acc = vec4(0.0);
    highp float _88;
    highp float _102;
    for (int j = 0; j < 2; j++)
    {
        for (int i = 0; i < 2; i++)
        {
            highp vec4 c = texelFetch(tc0, clamp(ivec2(b) + ivec2(i, j), ivec2(0), last), 0);
            if (i == 0)
            {
                _88 = 1.0 - t.x;
            }
            else
            {
                _88 = t.x;
            }
            if (j == 0)
            {
                _102 = 1.0 - t.y;
            }
            else
            {
                _102 = t.y;
            }
            highp float wt = (_88 * _102) * c.w;
            acc += vec4(c.xyz * wt, wt);
        }
    }
    if (acc.w <= 0.0)
    {
        discard;
    }
    highp float a = acc.w * u.f[3].x;
    o = vec4((acc.xyz / vec3(acc.w)) * a, a);
}

