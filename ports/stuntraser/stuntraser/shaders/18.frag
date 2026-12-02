#version 320 es
precision mediump float;
precision highp int;

layout(binding = 0, std140) uniform D
{
    highp vec4 f[8];
    ivec4 i[8];
} u;

layout(binding = 2) uniform highp sampler2D tc0;

layout(location = 0) out highp vec4 o;

void main()
{
    ivec2 p = ivec2(gl_FragCoord.xy);
    ivec2 s = textureSize(tc0, 0);
    ivec2 q = p;
    int r = u.i[0].x & 3;
    if (r == 1)
    {
        q = ivec2(p.y, (s.y - 1) - p.x);
    }
    else
    {
        if (r == 2)
        {
            q = (s - ivec2(1)) - p;
        }
        else
        {
            if (r == 3)
            {
                q = ivec2((s.x - 1) - p.y, p.x);
            }
        }
    }
    if (u.i[0].y != 0)
    {
        q.x = (s.x - 1) - q.x;
    }
    o = texelFetch(tc0, q, 0);
}

