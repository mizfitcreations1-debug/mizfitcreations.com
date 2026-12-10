from gen_drips import drip, n
# short title drips, viewBox 0 0 220 60
spec = [(28, 5.5, 22), (78, 7, 44), (122, 6, 30), (186, 6.5, 52)]
paths = "".join(drip(x,w,L,fat=1.5) for x,w,L in spec)
hls = ""
for x,w,L in spec:
    r=w*1.5/2; ny=L-2.1*r
    hls += f'<ellipse cx="{n(x-r*0.38)}" cy="{n(ny+r*1.15)}" rx="{n(r*0.26)}" ry="{n(r*0.45)}" fill="#ff8088" opacity=".7"/>'
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 60" preserveAspectRatio="xMidYMin meet">
<defs><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a0004"/><stop offset=".3" stop-color="#7a0007"/><stop offset=".8" stop-color="#9a000a"/><stop offset="1" stop-color="#5c0005"/></linearGradient>
<filter id="tg" x="-10%" y="-5%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<g filter="url(#tg)" opacity=".6" fill="#ff0a1e"><path d="{paths}"/></g>
<path d="{paths}" fill="url(#tb)"/>{hls}</svg>'''
open('title-drips.svg','w').write(svg)
print(len(svg))
