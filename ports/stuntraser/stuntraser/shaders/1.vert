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

layout(binding = 7) uniform highp usampler2D ti2;
layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 2) uniform highp sampler2D tc0;
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 5) uniform highp usampler2D ti0;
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
layout(location = 1) flat out uvec2 v_e;
layout(location = 3) flat out ivec2 v_o;

int imod(int a, int m)
{
    int r = a % m;
    int _192;
    if (r < 0)
    {
        _192 = r + m;
    }
    else
    {
        _192 = r;
    }
    return _192;
}

bool keep_to(inout vec2 p0, inout vec2 p1, vec4 r)
{
    p0 = max(p0, r.xy);
    p1 = min(p1, r.zw);
    bool _175 = p0.x < p1.x;
    bool _183;
    if (_175)
    {
        _183 = p0.y < p1.y;
    }
    else
    {
        _183 = _175;
    }
    return _183;
}

int fdiv(int a, int m)
{
    int param = a;
    int param_1 = m;
    return (a - imod(param, param_1)) / m;
}

vec2 corner(int i)
{
    return vec2(float(((i == 1) || (i == 2)) || (i == 4)), float(((i == 2) || (i == 4)) || (i == 5)));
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
    float _106;
    if ((code & 1) != 0)
    {
        _106 = n.y;
    }
    else
    {
        _106 = -n.y;
    }
    return vec4(n.x, _106, depth, 1.0);
}

vec4 clip_at(vec2 p, float depth)
{
    vec2 param = (p * (vec2(2.0) / u.f[1].xy)) - vec2(1.0);
    float param_1 = depth;
    vec4 _135 = oriented(param, param_1);
    return _135;
}

