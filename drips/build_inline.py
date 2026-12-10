from gen_drips import edge_paths, drip, n

def top_edge_svg(cls="drips"):
    pool, ds = edge_paths()
    static = [d for d in ds if not d['long'] or round(d['x']) not in (200, 1130)]
    animated = [d for d in ds if d['long'] and round(d['x']) in (200, 1130)]
    body = pool + "".join(d['path'] for d in static)
    hls = "".join(d['hl'] for d in ds)
    anim = ""
    for i, d in enumerate(animated):
        # falling drop: teardrop/ellipse starting at the bulb tip
        x = d['x']; tip = d['L']
        r = d['w']*1.35/2*0.8
        drop = (f'<path class="drop drop{i+1}" d="M{n(x)},{n(tip-2*r*1.3)}'
                f'C{n(x-r*1.1)},{n(tip-r*0.6)} {n(x-r)},{n(tip-r*0.2)} {n(x-r)},{n(tip+r*0.2)}'
                f'A{n(r)},{n(r)} 0 1 0 {n(x+r)},{n(tip+r*0.2)}'
                f'C{n(x+r)},{n(tip-r*0.2)} {n(x+r*1.1)},{n(tip-r*0.6)} {n(x)},{n(tip-2*r*1.3)}Z" fill="#9a000a"/>')
        anim += f'<g class="anim-drip anim-drip{i+1}"><path d="{d["path"]}" fill="url(#b)"/></g>' + drop
    svg = f'''<svg class="{cls}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 150" preserveAspectRatio="xMidYMin slice">
<defs>
<linearGradient id="b" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#3a0003"/><stop offset=".2" stop-color="#6e0006"/><stop offset=".75" stop-color="#8e0009"/><stop offset="1" stop-color="#5c0005"/>
</linearGradient>
<filter id="g" x="-3%" y="-3%" width="106%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>
<g filter="url(#g)" opacity=".55" fill="#ff0a1e"><path d="{body}{"".join(d['path'] for d in animated)}"/></g>
<path d="{body}" fill="url(#b)"/>
{anim}
{hls}
</svg>'''
    return svg, [(round(d['x']), round(d['L'])) for d in animated]

def title_drips_svg(spec=None, vbh=56):
    spec = spec or [(30, 5.5, 20), (84, 7, 42), (130, 6, 28), (192, 6.5, 50)]
    paths = "".join(drip(x,w,L,fat=1.5) for x,w,L in spec)
    hls = ""
    for x,w,L in spec:
        r=w*1.5/2; ny=L-2.1*r
        hls += f'<ellipse cx="{n(x-r*0.38)}" cy="{n(ny+r*1.15)}" rx="{n(r*0.26)}" ry="{n(r*0.45)}" fill="#ff8088" opacity=".7"/>'
    return f'''<svg class="title-drips" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 {vbh}" preserveAspectRatio="xMidYMin meet">
<defs><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a0004"/><stop offset=".3" stop-color="#7a0007"/><stop offset=".8" stop-color="#9a000a"/><stop offset="1" stop-color="#5c0005"/></linearGradient>
<filter id="tg" x="-10%" y="-5%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<g filter="url(#tg)" opacity=".6" fill="#ff0a1e"><path d="{paths}"/></g>
<path d="{paths}" fill="url(#tb)"/>{hls}</svg>'''

if __name__ == "__main__":
    s, a = top_edge_svg()
    open('top-edge-inline.svg','w').write(s)
    open('title-drips-inline.svg','w').write(title_drips_svg())
    print(len(s), a)
