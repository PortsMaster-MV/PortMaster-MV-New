#version 310 es
#extension GL_OES_sample_variables : require
precision mediump float;
precision highp int;

struct Cover
{
    ivec2 c[16];
    highp float w[16];
    int n;
    int k;
};

layout(binding = 0, std140) uniform D
{
    highp vec4 f[8];
    ivec4 i[8];
} u;

layout(binding = 1) uniform highp usampler2D stun_words;

layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 5) uniform highp usampler2D ti0;
layout(binding = 12) uniform highp sampler2D taux;
layout(binding = 11) uniform highp sampler2D tsub;
layout(binding = 2) uniform highp sampler2D tc0;
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 8) uniform highp sampler2DArray ta0;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 9) uniform highp sampler2DArray ta1;
layout(binding = 10) uniform highp sampler2DArray ta2;
layout(binding = 7) uniform highp usampler2D ti2;

in highp vec2 stun_varying_1;
#define v_p (stun_varying_1 * gl_FragCoord.w)
in highp vec2 stun_varying_0;
layout(location = 0) out highp vec4 o;

highp vec2 nshvc_half(highp vec2 p)
{
    if ((int(u.f[1].z) & 32769) != 32769)
    {
        return vec2(0.0);
    }
    highp vec2 a = dFdx(p);
    highp vec2 b = dFdy(p);
    return (mat2(vec2(b.y, -a.y), vec2(-b.x, a.x)) * vec2(-0.5, 0.0)) / vec2((a.x * b.y) - (b.x * a.y));
}

highp vec2 row_step(highp vec2 p)
{
    highp vec2 b = vec2(u.f[4].y, u.f[5].y);
    highp float r = floor(p.y);
    bool in_up = r > float(u.i[7].z);
    bool in_down = r < (float(u.i[6].w) - 1.0);
    bool _954;
    if (!in_up)
    {
        _954 = u.f[6].x < 100000001504746621987668885504.0;
    }
    else
    {
        _954 = in_up;
    }
    bool has_up = _954;
    bool _963;
    if (!in_down)
    {
        _963 = u.f[7].x < 100000001504746621987668885504.0;
    }
    else
    {
        _963 = in_down;
    }
    bool has_down = _963;
    highp vec2 _966;
    if (in_up)
    {
        _966 = b;
    }
    else
    {
        _966 = u.f[6].xy + (u.f[6].zw * p.x);
    }
    highp vec2 up = _966;
    highp vec2 _985;
    if (in_down)
    {
        _985 = b;
    }
    else
    {
        _985 = u.f[7].xy + (u.f[7].zw * p.x);
    }
    highp vec2 down = _985;
    if (!has_up)
    {
        return mix(b, down, bvec2(has_down));
    }
    if (!has_down)
    {
        return up;
    }
    return mix(down, up, bvec2(dot(up, up) <= dot(down, down)));
}

highp vec2 m7_line_round(int row)
{
    ivec2 a = u.i[4].xy * ivec2(u.i[4].z + (u.i[4].w * row));
    ivec2 b = u.i[4].xy * ivec2(u.i[4].z + (u.i[4].w * u.i[5].y));
    return vec2(((a & ivec2(-64)) - a) - ((b & ivec2(-64)) - b)) / vec2(256.0);
}

