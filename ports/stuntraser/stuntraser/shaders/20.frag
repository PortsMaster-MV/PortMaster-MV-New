#version 320 es
precision mediump float;
precision highp int;

layout(binding = 2) uniform highp sampler2DArray tc0;

layout(location = 0) out highp vec4 o;

ivec4 whole(highp vec4 v)
{
    return ivec4(floor((v * 255.0) + vec4(0.5)));
}

void main()
{
    ivec2 p = ivec2(gl_FragCoord.xy) * ivec2(2);
    ivec2 last = textureSize(tc0, 0).xy - ivec2(1);
    highp vec4 param = texelFetch(tc0, ivec3(min(p, last), 0), 0);
    highp vec4 param_1 = texelFetch(tc0, ivec3(min((p + ivec2(1, 0)), last), 0), 0);
    highp vec4 param_2 = texelFetch(tc0, ivec3(min((p + ivec2(0, 1)), last), 0), 0);
    highp vec4 param_3 = texelFetch(tc0, ivec3(min((p + ivec2(1)), last), 0), 0);
    ivec4 sum = ((whole(param) + whole(param_1)) + whole(param_2)) + whole(param_3);
    o = vec4((sum + ivec4(2)) >> ivec4(2)) / vec4(255.0);
}

