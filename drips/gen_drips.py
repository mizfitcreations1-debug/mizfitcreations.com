import random, math

def n(v): return f"{v:.1f}".rstrip('0').rstrip('.')

def drip(x, w, L, fat=1.35):
    """Blood drip hanging from y=0. Stem narrows slightly then ends in a rounded, heavier bulb."""
    r = w*fat/2                 # bulb radius
    ny = L - 2.1*r              # bulb top
    if ny < 3: ny = 3; r = (L-ny)/2.1
    hw = w/2                    # half width at top
    nw = min(w*0.36, r*0.62)    # half width of neck
    return (f"M{n(x-hw)},0"
            f"C{n(x-hw)},{n(ny*0.5)} {n(x-nw)},{n(ny*0.55)} {n(x-nw)},{n(ny)}"
            f"C{n(x-nw-r*0.25)},{n(ny+r*0.25)} {n(x-r)},{n(ny+r*0.55)} {n(x-r)},{n(ny+r*1.05)}"
            f"A{n(r)},{n(r*1.05)} 0 1 0 {n(x+r)},{n(ny+r*1.05)}"
            f"C{n(x+r)},{n(ny+r*0.55)} {n(x+nw+r*0.25)},{n(ny+r*0.25)} {n(x+nw)},{n(ny)}"
            f"C{n(x+nw)},{n(ny*0.55)} {n(x+hw)},{n(ny*0.5)} {n(x+hw)},0Z")

def highlight(x, w, L, fat=1.35):
    r = w*fat/2; ny = L - 2.1*r
    if ny < 3: ny = 3; r=(L-ny)/2.1
    cx = x - r*0.38; cy = ny + r*1.15
    streak = ""
    if ny > 30:
        sx = x - w*0.2
        streak = f'<path d="M{n(sx)},{n(ny*0.18)}C{n(sx-1)},{n(ny*0.45)} {n(sx-1)},{n(ny*0.7)} {n(sx)},{n(ny*0.9)}" stroke="#ff4a55" stroke-width="{n(max(1.2,w*0.16))}" fill="none" opacity=".55" stroke-linecap="round"/>'
    return streak + f'<ellipse cx="{n(cx)}" cy="{n(cy)}" rx="{n(r*0.26)}" ry="{n(r*0.45)}" fill="#ff8088" opacity=".7"/>'

def edge(width=1440, n_drips=24, seed=5, base=9, long_frac=0.3, maxlen=135, minlen=20, spacing=34):
    rnd = random.Random(seed)
    # scalloped blood curtain: anchor points, with drips hanging from some of them
    anchors=[0.0]
    x=0.0
    while True:
        x += rnd.uniform(38, 78)
        if x > width-20: break
        anchors.append(x)
    anchors.append(float(width))
    d=[f"M0,0L{n(width)},0"]
    # go along bottom from right to left with quadratic scallops
    d.append(f"L{n(width)},{n(base)}")
    for i in range(len(anchors)-1,0,-1):
        a=anchors[i]; b=anchors[i-1]
        sag = base + rnd.uniform(14, 30)
        d.append(f"Q{n((a+b)/2)},{n(sag)} {n(b)},{n(base)}")
    d.append("Z")
    pool="".join(d)
    xs=[]
    tries=0
    cand=anchors[1:-1][:]
    rnd.shuffle(cand)
    for x in cand:
        if len(xs) >= n_drips: break
        if all(abs(x-o) > spacing for o in xs): xs.append(x)
    xs.sort()
    drips=[]; hls=[]
    for x in xs:
        long = rnd.random() < long_frac
        L = rnd.uniform(maxlen*0.62, maxlen) if long else rnd.uniform(minlen, minlen*2.6)
        w = rnd.uniform(11, 16) if long else rnd.uniform(6, 11)
        drips.append(drip(x, w, L))
        hls.append(highlight(x, w, L))
    return pool, drips, hls, xs

if __name__ == '__main__':
    pool, drips, hls, xs = edge()
    allp = pool + "".join(drips)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 150" preserveAspectRatio="none">
<defs>
<linearGradient id="b" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#3a0003"/><stop offset=".2" stop-color="#6e0006"/><stop offset=".75" stop-color="#8e0009"/><stop offset="1" stop-color="#5c0005"/>
</linearGradient>
<filter id="g" x="-3%" y="-3%" width="106%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>
<g filter="url(#g)" opacity=".55" fill="#ff0a1e"><path d="{allp}"/></g>
<path d="{allp}" fill="url(#b)"/>
{"".join(hls)}
</svg>'''
    open('top-drips.svg','w').write(svg)
    print(len(svg), len(xs))

def edge_paths(width=1440, n_drips=24, seed=5, base=9, long_frac=0.3, maxlen=135, spacing=34):
    rnd = random.Random(seed)
    anchors=[0.0]; x=0.0
    while True:
        x += rnd.uniform(38, 78)
        if x > width-20: break
        anchors.append(x)
    anchors.append(float(width))
    d=[f"M0,0L{n(width)},0", f"L{n(width)},{n(base)}"]
    for i in range(len(anchors)-1,0,-1):
        a=anchors[i]; b=anchors[i-1]
        sag = base + rnd.uniform(14, 30)
        d.append(f"Q{n((a+b)/2)},{n(sag)} {n(b)},{n(base)}")
    d.append("Z")
    pool="".join(d)
    xs=[]; cand=anchors[1:-1][:]; rnd.shuffle(cand)
    for x in cand:
        if len(xs) >= n_drips: break
        if all(abs(x-o) > spacing for o in xs): xs.append(x)
    xs.sort()
    out=[]
    for x in xs:
        long = rnd.random() < long_frac
        L = rnd.uniform(maxlen*0.62, maxlen) if long else rnd.uniform(20, 52)
        w = rnd.uniform(11, 16) if long else rnd.uniform(6, 11)
        out.append(dict(x=x,w=w,L=L,long=long,path=drip(x,w,L),hl=highlight(x,w,L)))
    return pool, out