int clip_side(inout highp vec2 p[8], int n, int ax, highp float v, highp float s)
{
    int m = 0;
    int _1137;
    highp float _1150;
    highp float _1166;
    highp vec2 r[8];
    for (int i = 0; i < n; i++)
    {
        highp vec2 a = p[i];
        if ((i + 1) == n)
        {
            _1137 = 0;
        }
        else
        {
            _1137 = i + 1;
        }
        highp vec2 b = p[_1137];
        if (ax == 0)
        {
            _1150 = a.x;
        }
        else
        {
            _1150 = a.y;
        }
        highp float da = s * (_1150 - v);
        if (ax == 0)
        {
            _1166 = b.x;
        }
        else
        {
            _1166 = b.y;
        }
        highp float db = s * (_1166 - v);
        if ((da >= 0.0) && (m < 8))
        {
            int _1186 = m;
            m = _1186 + 1;
            r[_1186] = a;
        }
        if (((da >= 0.0) != (db >= 0.0)) && (m < 8))
        {
            int _1200 = m;
            m = _1200 + 1;
            r[_1200] = mix(a, b, vec2(da / (da - db)));
        }
    }
    for (int i_1 = 0; i_1 < m; i_1++)
    {
        p[i_1] = r[i_1];
    }
    return m;
}

highp float polygon_area(highp vec2 p[8], int n)
{
    highp float s = 0.0;
    for (int i = 1; (i + 1) < n; i++)
    {
        highp vec2 a = p[i] - p[0];
        highp vec2 b = p[i + 1] - p[0];
        s += ((a.x * b.y) - (a.y * b.x));
    }
    return abs(s) * 0.5;
}

void cover(highp vec2 t, highp vec2 dx, highp vec2 dy, int size, inout Cover cv)
{
    highp float l = max(length(dx), length(dy)) * 0.984615385532379150390625;
    int k = 0;
    int top = findMSB(size);
    if (l > 1.0)
    {
        int bits = floatBitsToInt(l);
        k = (((bits >> 23) & 255) - 127) + int((bits & 8388607) != 0);
    }
    k = min(k, top);
    highp float sc = 1.0 / float(1 << k);
    highp vec2 c0 = t * sc;
    highp vec2 ex = dx * sc;
    highp vec2 ey = dy * sc;
    highp vec2 hx = ex * 0.5;
    highp vec2 hy = ey * 0.5;
    highp vec2 e = abs(hx) + abs(hy);
    ivec2 i0 = ivec2(floor(c0 - e));
    ivec2 i1 = ivec2(floor(c0 + e));
    highp float area = abs((ex.x * ey.y) - (ex.y * ey.x));
    cv.k = k;
    cv.n = 0;
    if (all(equal(i0, i1)) || (area < 9.999999717180685365747194737196e-10))
    {
        cv.c[0] = ivec2(floor(c0));
        cv.w[0] = 1.0;
        cv.n = 1;
        return;
    }
    highp vec2 c = c0 - vec2(i0);
    highp vec2 poly[8];
    poly[0] = (c - hx) - hy;
    poly[1] = (c + hx) - hy;
    poly[2] = (c + hx) + hy;
    poly[3] = (c - hx) + hy;
    ivec2 n = min(((i1 - i0) + ivec2(1)), ivec2(4));
    highp float inv = 1.0 / area;
    highp vec2 q[8];
    highp vec2 r[8];
    for (int ci = 0; ci < n.x; ci++)
    {
        for (int j = 0; j < 4; j++)
        {
            q[j] = poly[j];
        }
        highp float xa = float(ci);
        highp vec2 param[8] = q;
        int param_1 = 4;
        int param_2 = 0;
        highp float param_3 = xa;
        highp float param_4 = 1.0;
        int _1718 = clip_side(param, param_1, param_2, param_3, param_4);
        q = param;
        int nq = _1718;
        highp vec2 param_5[8] = q;
        int param_6 = nq;
        int param_7 = 0;
        highp float param_8 = xa + 1.0;
        highp float param_9 = -1.0;
        int _1729 = clip_side(param_5, param_6, param_7, param_8, param_9);
        q = param_5;
        nq = _1729;
        if (nq < 3)
        {
            continue;
        }
        for (int cj = 0; cj < n.y; cj++)
        {
            for (int j_1 = 0; j_1 < nq; j_1++)
            {
                r[j_1] = q[j_1];
            }
            highp float ya = float(cj);
            highp vec2 param_10[8] = r;
            int param_11 = nq;
            int param_12 = 1;
            highp float param_13 = ya;
            highp float param_14 = 1.0;
            int _1775 = clip_side(param_10, param_11, param_12, param_13, param_14);
            r = param_10;
            int nr = _1775;
            highp vec2 param_15[8] = r;
            int param_16 = nr;
            int param_17 = 1;
            highp float param_18 = ya + 1.0;
            highp float param_19 = -1.0;
            int _1786 = clip_side(param_15, param_16, param_17, param_18, param_19);
            r = param_15;
            nr = _1786;
            if (nr < 3)
            {
                continue;
            }
            highp vec2 param_20[8] = r;
            int param_21 = nr;
            highp float wt = polygon_area(param_20, param_21);
            bool _1800 = wt > 0.0;
            bool _1806;
            if (_1800)
            {
                _1806 = cv.n < 16;
            }
            else
            {
                _1806 = _1800;
            }
            if (_1806)
            {
                cv.c[cv.n] = i0 + ivec2(ci, cj);
                cv.w[cv.n] = wt * inv;
                cv.n++;
            }
        }
    }
}

