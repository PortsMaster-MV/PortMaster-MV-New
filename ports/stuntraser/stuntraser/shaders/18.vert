#version 310 es

layout(binding = 0, std140) uniform D
{
    vec4 f[8];
    ivec4 i[8];
} u;

void main()
{
    int i = gl_VertexID;
    vec2 k = vec2(float(((i == 1) || (i == 2)) || (i == 4)), float(((i == 2) || (i == 4)) || (i == 5)));
    gl_Position = vec4((k.x * 2.0) - 1.0, ((k.y * 2.0) - 1.0) * (((int(u.f[0].w) & 1) != 0) ? 1.0 : (-1.0)), 0.0, 1.0);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
}

