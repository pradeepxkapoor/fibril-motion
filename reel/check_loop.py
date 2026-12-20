"""Check a 60 Hz Fibril loop for skips and a discontinuity at the join."""
import argparse
from pathlib import Path

import cv2
import numpy as np


def check(filename, seconds):
    reader = cv2.VideoCapture(str(filename))
    try:
        width = int(reader.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(reader.get(cv2.CAP_PROP_FRAME_HEIGHT))
        rate = reader.get(cv2.CAP_PROP_FPS)
        count, deltas = 0, []
        while True:
            ok, frame = reader.read()
            if not ok:
                break
            green = cv2.resize(frame, (480, 270), interpolation=cv2.INTER_AREA)[:, :, 1]
            if count:
                deltas.append(float(cv2.absdiff(prev, green).mean()))
            else:
                first = green
            prev = green
            count += 1
    finally:
        reader.release()
    if count != round(seconds*60) or abs(rate-60) > .001:
        raise ValueError(f"{filename.name} has {count} frames at {rate} fps")
    d = np.array([cv2.absdiff(prev, first).mean(), *deltas])
    relative = d/(1e-6 + .5*(np.roll(d, -1)+np.roll(d, 1)))
    print(f"{filename.name}  {width} x {height}  {count} frames  {rate:.2f} fps")
    print(f"Join / local motion {relative[0]:.3f}  minimum delta {d.min():.3f}  "
          f"largest local ratio {relative.max():.3f} at frame {relative.argmax()}")
    if d.min() <= 0 or not .65 < relative[0] < 1.4 or relative.max() >= 1.4:
        raise ValueError("Check the decoded frame pairs for freezes, skips or cuts")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("clips", type=Path, nargs="+")
    p.add_argument("--seconds", type=float, default=12)
    args = p.parse_args()
    for file in args.clips:
        check(file, args.seconds)