highp vec4 gather(highp sampler2D tex, Cover cv, bool rep)
{
    highp vec4 acc = vec4(0.0);
    ivec2 sz = textureSize(tex, cv.k);
    for (int i = 0; i < cv.n; i++)
    {
        ivec2 c = cv.c[i];
        if (rep)
        {
            c &= (sz - ivec2(1));
        }
        else
        {
            bool _1862 = c.x < 0;
            bool _1869;
            if (!_1862)
            {
                _1869 = c.y < 0;
            }
            else
            {
                _1869 = _1862;
            }
            bool _1878;
            if (!_1869)
            {
                _1878 = c.x >= sz.x;
            }
            else
            {
                _1878 = _1869;
            }
            bool _1887;
            if (!_1878)
            {
                _1887 = c.y >= sz.y;
            }
            else
            {
                _1887 = _1878;
            }
            if (_1887)
            {
                continue;
            }
        }
        acc += (texelFetch(tex, c, cv.k) * cv.w[i]);
    }
    return acc;
}

highp vec4 gather(highp sampler2DArray tex, int layer, Cover cv, bool rep)
{
    highp vec4 acc = vec4(0.0);
    ivec2 sz = textureSize(tex, cv.k).xy;
    for (int i = 0; i < cv.n; i++)
    {
        ivec2 c = cv.c[i];
        if (rep)
        {
            c &= (sz - ivec2(1));
        }
        else
        {
            bool _1941 = c.x < 0;
            bool _1948;
            if (!_1941)
            {
                _1948 = c.y < 0;
            }
            else
            {
                _1948 = _1941;
            }
            bool _1957;
            if (!_1948)
            {
                _1957 = c.x >= sz.x;
            }
            else
            {
                _1957 = _1948;
            }
            bool _1966;
            if (!_1957)
            {
                _1966 = c.y >= sz.y;
            }
            else
            {
                _1966 = _1957;
            }
            if (_1966)
            {
                continue;
            }
        }
        acc += (texelFetch(tex, ivec3(c, layer), cv.k) * cv.w[i]);
    }
    return acc;
}

