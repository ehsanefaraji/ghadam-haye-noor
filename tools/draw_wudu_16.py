#!/usr/bin/env python3
"""Build original, independent wudu illustrations; no external inputs required."""
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'app/src/main/assets/art/wudu/edition-1.6'
OUT.mkdir(parents=True, exist_ok=True)

def p(d, fill='none', stroke='none', width=2, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" {extra}/>'

def e(x, y, rx, ry, fill, extra=''):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" {extra}/>'

def group(content, transform):
    return f'<g transform="{transform}">{content}</g>'

def shape(d, fill, stroke='#7e4b3d', width=2):
    return p(d,fill,stroke,width)

DEFS = '''<defs>
<linearGradient id="wall" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fae9c9"/><stop offset="1" stop-color="#d9a574"/></linearGradient>
<linearGradient id="cloth" x2="1" y2="1"><stop stop-color="#4fa7a2"/><stop offset=".56" stop-color="#287c80"/><stop offset="1" stop-color="#154d59"/></linearGradient>
<linearGradient id="skin" x2="1" y2="1"><stop stop-color="#ffe1a7"/><stop offset=".55" stop-color="#f7ba80"/><stop offset="1" stop-color="#df8a64"/></linearGradient>
<linearGradient id="hair" x2=".7" y2="1"><stop stop-color="#79513c"/><stop offset=".54" stop-color="#4b302b"/><stop offset="1" stop-color="#30212a"/></linearGradient>
<linearGradient id="wood" x2=".1" y2="1"><stop stop-color="#dc9e62"/><stop offset="1" stop-color="#9a5c43"/></linearGradient>
<linearGradient id="glass" x2="0" y2="1"><stop stop-color="#b4bde2"/><stop offset=".68" stop-color="#f4be94"/><stop offset="1" stop-color="#f8d69b"/></linearGradient>
<linearGradient id="ceramic" x2=".4" y2="1"><stop stop-color="#fff4dc"/><stop offset="1" stop-color="#b4ccc1"/></linearGradient>
<pattern id="tiles" width="58" height="58" patternUnits="userSpaceOnUse"><rect width="58" height="58" fill="#e5d6b3"/><path d="M0 0H58V58H0Z" fill="none" stroke="#fff1d1" stroke-width="2"/><path d="M29 7Q32 25 51 29Q32 32 29 51Q25 32 7 29Q25 25 29 7Z" fill="#58858c" opacity=".58"/><path d="M29 18L40 29 29 40 18 29Z" fill="#f9deb0"/><circle cx="29" cy="29" r="4" fill="#b67d4e"/></pattern>
<pattern id="grain" width="77" height="63" patternUnits="userSpaceOnUse"><path d="M3 6l5-1m13 4 9 1m11-3 7 1m14 8 8-2M4 21l10 1m8 6 5-1m19 0 10 1m11 0 4-1M8 38l8-1m9 8 9-2m18-3 9 1M4 55l4 1m15 0 6-1m11 3 3-1m14-6 7-1" stroke="#4d3532" stroke-width=".8" opacity=".13"/></pattern>
</defs>'''
C, S, H = ('url(#cloth)','url(#skin)','url(#hair)')

def scene(seated):
    s = '<rect width="780" height="520" fill="url(#wall)"/>'
    s += shape('M525 227V107c0-43 36-75 82-75s82 32 82 75v120z','url(#glass)','#af784d',9)
    s += p('M529 165l34-29 30 18 31-30 60 41v53H529Z','#a889a0')
    s += p('M530 187q45-34 84-16 31-17 70 2v48H530Z','#9da887')
    s += p('M607 36v186m-79-102h158m-169 109h178','none','#be8558',8)
    s += '<rect y="265" width="780" height="157" fill="url(#tiles)"/>'
    s += p('M0 265H780M0 419H780','none','#a77954',6)
    s += p('M0 423H780V520H0Z','url(#wood)')
    s += p('M0 451H780M0 488H780m-585-64-31 96m396-96 48 96','none','#8e5539',1.7)
    s += e(129,450,85,17,'#71443a','opacity=".24"')
    s += shape('M96 351h61l-7 89q-23 14-47 0Z','url(#ceramic)','#7a7564')
    s += p('M102 390q26 16 49 0m-49 15q26 16 49 0','none','#638b94',4)
    s += shape('M120 350q-24-72-54-66-7 30 54 66m6 0q10-70 38-79 15 28-38 79m2 0q31-43 59-32-6 24-59 32m-3-3q-31-42-58-27 9 20 58 27','#7d9257','#526844')
    if seated:
        s += e(392,474,158,24,'#6d463f','opacity=".25"')
        s += shape('M280 359h220v27H280zM292 382h22v63h-22zm171 0h22v63h-22z','url(#wood)','#795345',3)
    else:
        s += shape('M550 388h140l-16 87H567Z','url(#ceramic)','#71877a',3)
        s += p('M567 452q51 7 107 0','none','#68909b',4)
        s += shape('M535 380q88-23 169 0l-9 20q-79 24-150 0Z','url(#ceramic)','#607c7b',3)
        s += e(619,381,72,6,'#a7bdb0')
        s += p('M656 380v-48q0-17-15-17t-16 14v9','none','#b78855',10)
        s += p('M658 374v-43q-1-14-15-15','none','#f4d89a',2)
    return s

def head():
    s = shape('M350 183q8-15 7-36h65q1 19 9 36l-40 38Z',S)
    s += shape('M337 114q-14-10-18 2-3 20 20 28m103-30q14-10 18 2 3 20-20 28',S)
    s += shape('M335 98q1-42 54-46 56 3 57 50l-3 34q-2 28-27 43-25 12-50 0-25-15-29-43Z',S,'#965b44')
    s += e(349,143,12,6,'#e58768','opacity=".55"')+e(430,143,12,6,'#e58768','opacity=".55"')
    for cx in (363,417):
        s += e(cx,124,11,7,'#fff7e3')+e(cx,125,5,6,'#49312e')+e(cx-1,123,1.8,1.8,'#fff7e0')
    s += p('M351 121q12-10 23-1m32 0q12-9 23 1M352 109q11-5 21 0m34 0q10-5 22 0','none','#56372f',2.7)
    s += p('M390 125l-4 13q4 4 9 0m-16 15q11 8 23 0','none','#a25e4b',2)
    s += shape('M336 125q-12-8-13-27-11-13-1-34 1-16 23-29 8-12 21-13-5 7-2 11 23-15 45-10l-12 8q29-4 46 12 17 11 20 29 5 21-18 42l-3-20q-14 9-26 1-18 12-36-6-13 10-32 5-2 23-12 31Z',H,'#3e2b2d',2.4)
    s += p('M330 82q8-34 47-42m-31 45q12-30 48-40m-24 35q18-23 44-23m-21 23q24-15 45-7m-20 14q20-7 30-1','none','#ac7653',2.4, 'opacity=".53"')
    s += p('M332 98q9-13 11-30m52-28q24 1 45 15','none','#be8a60',1.5,'opacity=".55"')
    return s

def shirt():
    s = shape('M350 172q-44 8-57 37l18 31 11 125q68 16 138 0l10-125 17-31q-16-29-55-37l-42 21Z',C,'#224f56',3)
    s += shape('M350 169l40 24-14 19-29-24Zm81 0-41 24 14 19 30-24Z',C,'#1e545e')
    s += p('M391 194v50m-64 66q10 13 8 42m113-46q-9 18-9 46m-92 3q48 6 91 0','none','#184e5a',2,'opacity=".7"')
    for y in (211,223,235): s += e(396,y,2.1,2.2,'#b3c29c')
    return s

# A hand template in a relaxed, mostly closed, four-fingers-together pose. The
# thumb branches at the base; group transforms preserve all joint connections.
HAND = ('M-12-7Q-18-1-19 10l-3 12q-1 6 3 7t7-7l1 13q0 7 4 7 3 0 4-5l2-7v9q0 6 4 6t4-7l1-8 1 4q1 5 4 4t4-7l1-8q4 4 6-1l2-17Q24-5 12-8Z')
def hand(x,y,deg=0,scale=1):
    return group(shape(HAND,S,'#975b45',1.7)+p('M-11 20l2-8m8 18 1-12m8 12 2-11m7 6 1-9','none','#b87b58',1.1),f'translate({x} {y}) rotate({deg}) scale({scale})')

def sleeve(d): return shape(d,C,'#24535a',2.5)
def limb(d): return shape(d,S,'#986049',2.5)
def mirror(content): return group(content,'translate(780 0) scale(-1 1)')

def relaxed_arm():
    return (limb('M280 241q-10 31-15 61l-6 79 24 4 13-78 12-59Z')+hand(270,379,5,.77)+
            sleeve('M318 184q-27 6-37 32l-7 30q16 9 35 10l15-37Z')+p('M277 241q16 9 34 10','none','#5a9b9a',3))

def raised_arm(action):
    if action=='face':
        a = limb('M275 246q-13 41 3 60 11 11 25 0l72-119-23-15-54 82 10-8Z')
        h = hand(365,182,207,.90)
    else:
        a = limb('M275 248l-23-147q-3-16 12-21l92-27 7 23-82 27 26 145Z')
        h = hand(352,64,-108,.9)
    return a+sleeve('M317 184q-35 5-43 34l-4 30q18 11 39 6l13-35Z')+p('M273 244q16 8 36 5','none','#69a8a2',3)+h

def drop(x,y,k=1):
    return group(shape('M0-9q-7 9-6 13 1 5 6 5t6-5Q7 0 0-9Z','#a9d9dc','#5b8e97',1.2),f'translate({x} {y}) scale({k})')

def washing():
    # The right arm (screen-left shoulder) bends outward at the elbow and
    # points down-inward; the left hand crosses to just below that right elbow.
    target = (limb('M271 239l-22 32q-12 18 2 32l92 53 13-22-72-61 22-23Z')+
              hand(349,345,-60,.86)+sleeve('M317 184q-32 4-48 40l-8 17 38 22 23-40Z')+
              p('M266 237l36 20','none','#6aaca6',4))
    active = (limb('M472 247l26 42q9 16-5 28-10 8-28 7l-174-24 5-23 158 12-17-33Z')+
              hand(302,288,99,.90)+sleeve('M464 184q33 8 45 57l-37 18-17-32Z')+
              p('M473 254l32-16','none','#6aaca6',4))
    return target+active

def legs():
    # Both ankles continue directly out of their own trousers into the foot.
    one = shape('M334 303q-32 9-36 39l12 100q17 13 46 2l12-74q27-7 23-48Z',C,'#21515b',3)
    one += p('M312 349q7 15 15 18l3 68m14-67q12-4 18-12','none','#26686e',2)
    one += limb('M313 438q16 5 41 0l-1 21q6 9 4 20-3 7-22 9l-28-1q-7-1-7-6-7-5-2-12l13-15Z')
    one += p('M301 478q4-5 10 0m2-1q4-5 9 0m2-1q3-4 9 0m2 0q5-4 10 0','none','#b27959',1.3)
    return one+mirror(one)

def sitting_arm(active):
    if active:
        return (limb('M277 240q-8 38-4 77 1 26 12 43l30 95 24-7-26-111-6-90Z')+
                hand(327,451,-8,.77)+sleeve('M318 185q-30 4-42 32l-6 30 40 12 14-39Z')+
                p('M272 243l39 11','none','#69a8a2',3))
    return (limb('M274 244l-9 60q-5 20 11 28l52 27 11-21-43-31 15-53Z')+
            hand(333,348,-49,.67)+sleeve('M318 185q-30 4-42 32l-6 30 40 12 14-39Z')+
            p('M272 243l39 11','none','#69a8a2',3))

NAMES = ['01-intent','02-face','03-right-arm','04-left-arm','05-head','06-right-foot','07-left-foot']

def render(n):
    seated = n >= 6
    a = scene(seated)
    if seated:
        a += legs()+shirt()+head()
        pair = sitting_arm(True)+mirror(sitting_arm(False))
        a += pair if n==6 else mirror(pair)
    else:
        a += shape('M319 351h142l4 169H314Z', C,'#204f58',3)
        a += p('M389 378v142','none','#21525c',3)
        a += shirt()+head()
        if n==1:
            a += relaxed_arm()+mirror(relaxed_arm())
        elif n==2:
            a += mirror(relaxed_arm())+raised_arm('face')+drop(419,153,.7)+drop(374,204,.55)
        elif n in (3,4):
            a += (washing()+drop(323,345,.72)+drop(346,387,.58) if n==3 else
                  mirror(washing()+drop(323,345,.72)+drop(346,387,.58)))
        else:
            a += mirror(relaxed_arm())+raised_arm('head')
    return '<svg xmlns="http://www.w3.org/2000/svg" width="780" height="520" viewBox="0 0 780 520" stroke-linecap="round" stroke-linejoin="round">'+DEFS+a+'<rect width="780" height="520" fill="url(#grain)" pointer-events="none"/></svg>\n'

for index, name in enumerate(NAMES,1):
    (OUT / (name + '.svg')).write_text(render(index),encoding='utf-8')
