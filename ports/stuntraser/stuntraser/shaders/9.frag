#version 310 es
precision mediump float;
precision highp int;

layout(binding = 0, std140) uniform D
{
    highp vec4 f[8];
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

layout(location = 0) out uint o;
layout(location = 0) flat in uint v_tile;

void main()
{
    int cols = u.i[0].z;
    int tpp = u.i[0].w;
    int s = 8 * tpp;
    ivec2 p = ivec2(gl_FragCoord.xy) & ivec2(7);
    uint _67;
    if (((int(v_tile) / cols) * s) >= textureSize(ti1, 0).y)
    {
        _67 = 0u;
    }
    else
    {
        _67 = texelFetch(ti1, ivec2((((int(v_tile) % cols) * s) + (p.x * tpp)) + (tpp / 2), (((int(v_tile) / cols) * s) + (p.y * tpp)) + (tpp / 2)), 0).x;
    }
    o = _67;
}