highp vec4 filtered(highp vec2 t, highp vec2 dx, highp vec2 dy)
{
    int outside = u.i[6].y;
    int over = u.i[7].y;
    int kind = u.i[6].x;
    Cover cv;
    highp vec4 c;
    if (outside == 0)
    {
        highp vec2 param = t;
        highp vec2 param_1 = dx;
        highp vec2 param_2 = dy;
        int param_3 = textureSize(tc1, 0).x;
        Cover param_4;
        cover(param, param_1, param_2, param_3, param_4);
        cv = param_4;
        Cover param_5 = cv;
        bool param_6 = true;
        c = gather(tc1, param_5, param_6);
        if (over >= 0)
        {
            int sz = textureSize(ta0, 0).x;
            highp float sc = float(sz) / 1024.0;
            highp vec2 param_7 = t * sc;
            highp vec2 param_8 = dx * sc;
            highp vec2 param_9 = dy * sc;
            int param_10 = sz;
            Cover param_11;
            cover(param_7, param_8, param_9, param_10, param_11);
            cv = param_11;
            int param_12 = over;
            Cover param_13 = cv;
            bool param_14 = true;
            int param_15 = kind - 1;
            Cover param_16 = cv;
            bool param_17 = true;
            highp vec4 _2074 = c;
            highp vec3 _2076 = _2074.xyz + (gather(ta0, param_12, param_13, param_14).xyz - gather(ta0, param_15, param_16, param_17).xyz);
            c.x = _2076.x;
            c.y = _2076.y;
            c.z = _2076.z;
        }
    }
    else
    {
        highp vec2 param_18 = t;
        highp vec2 param_19 = dx;
        highp vec2 param_20 = dy;
        int param_21 = textureSize(tc2, 0).x;
        Cover param_22;
        cover(param_18, param_19, param_20, param_21, param_22);
        cv = param_22;
        Cover param_23 = cv;
        bool param_24 = false;
        c = gather(tc2, param_23, param_24);
        if (over >= 0)
        {
            int sz_1 = textureSize(ta1, 0).x;
            highp float sc_1 = float(sz_1) / 1024.0;
            highp vec2 param_25 = t * sc_1;
            highp vec2 param_26 = dx * sc_1;
            highp vec2 param_27 = dy * sc_1;
            int param_28 = sz_1;
            Cover param_29;
            cover(param_25, param_26, param_27, param_28, param_29);
            cv = param_29;
            int param_30 = over;
            Cover param_31 = cv;
            bool param_32 = false;
            int param_33 = kind - 1;
            Cover param_34 = cv;
            bool param_35 = false;
            highp vec4 _2150 = c;
            highp vec3 _2152 = _2150.xyz + (gather(ta1, param_30, param_31, param_32).xyz - gather(ta1, param_33, param_34, param_35).xyz);
            c.x = _2152.x;
            c.y = _2152.y;
            c.z = _2152.z;
        }
        if (outside == 2)
        {
            highp vec4 t0;
            if (over >= 0)
            {
                highp vec2 param_36 = t;
                highp vec2 param_37 = dx;
                highp vec2 param_38 = dy;
                int param_39 = textureSize(ta0, 0).x;
                Cover param_40;
                cover(param_36, param_37, param_38, param_39, param_40);
                cv = param_40;
                int param_41 = over;
                Cover param_42 = cv;
                bool param_43 = true;
                t0 = gather(ta0, param_41, param_42, param_43);
            }
            else
            {
                highp vec2 param_44 = t;
                highp vec2 param_45 = dx;
                highp vec2 param_46 = dy;
                int param_47 = textureSize(tc1, 0).x;
                Cover param_48;
                cover(param_44, param_45, param_46, param_47, param_48);
                cv = param_48;
                Cover param_49 = cv;
                bool param_50 = true;
                t0 = gather(tc1, param_49, param_50);
            }
            highp vec2 param_51 = t;
            highp vec2 param_52 = dx;
            highp vec2 param_53 = dy;
            int param_54 = textureSize(ta2, 0).x;
            Cover param_55;
            cover(param_51, param_52, param_53, param_54, param_55);
            cv = param_55;
            int param_56 = u.i[5].z;
            Cover param_57 = cv;
            bool param_58 = false;
            highp vec4 r = gather(ta2, param_56, param_57, param_58);
            bool _2231 = over >= 0;
            bool _2237;
            if (_2231)
            {
                _2237 = u.i[5].x >= 0;
            }
            else
            {
                _2237 = _2231;
            }
            if (_2237)
            {
                int sz_2 = textureSize(ta1, 0).x;
                highp float sc_2 = float(sz_2) / 1024.0;
                highp vec2 param_59 = t * sc_2;
                highp vec2 param_60 = dx * sc_2;
                highp vec2 param_61 = dy * sc_2;
                int param_62 = sz_2;
                Cover param_63;
                cover(param_59, param_60, param_61, param_62, param_63);
                cv = param_63;
                int param_64 = u.i[5].x;
                Cover param_65 = cv;
                bool param_66 = false;
                int param_67 = kind + 2;
                Cover param_68 = cv;
                bool param_69 = false;
                highp vec4 _2283 = r;
                highp vec3 _2285 = _2283.xyz + (gather(ta1, param_64, param_65, param_66).xyz - gather(ta1, param_67, param_68, param_69).xyz);
                r.x = _2285.x;
                r.y = _2285.y;
                r.z = _2285.z;
            }
            c += (t0 - r);
        }
    }
    c.w = clamp(c.w, 0.0, 1.0);
    highp vec4 _2301 = c;
    highp float _2305 = c.w;
    highp vec3 _2307 = clamp(_2301.xyz, vec3(0.0), vec3(_2305));
    c.x = _2307.x;
    c.y = _2307.y;
    c.z = _2307.z;
    return c;
}

