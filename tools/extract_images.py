#!/usr/bin/env python3
"""Generate only the selected textbook illustrations from a local C202.pdf."""
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse
import subprocess
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'app/src/main/assets/images'
CROPS = {
    26: {'w1': (154,174,265,291), 'w2': (39,175,149,293)},
    27: {'w3': (165,51,273,168), 'w4': (46,50,155,168), 'w5': (109,220,219,341)},
    28: {'w6': (163,51,274,167), 'w7': (163,189,274,307)},
    52: {'p0': (0,148,188,430)},
    53: {'p1': (175,47,269,177), 'p2': (57,47,151,177), 'p3': (175,225,269,355), 'p4': (57,225,151,355)},
    54: {'p5': (162,53,261,163), 'p6': (43,53,142,163), 'p7': (162,207,261,340), 'p8': (43,207,142,340)},
    55: {'p9': (102,246,208,362)},
}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf', type=Path)
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as tmp:
        for page, crops in CROPS.items():
            stem = str(Path(tmp) / str(page))
            subprocess.run(['pdftoppm','-f',str(page),'-l',str(page),'-singlefile','-scale-to','1600','-png',str(args.pdf),stem], check=True)
            with Image.open(stem+'.png') as img:
                for name, (x1, y1, x2, y2) in crops.items():
                    loc = (round(x1*img.width/315),round(y1*img.height/430),round(x2*img.width/315),round(y2*img.height/430))
                    tile = img.convert('RGB').crop(loc)
                    tile.thumbnail((720,720))
                    tile.save(OUT / f'{name}.webp', 'WEBP', quality=88, method=6)

if __name__ == '__main__':
    main()
