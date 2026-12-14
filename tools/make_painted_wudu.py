#!/usr/bin/env python3
"""Build seven still lesson images from two painted boards and a foot study."""
import sys
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageOps, ImageDraw
import numpy as np
import cairosvg
import cv2

root = Path(__file__).resolve().parents[1]
board_a, board_b, preview = map(Path, sys.argv[1:])
a, b = (Image.open(f).convert('RGB') for f in (board_a, board_b))
size = 540
out = root / 'app/src/main/assets/art/wudu/painted'
out.mkdir(exist_ok=True)
def square(im, box):
    return im.crop(box).resize((size,size),Image.Resampling.LANCZOS)

arm = square(b,(926,10,1256,340))
head = square(b,(1358,9,1610,261))
# Retouch falling droplets on the wall; the hand-on-hair pose is untouched.
mask = Image.new('L', head.size)
draw = ImageDraw.Draw(mask)
for x,y,rx,ry in [(136,283,5,9),(137,311,6,15),(150,343,6,11),
                  (147,438,7,10),(123,457,6,9),(158,473,7,12),(126,502,6,10)]:
    draw.ellipse((x-rx,y-ry,x+rx,y+ry), fill=255)
head = Image.fromarray(cv2.inpaint(np.array(head),np.array(mask),4,cv2.INPAINT_TELEA))
def arrow(im):
    layer = Image.new('RGBA',(size*2,size*2)); d=ImageDraw.Draw(layer)
    def coords(points): return [(round(2*x),round(2*y)) for x,y in points]
    pts=[(440,423),(418,430),(391,435),(359,438),(327,438),(297,435),(267,428),(241,418),(219,407)]
    d.line(coords(pts),fill='#fff1cc',width=17,joint='curve')
    d.line(coords(pts),fill='#254747',width=9,joint='curve')
    d.polygon(coords([(207,399),(238,404),(224,412),(221,425)]),fill='#fff1cc')
    d.polygon(coords([(210,401),(232,405),(222,411),(220,420)]),fill='#254747')
    return Image.alpha_composite(im.convert('RGBA'),layer.resize(im.size,Image.Resampling.LANCZOS)).convert('RGB')

svg = Path(__file__).with_name('wudu_foot_study.svg')
foot = Image.open(BytesIO(cairosvg.svg2png(url=str(svg),output_width=1080,output_height=1080))).convert('RGB').resize((size,size),Image.Resampling.LANCZOS)
# Paper texture is shared across the entire foot study, including its background.
rng=np.random.default_rng(192)
noise=rng.normal(0,1.45,(size,size,1))
coarse=Image.fromarray(rng.integers(32,224,(55,55),dtype=np.uint8)).resize((size,size),Image.Resampling.BICUBIC)
tex=(np.asarray(coarse).astype(float)-128)[:,:,None]*.032
foot=arrow(Image.fromarray(np.clip(np.asarray(foot)+noise+tex,0,255).astype(np.uint8)))
scenes=[('01-intent',square(a,(205,0,963,758))),('02-face',square(a,(192,774,948,1530))),('03-right-arm',arm),('04-left-arm',ImageOps.mirror(arm)),('05-head',head),('06-right-foot',foot),('07-left-foot',ImageOps.mirror(foot))]
canvas=Image.new('RGB',(1112,558),'#f7ecda')
for i,(name,im) in enumerate(scenes):
    im.save(out/(name+'.webp'),lossless=True,method=6)
    canvas.paste(im.resize((270,270),Image.Resampling.LANCZOS),(4+(i%4)*278,4+(i//4)*278))
canvas.save(preview)