uint m7_texel(inout ivec2 p, int outside, int cols, int tpp)
{
    if (((p.x | p.y) & (-1024)) != 0)
    {
        if (outside == 1)
        {
            return 256u;
        }
        if (outside == 2)
        {
            return texelFetch(ti1, ivec2(((p.x & 7) * tpp) + (tpp / 2), ((p.y & 7) * tpp) + (tpp / 2)), 0).x;
        }
        p &= ivec2(1023);
    }
    return texelFetch(ti0, p, 0).x;
}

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

void add_texel(inout highp vec4 acc, ivec2 cell, highp float wt)
{
    int kind = u.i[6].x;
    int prow = u.i[2].w;
    ivec2 param = cell;
    int param_1 = u.i[6].y;
    int param_2 = 0;
    int param_3 = u.i[6].z;
    uint _1047 = m7_texel(param, param_1, param_2, param_3);
    uint p = _1047;
    if (p == 256u)
    {
        return;
    }
    if (kind == 1)
    {
        if (p != 0u)
        {
            highp vec3 _1064;
            if (u.i[3].z != 0)
            {
                uint param_4 = p;
                uint param_5 = 0u;
                _1064 = direct(param_4, param_5);
            }
            else
            {
                uint param_6 = p;
                int param_7 = prow;
                _1064 = palette(param_6, param_7);
            }
            acc += vec4(_1064 * wt, wt);
        }
    }
    else
    {
        bool _1091 = (p & 127u) != 0u;
        bool _1100;
        if (_1091)
        {
            _1100 = (p >> uint(7)) == uint(kind - 2);
        }
        else
        {
            _1100 = _1091;
        }
        if (_1100)
        {
            uint param_8 = p & 127u;
            int param_9 = prow;
            acc += vec4(palette(param_8, param_9) * wt, wt);
        }
    }
}

