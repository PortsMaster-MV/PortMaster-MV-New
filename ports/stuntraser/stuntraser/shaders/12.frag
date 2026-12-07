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
layout(binding = 3) uniform highp sampler2D tc1;
layout(binding = 4) uniform highp sampler2D tc2;
layout(binding = 5) uniform highp usampler2D ti0;
layout(binding = 6) uniform highp usampler2D ti1;
layout(binding = 7) uniform highp usampler2D ti2;
layout(binding = 8) uniform highp sampler2DArray ta0;
layout(binding = 9) uniform highp sampler2DArray ta1;
layout(binding = 10) uniform highp sampler2DArray ta2;

in highp vec2 stun_varying_0;
#define v_p (stun_varying_0 * gl_FragCoord.w)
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

int cover_mask(highp float cover)
{
    int n = int((cover * u.f[0].z) + 0.5);
    int _650;
    if (n >= 31)
    {
        _650 = -1;
    }
    else
    {
        _650 = int((1u << uint(n)) - 1u);
    }
    return _650;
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
    bool _113 = mode == 3;
    bool _123;
    if (!_113)
    {
        _123 = (mode == 1) && (!inside);
    }
    else
    {
        _123 = _113;
    }
    bool _132;
    if (!_123)
    {
        _132 = (mode == 2) && inside;
    }
    else
    {
        _132 = _123;
    }
    return _132;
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
    bool _333 = (st & 16384) != 0;
    bool _348;
    if (_333)
    {
        highp vec2 _337;
        if (even)
        {
            _337 = p - vec2(1.0, 0.0);
        }
        else
        {
            _337 = p;
        }
        highp vec2 param = _337;
        _348 = nshvc_inside(param);
    }
    else
    {
        _348 = _333;
    }
    bool inside = _348;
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
    uvec3 _389;
    if (clip)
    {
        _389 = uvec3(0u);
    }
    else
    {
        highp vec3 param_6 = col;
        _389 = nshvc_channels(param_6);
    }
    uvec3 c = _389;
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
            highp vec2 _444;
            if (hires)
            {
                _444 = f + hh;
            }
            else
            {
                _444 = f;
            }
            highp vec2 param_8 = _444;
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
            uvec3 _596;
            if (bright == 14)
            {
                _596 = z;
            }
            else
            {
                uvec3 param_13 = z;
                uint param_14 = uint(bright) + 1u;
                bvec3 param_15 = fine;
                _596 = nshvc_dim(param_13, param_14, param_15);
            }
            uvec3 hi = _596;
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
    highp vec4 t = texelFetch(tc0, ivec2(gl_FragCoord.xy), 0);
    highp float param_1 = t.w;
    int m = cover_mask(param_1);
    if (m == 0)
    {
        discard;
    }
    gl_SampleMask[0] = m;
    highp vec3 param_2 = t.xyz / vec3(t.w);
    highp float param_3 = u.f[3].x;
    highp vec2 param_4 = v_p;
    highp vec2 param_5 = hh;
    highp vec4 _709 = nshvc_maths(param_2, param_3, param_4, param_5);
    o = _709;
}

