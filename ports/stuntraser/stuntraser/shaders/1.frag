#version 310 es
#extension GL_OES_sample_variables : require
precision mediump float;
precision highp int;

layout(binding = 0, std140) uniform D
{
    highp vec4 f[8];
    ivec4 i[8];
} u;

layout(binding = 1) uniform highp usampler2D stun_words;

layout(binding = 12) uniform highp sampler2D taux;
layout(binding = 11) uniform highp sampler2D tsub;
layout(binding = 2) uniform highp sampler2D tc0;
layout(binding = 5) uniform highp usampler2D ti0;
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 7) uniform highp usampler2D ti2;
layout(binding = 8) uniform highp sampler2DArray ta0;
layout(binding = 9) uniform highp sampler2DArray ta1;
layout(binding = 10) uniform highp sampler2DArray ta2;

in highp vec2 stun_varying_2;
#define v_p (stun_varying_2 * gl_FragCoord.w)
in highp vec2 stun_varying_0;
layout(location = 3) flat in ivec2 v_o;
layout(location = 0) out highp vec4 o;
layout(location = 1) flat in uvec2 v_e;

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

uint word(int k)
{
    return texelFetch(stun_words, ivec2(int(k) & 1023, int(k) >> 10), 0).r;
}

int row_palette(highp vec2 p)
{
    if (u.i[7].x > 0)
    {
        return u.i[7].x - 1;
    }
    int r = clamp(int(floor(p.y)), 0, int(u.f[1].y) - 1);
    int k = u.i[7].w + (r * 2);
    int param = k;
    int first = int(word(param));
    int param_1 = k + 1;
    int n = int(word(param_1));
    int param_2 = first + 1;
    int pal = int(word(param_2));
    for (int i = 1; i < n; i++)
    {
        int param_3 = first + (i * 2);
        if (p.x >= float(int(word(param_3))))
        {
            int param_4 = (first + (i * 2)) + 1;
            pal = int(word(param_4));
        }
    }
    return pal;
}

void sharp_at(highp vec2 t, highp vec2 span, out ivec2 k, out highp vec2 w)
{
    highp vec2 d = max(span, vec2(0.00390625));
    highp vec2 b = floor(t + vec2(0.5));
    w = clamp(((t - b) / d) + vec2(0.5), vec2(0.0), vec2(1.0));
    k = ivec2(b);
}

void sharp(highp vec2 t, out ivec2 k, out highp vec2 w)
{
    highp vec2 param = t;
    highp vec2 param_1 = fwidth(t);
    ivec2 param_2;
    highp vec2 param_3;
    sharp_at(param, param_1, param_2, param_3);
    k = param_2;
    w = param_3;
}

int cover_mask(highp float cover)
{
    int n = int((cover * u.f[0].z) + 0.5);
    int _757;
    if (n >= 31)
    {
        _757 = -1;
    }
    else
    {
        _757 = int((1u << uint(n)) - 1u);
    }
    return _757;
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

highp vec3 colour(uint c, uint pal, int prow)
{
    int bpp = u.i[3].x;
    if (bpp == 8)
    {
        highp vec3 _926;
        if (u.i[3].z != 0)
        {
            uint param = c;
            uint param_1 = pal;
            _926 = direct(param, param_1);
        }
        else
        {
            uint param_2 = c;
            int param_3 = prow;
            _926 = palette(param_2, param_3);
        }
        return _926;
    }
    if (bpp == 4)
    {
        uint param_4 = (pal * 16u) + c;
        int param_5 = prow;
        return palette(param_4, param_5);
    }
    uint param_6 = (uint(u.i[3].y) + (pal * 4u)) + c;
    int param_7 = prow;
    return palette(param_6, param_7);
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
    bool _224 = mode == 3;
    bool _234;
    if (!_224)
    {
        _234 = (mode == 1) && (!inside);
    }
    else
    {
        _234 = _224;
    }
    bool _243;
    if (!_234)
    {
        _243 = (mode == 2) && inside;
    }
    else
    {
        _243 = _234;
    }
    return _243;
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
    bool _440 = (st & 16384) != 0;
    bool _455;
    if (_440)
    {
        highp vec2 _444;
        if (even)
        {
            _444 = p - vec2(1.0, 0.0);
        }
        else
        {
            _444 = p;
        }
        highp vec2 param = _444;
        _455 = nshvc_inside(param);
    }
    else
    {
        _455 = _440;
    }
    bool inside = _455;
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
    uvec3 _496;
    if (clip)
    {
        _496 = uvec3(0u);
    }
    else
    {
        highp vec3 param_6 = col;
        _496 = nshvc_channels(param_6);
    }
    uvec3 c = _496;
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
            highp vec2 _551;
            if (hires)
            {
                _551 = f + hh;
            }
            else
            {
                _551 = f;
            }
            highp vec2 param_8 = _551;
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
            uvec3 _703;
            if (bright == 14)
            {
                _703 = z;
            }
            else
            {
                uvec3 param_13 = z;
                uint param_14 = uint(bright) + 1u;
                bvec3 param_15 = fine;
                _703 = nshvc_dim(param_13, param_14, param_15);
            }
            uvec3 hi = _703;
            lo += ((((hi - lo) * uvec3(sub)) + uvec3(128u)) >> uvec3(8u));
        }
        z = lo;
    }
    uvec3 r = z + (z >> uvec3(5u));
    return vec4(vec3(r) / vec3(255.0), 1.0);
}