highp vec4 magnified(highp vec2 t, highp vec2 dx, highp vec2 dy)
{
    highp vec4 acc = vec4(0.0);
    highp vec2 hx = dx * 0.5;
    highp vec2 hy = dy * 0.5;
    highp vec2 e = abs(hx) + abs(hy);
    ivec2 i0 = ivec2(floor(t - e));
    ivec2 i1 = ivec2(floor(t + e));
    highp float area = abs((dx.x * dy.y) - (dx.y * dy.x));
    if (all(equal(i0, i1)) || (area < 9.999999717180685365747194737196e-10))
    {
        highp vec4 param = acc;
        ivec2 param_1 = ivec2(floor(t));
        highp float param_2 = 1.0;
        add_texel(param, param_1, param_2);
        acc = param;
        return acc;
    }
    highp vec2 c = t - vec2(i0);
    highp vec2 poly[8];
    poly[0] = (c - hx) - hy;
    poly[1] = (c + hx) - hy;
    poly[2] = (c + hx) + hy;
    poly[3] = (c - hx) + hy;
    ivec2 n = min(((i1 - i0) + ivec2(1)), ivec2(4));
    highp float total = 0.0;
    highp vec2 q[8];
    highp vec2 r[8];
    for (int ci = 0; ci < n.x; ci++)
    {
        for (int k = 0; k < 4; k++)
        {
            q[k] = poly[k];
        }
        highp float xa = float(ci);
        highp vec2 param_3[8] = q;
        int param_4 = 4;
        int param_5 = 0;
        highp float param_6 = xa;
        highp float param_7 = 1.0;
        int _1414 = clip_side(param_3, param_4, param_5, param_6, param_7);
        q = param_3;
        int nq = _1414;
        highp vec2 param_8[8] = q;
        int param_9 = nq;
        int param_10 = 0;
        highp float param_11 = xa + 1.0;
        highp float param_12 = -1.0;
        int _1426 = clip_side(param_8, param_9, param_10, param_11, param_12);
        q = param_8;
        nq = _1426;
        if (nq < 3)
        {
            continue;
        }
        for (int cj = 0; cj < n.y; cj++)
        {
            for (int k_1 = 0; k_1 < nq; k_1++)
            {
                r[k_1] = q[k_1];
            }
            highp float ya = float(cj);
            highp vec2 param_13[8] = r;
            int param_14 = nq;
            int param_15 = 1;
            highp float param_16 = ya;
            highp float param_17 = 1.0;
            int _1472 = clip_side(param_13, param_14, param_15, param_16, param_17);
            r = param_13;
            int nr = _1472;
            highp vec2 param_18[8] = r;
            int param_19 = nr;
            int param_20 = 1;
            highp float param_21 = ya + 1.0;
            highp float param_22 = -1.0;
            int _1483 = clip_side(param_18, param_19, param_20, param_21, param_22);
            r = param_18;
            nr = _1483;
            if (nr < 3)
            {
                continue;
            }
            highp vec2 param_23[8] = r;
            int param_24 = nr;
            highp float wt = polygon_area(param_23, param_24);
            if (wt > 0.0)
            {
                total += wt;
                highp vec4 param_25 = acc;
                ivec2 param_26 = i0 + ivec2(ci, cj);
                highp float param_27 = wt;
                add_texel(param_25, param_26, param_27);
                acc = param_25;
            }
        }
    }
    highp vec4 _1521;
    if (total > 0.0)
    {
        _1521 = acc / vec4(total);
    }
    else
    {
        _1521 = acc;
    }
    return _1521;
}

int cover_mask(highp float cover_1)
{
    int n = int((cover_1 * u.f[0].z) + 0.5);
    int _798;
    if (n >= 31)
    {
        _798 = -1;
    }
    else
    {
        _798 = int((1u << uint(n)) - 1u);
    }
    return _798;
}

bool nshvc_inside(highp vec2 p)
{
    int w = int(u.f[1].x);
    int h = int(u.f[1].y);
    int per = (w + 31) / 32;
    int x = clamp(int(p.x), 0, w - 1);
    int y = clamp(int(p.y), 0, h - 1);
    return ((texelFetch(stun_words, ivec2(int(texelFetch(stun_words, ivec2(int(u.i[7].w - 1) & 1023, int(u.i[7].w - 1) >> 10), 0).r + uint((y * per) + (x >> 5))) & 1023, int(texelFetch(stun_words, ivec2(int(u.i[7].w - 1) & 1023, int(u.i[7].w - 1) >> 10), 0).r + uint((y * per) + (x >> 5))) >> 10), 0).r >> uint(x & 31)) & 1u) != 0u;
}

