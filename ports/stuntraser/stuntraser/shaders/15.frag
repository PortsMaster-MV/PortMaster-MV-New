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
layout(location = 1) flat in uvec3 v_s;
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

highp float share(highp vec2 w, int i, int j)
{
    highp float _143;
    if (i == 0)
    {
        _143 = 1.0 - w.x;
    }
    else
    {
        _143 = w.x;
    }
    highp float _156;
    if (j == 0)
    {
        _156 = 1.0 - w.y;
    }
    else
    {
        _156 = w.y;
    }
    return _143 * _156;
}

highp vec3 palette(uint e, int v)
{
    return texelFetch(tc0, ivec2(int(e), v), 0).xyz;
}

highp vec3 sprite_colour(uint p, uint c, int prow)
{
    if (p < 8u)
    {
        uint param = (128u + (p * 16u)) + c;
        int param_1 = prow;
        return palette(param, param_1);
    }
    uint e = ((p - 8u) * 16u) + c;
    uint page = e >> uint(8);
    bool _880 = (p - 8u) >= 268435456u;
    bool _889;
    if (!_880)
    {
        _889 = page >= uint(u.i[1].w);
    }
    else
    {
        _889 = _880;
    }
    if (_889)
    {
        return vec3(0.0);
    }
    int param_2 = (u.i[1].z + (prow * u.i[1].w)) + int(page);
    return texelFetch(tc0, ivec2(int(e & 255u), int(word(param_2))), 0).xyz;
}

int cover_mask(highp float cover)
{
    int n = int((cover * u.f[0].z) + 0.5);
    int _748;
    if (n >= 31)
    {
        _748 = -1;
    }
    else
    {
        _748 = int((1u << uint(n)) - 1u);
    }
    return _748;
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
    bool _215 = mode == 3;
    bool _225;
    if (!_215)
    {
        _225 = (mode == 1) && (!inside);
    }
    else
    {
        _225 = _215;
    }
    bool _234;
    if (!_225)
    {
        _234 = (mode == 2) && inside;
    }
    else
    {
        _234 = _225;
    }
    return _234;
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
    bool _431 = (st & 16384) != 0;
    bool _446;
    if (_431)
    {
        highp vec2 _435;
        if (even)
        {
            _435 = p - vec2(1.0, 0.0);
        }
        else
        {
            _435 = p;
        }
        highp vec2 param = _435;
        _446 = nshvc_inside(param);
    }
    else
    {
        _446 = _431;
    }
    bool inside = _446;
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
    uvec3 _487;
    if (clip)
    {
        _487 = uvec3(0u);
    }
    else
    {
        highp vec3 param_6 = col;
        _487 = nshvc_channels(param_6);
    }
    uvec3 c = _487;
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
            highp vec2 _542;
            if (hires)
            {
                _542 = f + hh;
            }
            else
            {
                _542 = f;
            }
            highp vec2 param_8 = _542;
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
            uvec3 _694;
            if (bright == 14)
            {
                _694 = z;
            }
            else
            {
                uvec3 param_13 = z;
                uint param_14 = uint(bright) + 1u;
                bvec3 param_15 = fine;
                _694 = nshvc_dim(param_13, param_14, param_15);
            }
            uvec3 hi = _694;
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
    int tpp = u.i[0].z;
    int s = 8 * tpp;
    int cols = u.i[0].y;
    int ah = u.i[0].w;
    highp vec2 param_1 = v_p;
    int prow = row_palette(param_1);
    int ls = u.i[1].x;
    int lc = u.i[1].y;
    uint n = v_s.x;
    uint tile = n & 65535u;
    uint pal = v_s.z;
    ivec2 last = (ivec2(int(v_s.y & 65535u), int(v_s.y >> uint(16))) * ivec2(s)) - ivec2(1);
    highp vec4 acc = vec4(0.0);
    highp vec2 param_2 = stun_varying_0;
    ivec2 param_3;
    highp vec2 param_4;
    sharp(param_2, param_3, param_4);
    ivec2 k = param_3;
    highp vec2 w = param_4;
    uint _1083;
    for (int j = 0; j < 2; j++)
    {
        for (int i = 0; i < 2; i++)
        {
            highp vec2 param_5 = w;
            int param_6 = i;
            int param_7 = j;
            highp float wt = share(param_5, param_6, param_7);
            if (wt <= 0.0)
            {
                continue;
            }
            ivec2 q = clamp((k - ivec2(1)) + ivec2(i, j), ivec2(0), last);
            uint col = uint(q.x >> ls);
            uint row = uint(q.y >> ls);
            uint t = ((tile & 65280u) | (((tile & 240u) + (row * 16u)) & 240u)) | (((tile & 255u) + col) & 15u);
            int tx = int(t) & (cols - 1);
            int ty = int(t) >> lc;
            int px = q.x & (s - 1);
            int py = q.y & (s - 1);
            if ((ty * s) >= ah)
            {
                _1083 = 0u;
            }
            else
            {
                _1083 = texelFetch(ti0, ivec2((tx * s) + px, (ty * s) + py), 0).x;
            }
            uint c = _1083;
            if (c != 0u)
            {
                uint param_8 = pal;
                uint param_9 = c & 15u;
                int param_10 = prow;
                acc += vec4(sprite_colour(param_8, param_9, param_10) * wt, wt);
            }
        }
    }
    highp float param_11 = acc.w;
    int m = cover_mask(param_11);
    if (m == 0)
    {
        discard;
    }
    gl_SampleMask[0] = m;
    highp float _1159;
    if (pal >= 4u)
    {
        _1159 = u.f[3].x;
    }
    else
    {
        _1159 = u.f[3].y;
    }
    highp vec3 param_12 = acc.xyz / vec3(acc.w);
    highp float param_13 = _1159;
    highp vec2 param_14 = v_p;
    highp vec2 param_15 = hh;
    highp vec4 _1174 = nshvc_maths(param_12, param_13, param_14, param_15);
    o = _1174;
}

