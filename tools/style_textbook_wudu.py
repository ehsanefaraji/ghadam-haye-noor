#!/usr/bin/env python3
"""Restyle the seven textbook crops offline without changing their geometry."""
from pathlib import Path
import cv2 as cv
import numpy as np

root = Path(__file__).resolve().parents[1] / 'app/src/main/assets/art/wudu'
out = root / 'storybook'
out.mkdir(exist_ok=True)
for i, path in enumerate(sorted((root / 'textbook').glob('*.webp'))):
    original = cv.imread(str(path))
    if original is None:
        raise ValueError(path)
    smooth = cv.bilateralFilter(original, 11, 29, 8)
    smooth = cv.bilateralFilter(smooth, 11, 33, 9)
    stylized = cv.stylization(smooth, sigma_s=36, sigma_r=.31)
    lab = cv.cvtColor(cv.addWeighted(smooth, .74, stylized, .26, 0), cv.COLOR_BGR2LAB).astype(np.float32)
    light = lab[:, :, 0]
    step = 18
    lab[:, :, 0] = .46 * light + .54 * (np.rint(light / step) * step)
    lab[:, :, 1:] = 128 + (lab[:, :, 1:] - 128) * 1.10
    paint = cv.cvtColor(lab.clip(0,255).astype(np.uint8), cv.COLOR_LAB2BGR).astype(np.float32)
    gray = cv.cvtColor(smooth, cv.COLOR_BGR2GRAY)
    edges = cv.Canny(gray, 36, 98, L2gradient=True)
    ink = cv.GaussianBlur(edges.astype(np.float32) / 255, (3,3), .54)[:, :, None] * .46
    paint = paint * (1 - ink) + np.array([45, 39, 51], dtype=np.float32) * ink
    h, w = original.shape[:2]
    paint = cv.resize(paint, (2*w, 2*h), interpolation=cv.INTER_CUBIC)
    grain = np.random.default_rng(180+i).normal(0, 1.5, (h*2,w*2,1)).astype(np.float32)
    paint = paint + grain
    if i in (5,6):
        # Reapply only the original dark arrow strokes in their local area.
        x1,x2,y1,y2 = (86,235,168,200) if i==5 else (15,181,177,204)
        source = original[y1:y2,x1:x2]
        dark = cv.cvtColor(source,cv.COLOR_BGR2GRAY)
        alpha = np.clip((66-dark.astype(np.float32))/44,0,1)
        alpha = cv.resize(alpha,(2*(x2-x1),2*(y2-y1)),interpolation=cv.INTER_LINEAR)[:,:,None]
        target = paint[y1*2:y2*2,x1*2:x2*2]
        target[:] = target * (1-alpha) + np.array([28,26,25],dtype=np.float32)*alpha
    if not cv.imwrite(str(out/path.name),paint.clip(0,255).astype(np.uint8),[cv.IMWRITE_WEBP_QUALITY,101]):
        raise IOError(path)