bool nshvc_region(int mode, bool inside)
{
    bool _270 = mode == 3;
    bool _279;
    if (!_270)
    {
        _279 = (mode == 1) && (!inside);
    }
    else
    {
        _279 = _270;
    }
    bool _287;
    if (!_279)
    {
        _287 = (mode == 2) && inside;
    }
    else
    {
        _287 = _279;
    }
    return _287;
}

highp vec4 nshvc_texel(highp sampler2D t, highp vec2 f)
{
    return texelFetch(t, clamp(ivec2(floor(f)), ivec2(0), textureSize(t, 0) - ivec2(1)), 0);
}

uvec3 nshvc_channels(highp vec3 c)
{
    return uvec3((clamp(c, vec3(0.0), vec3(1.0)) * 255.0) + vec3(0.5));
}

uvec3 nshvc_dim(uvec3 z, uint b, bvec3 fine)
{
    return mix((((((z >> uvec3(3u)) * uvec3(b)) + uvec3(7u)) * uvec3(4370u)) >> uvec3(16u)) << uvec3(3u), (((z * uvec3(b)) + uvec3(7u)) * uvec3(4370u)) >> uvec3(16u), fine);
}

highp vec4 nshvc_maths(highp vec3 col, inout highp float flag, highp vec2 p, highp vec2 hh)
{
    int st = int(u.f[1].z);
    if ((st & 1) == 0)
    {
        return vec4(col, flag);
    }
    bool subtract = (st & 2) != 0;
    bool half_ = (st & 4) != 0;
    bool use_fixed = (st & 8) != 0;
    bool hires = (st & 32768) != 0;
    bool even = (st & 8192) != 0;
    int bright = 15 - ((st >> 9) & 15);
    int fixed_ = int(u.f[1].w);
    highp vec2 f = gl_FragCoord.xy;
    highp vec4 aux = vec4(0.0);
    bool _481 = (st & 16384) != 0;
    bool _496;
    if (_481)
    {
        highp vec2 _485;
        if (even)
        {
            _485 = p - vec2(1.0, 0.0);
        }
        else
        {
            _485 = p;
        }
        highp vec2 param = _485;
        _496 = nshvc_inside(param);
    }
    else
    {
        _496 = _481;
    }
    bool inside = _496;
    int param_1 = (st >> 5) & 3;
    bool param_2 = inside;
    bool clip = nshvc_region(param_1, param_2);
    int param_3 = (st >> 7) & 3;
    bool param_4 = inside;
    bool prevent = nshvc_region(param_3, param_4);
    if (even)
    {
        highp vec2 param_5 = f + hh;
        aux = nshvc_texel(taux, param_5);
        flag = aux.w;
    }
    bool maths = (((st & 16) != 0) && (flag >= 0.5)) && (!prevent);
    uvec3 _537;
    if (clip)
    {
        _537 = uvec3(0u);
    }
    else
    {
        highp vec3 param_6 = col;
        _537 = nshvc_channels(param_6);
    }
    uvec3 c = _537;
    highp vec4 other = vec4(0.0);
    bool transparent = false;
    if ((!maths) && (bright == 15))
    {
        return vec4(vec3(c) / vec3(255.0), 1.0);
    }
    if (maths && (!use_fixed))
    {
        if (even)
        {
            other = vec4(aux.xyz, 1.0);
            highp vec2 param_7 = f + (hh * 2.0);
            transparent = nshvc_texel(tsub, param_7).w < 0.5;
        }
        else
        {
            highp vec2 _592;
            if (hires)
            {
                _592 = f + hh;
            }
            else
            {
                _592 = f;
            }
            highp vec2 param_8 = _592;
            other = nshvc_texel(tsub, param_8);
            transparent = other.w < 0.5;
        }
    }
    uvec3 z = c - (c >> uvec3(5u));
    bvec3 fine = notEqual((z & uvec3(7u)), uvec3(0u));
    if (maths)
    {
        bool halve = half_ && (!clip);
        uvec3 y;
        if (use_fixed)
        {
            y = uvec3(uint(fixed_ & 31), uint((fixed_ >> 5) & 31), uint((fixed_ >> 10) & 31)) << uvec3(3u);
        }
        else
        {
            if (transparent)
            {
                y = uvec3(uint(fixed_ & 31), uint((fixed_ >> 5) & 31), uint((fixed_ >> 10) & 31)) << uvec3(3u);
                halve = false;
            }
            else
            {
                highp vec3 param_9 = other.xyz;
                uvec3 oc = nshvc_channels(param_9);
                y = oc - (oc >> uvec3(5u));
                fine = notEqual((mix(uvec3(0u), uvec3(1u), fine) | mix(uvec3(0u), uvec3(1u), notEqual((y & uvec3(7u)), uvec3(0u)))), uvec3(0u));
            }
        }
        if (subtract)
        {
            z = mix(uvec3(0u), uvec3(1u), greaterThan(z, y)) * (z - y);
        }
        else
        {
            z += y;
        }
        if (halve)
        {
            z = mix((z >> uvec3(4u)) << uvec3(3u), z >> uvec3(1u), fine);
        }
        z = min(z, uvec3(248u));
    }
    if (bright != 15)
    {
        uint sub = uint(st >> 16) & 255u;
        uvec3 param_10 = z;
        uint param_11 = uint(bright);
        bvec3 param_12 = fine;
        uvec3 lo = nshvc_dim(param_10, param_11, param_12);
        if (sub != 0u)
        {
            uvec3 _744;
            if (bright == 14)
            {
                _744 = z;
            }
            else
            {
                uvec3 param_13 = z;
                uint param_14 = uint(bright) + 1u;
                bvec3 param_15 = fine;
                _744 = nshvc_dim(param_13, param_14, param_15);
            }
            uvec3 hi = _744;
            lo += ((((hi - lo) * uvec3(sub)) + uvec3(128u)) >> uvec3(8u));
        }
        z = lo;
    }
    uvec3 r = z + (z >> uvec3(5u));
    return vec4(vec3(r) / vec3(255.0), 1.0);
}