highp float share(highp vec2 w, int i, int j)
{
    highp float _152;
    if (i == 0)
    {
        _152 = 1.0 - w.x;
    }
    else
    {
        _152 = w.x;
    }
    highp float _165;
    if (j == 0)
    {
        _165 = 1.0 - w.y;
    }
    else
    {
        _165 = w.y;
    }
    return _152 * _165;
}

void main()
{
    highp vec2 param = v_p;
    highp vec2 hh = nshvc_half(param);
    int s = 8 * u.i[2].x;
    highp vec2 param_1 = v_p;
    int prow = row_palette(param_1);
    highp vec4 acc = vec4(0.0);
    highp vec2 param_2 = stun_varying_0;
    ivec2 param_3;
    highp vec2 param_4;
    sharp(param_2, param_3, param_4);
    ivec2 k = param_3;
    highp vec2 w = param_4;
    bool _996 = w.x == 0.0;
    bool _1003;
    if (!_996)
    {
        _1003 = w.x == 1.0;
    }
    else
    {
        _1003 = _996;
    }
    bool _1016;
    if (_1003)
    {
        bool _1008 = w.y == 0.0;
        bool _1015;
        if (!_1008)
        {
            _1015 = w.y == 1.0;
        }
        else
        {
            _1015 = _1008;
        }
        _1016 = _1015;
    }
    else
    {
        _1016 = _1003;
    }
    if (_1016)
    {
        ivec2 q = clamp((k - ivec2(1)) + ivec2(int(w.x), int(w.y)), ivec2(0), ivec2(s - 1));
        uint c = texelFetch(ti0, v_o + q, 0).x;
        if (c == 0u)
        {
            discard;
        }
        highp float param_5 = 1.0;
        gl_SampleMask[0] = cover_mask(param_5);
        uint param_6 = c;
        uint param_7 = v_e.y;
        int param_8 = prow;
        highp vec3 param_9 = colour(param_6, param_7, param_8);
        highp float param_10 = u.f[3].x;
        highp vec2 param_11 = v_p;
        highp vec2 param_12 = hh;
        highp vec4 _1084 = nshvc_maths(param_9, param_10, param_11, param_12);
        o = _1084;
        return;
    }
    for (int j = 0; j < 2; j++)
    {
        for (int i = 0; i < 2; i++)
        {
            highp vec2 param_13 = w;
            int param_14 = i;
            int param_15 = j;
            highp float wt = share(param_13, param_14, param_15);
            if (wt <= 0.0)
            {
                continue;
            }
            ivec2 q_1 = clamp((k - ivec2(1)) + ivec2(i, j), ivec2(0), ivec2(s - 1));
            uint c_1 = texelFetch(ti0, v_o + q_1, 0).x;
            if (c_1 != 0u)
            {
                uint param_16 = c_1;
                uint param_17 = v_e.y;
                int param_18 = prow;
                acc += vec4(colour(param_16, param_17, param_18) * wt, wt);
            }
        }
    }
    highp float param_19 = acc.w;
    int m = cover_mask(param_19);
    if (m == 0)
    {
        discard;
    }
    gl_SampleMask[0] = m;
    highp vec3 param_20 = acc.xyz / vec3(acc.w);
    highp float param_21 = u.f[3].x;
    highp vec2 param_22 = v_p;
    highp vec2 param_23 = hh;
    highp vec4 _1186 = nshvc_maths(param_20, param_21, param_22, param_23);
    o = _1186;
}