void main()
{
    int cols = u.i[0].z;
    int c = u.i[0].x + ((gl_InstanceID + SPIRV_Cross_BaseInstance) % cols);
    int ri = (gl_InstanceID + SPIRV_Cross_BaseInstance) / cols;
    vec4 r = u.f[2];
    vec2 sc = u.f[4].xy;
    float offx = u.f[4].z;
    float offy = u.f[4].w;
    int cc = c;
    if (u.i[3].w != 0)
    {
        int sx = u.i[5].y;
        int sy = u.i[5].z;
        int hires = u.i[5].w;
        int optw = (hires != 0) ? 16 : 8;
        int _279;
        if (hires != 0)
        {
            _279 = (sx << 1) & 7;
        }
        else
        {
            _279 = sx & 7;
        }
        int fine = _279;
        float hx = float((c * 8) + 4) - (sc.x * float(sx));
        int col = int(floor((hx + float(fine)) / float(optw)));
        int first = int((u.i[3].w & 4) != 0);
        if ((col > 0) || (first != 0))
        {
            int w3 = u.i[4].x;
            int h3 = u.i[4].y;
            int x3 = u.i[4].z;
            int y3 = u.i[4].w;
            int bit = u.i[5].x;
            int nsy = sy;
            int look = -1;
            int param = ((((col - 1) + first) * 8) + (x3 & (-8))) >> 3;
            int param_1 = w3;
            int bx = imod(param, param_1);
            int param_2 = y3 >> 3;
            int param_3 = h3;
            uint hv = texelFetch(ti2, ivec2(bx, imod(param_2, param_3)), 0).x;
            if ((u.i[3].w & 3) == 2)
            {
                if (((hv >> uint(bit)) & 1u) != 0u)
                {
                    if (((hv >> uint(21)) & 1u) != 0u)
                    {
                        nsy = int(hv & 1023u);
                    }
                    else
                    {
                        look = int(hv & 1016u);
                    }
                }
            }
            else
            {
                int param_4 = (y3 + 8) >> 3;
                int param_5 = h3;
                uint vv = texelFetch(ti2, ivec2(bx, imod(param_4, param_5)), 0).x;
                if (((hv >> uint(bit)) & 1u) != 0u)
                {
                    look = int(hv & 1016u);
                }
                if (((vv >> uint(bit)) & 1u) != 0u)
                {
                    nsy = int(vv & 1023u);
                }
            }
            if (look >= 0)
            {
                cc = c + ((look - ((sx * int(sc.x)) & (-8))) / 8);
            }
            offy += float(nsy - sy);
        }
    }
    int row = int(floor(((sc.y * r.y) + offy) / 8.0)) + ri;
    vec2 p0 = (vec2(float(c * 8), float(row * 8)) - vec2(offx, offy)) / sc;
    vec2 p1 = (vec2(float((c * 8) + 8), float((row * 8) + 8)) - vec2(offx, offy)) / sc;
    vec2 q0 = p0;
    vec2 q1 = p1;
    vec2 param_6 = q0;
    vec2 param_7 = q1;
    vec4 param_8 = r;
    bool _517 = keep_to(param_6, param_7, param_8);
    q0 = param_6;
    q1 = param_7;
    if (!_517)
    {
        gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
        gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
        return;
    }
    int mw = u.i[1].x;
    int mh = u.i[1].y;
    int tw = u.i[1].z;
    int th = u.i[1].w;
    int param_9 = cc * 8;
    int param_10 = tw;
    int tx = fdiv(param_9, param_10);
    int param_11 = row * 8;
    int param_12 = th;
    int ty = fdiv(param_11, param_12);
    if (u.i[2].z != 0)
    {
        int param_13 = tx;
        int param_14 = mw;
        tx = imod(param_13, param_14);
        int param_15 = ty;
        int param_16 = mh;
        ty = imod(param_15, param_16);
    }
    else
    {
        if ((((tx < 0) || (ty < 0)) || (tx >= mw)) || (ty >= mh))
        {
            gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
            gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
            return;
        }
    }
    uint e = texelFetch(ti1, ivec2(tx, ty), 0).x;
    bool hf = ((e >> uint(20)) & 1u) != 0u;
    bool vf = ((e >> uint(21)) & 1u) != 0u;
    int param_17 = cc;
    int param_18 = tw / 8;
    int subx = imod(param_17, param_18);
    int param_19 = row;
    int param_20 = th / 8;
    int suby = imod(param_19, param_20);
    if (hf)
    {
        subx = ((tw / 8) - 1) - subx;
    }
    if (vf)
    {
        suby = ((th / 8) - 1) - suby;
    }
    int param_21 = gl_VertexID;
    vec2 p = mix(q0, q1, corner(param_21));
    vec2 t = ((p - p0) / (p1 - p0)) * 8.0;
    if (hf)
    {
        t.x = 8.0 - t.x;
    }
    if (vf)
    {
        t.y = 8.0 - t.y;
    }
    stun_varying_0 = t * float(u.i[2].x);
    stun_varying_2 = p;
    v_e = uvec2(((e & 65535u) + uint(subx)) + (16u * uint(suby)), (e >> uint(16)) & 7u);
    uint tile = v_e.x;
    uint _712;
    if (tile < uint(u.i[6].z))
    {
        int param_22 = u.i[6].y + int(tile >> uint(4));
        _712 = (word(param_22) >> ((tile & 15u) * 2u)) & 3u;
    }
    else
    {
        _712 = 0u;
    }
    uint cl = _712;
    if (int(cl) != u.i[6].x)
    {
        gl_Position = vec4(4.0, 4.0, 4.0, 1.0);
        gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
        return;
    }
    int ti = int(tile);
    int ts = 8 * u.i[2].x;
    int tc = u.i[2].y;
    v_o = ivec2((ti % tc) * ts, (ti / tc) * ts);
    float _768;
    if (((e >> uint(19)) & 1u) != 0u)
    {
        _768 = u.f[3].z;
    }
    else
    {
        _768 = u.f[3].y;
    }
    vec2 param_23 = p;
    float param_24 = _768;
    gl_Position = clip_at(param_23, param_24);
    gl_Position.z = 2.0 * gl_Position.z - gl_Position.w;
    stun_varying_2 *= gl_Position.w;
}