void main()
{
    highp vec2 param = v_p;
    highp vec2 hh = nshvc_half(param);
    highp vec2 param_1 = v_p;
    highp vec2 extra = row_step(param_1) - vec2(u.f[4].y, u.f[5].y);
    highp vec2 dx = dFdx(stun_varying_0) + (extra * dFdx(v_p.y));
    highp vec2 dy = dFdy(stun_varying_0) + (extra * dFdy(v_p.y));
    highp float lx = length(dx);
    highp float ly = length(dy);
    highp vec4 acc = vec4(0.0);
    int param_2 = int(floor(v_p.y));
    highp vec2 t = stun_varying_0 + m7_line_round(param_2);
    bool _2371 = u.i[7].x != 0;
    bool _2378;
    if (_2371)
    {
        _2378 = max(lx, ly) > 1.0;
    }
    else
    {
        _2378 = _2371;
    }
    if (_2378)
    {
        highp vec2 param_3 = t;
        highp vec2 param_4 = dx;
        highp vec2 param_5 = dy;
        acc = filtered(param_3, param_4, param_5);
    }
    else
    {
        highp vec2 param_6 = t;
        highp vec2 param_7 = dx;
        highp vec2 param_8 = dy;
        acc = magnified(param_6, param_7, param_8);
    }
    highp float param_9 = acc.w;
    int m = cover_mask(param_9);
    if (m == 0)
    {
        discard;
    }
    gl_SampleMask[0] = m;
    highp vec3 param_10 = acc.xyz / vec3(acc.w);
    highp float param_11 = u.f[3].x;
    highp vec2 param_12 = v_p;
    highp vec2 param_13 = hh;
    highp vec4 _2428 = nshvc_maths(param_10, param_11, param_12, param_13);
    o = _2428;
}

