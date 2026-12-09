#!/usr/bin/env python3
# Review strips: one row per take (first, 1/3, 2/3, last frame). strips.py <frames-dir> <out.jpg> id [id...]
import subprocess, sys, os, re
d, out, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
inputs, n = [], 0
cols = 4
for i in ids:
    fs = sorted(f for f in os.listdir(os.path.join(d, i)) if re.match(r"^\d{5}\.(jpg|png)$", f))
    if not fs: continue
    for k in (0, len(fs) // 3, 2 * len(fs) // 3, len(fs) - 1):
        inputs += ["-i", os.path.join(d, i, fs[k])]; n += 1
flt = "".join(f"[{j}:v]scale=480:270[v{j}];" for j in range(n)) + "".join(f"[v{j}]" for j in range(n))
flt += f"xstack=inputs={n}:layout=" + "|".join(f"{(j % cols) * 480}_{(j // cols) * 270}" for j in range(n)) + ":fill=black"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *inputs, "-filter_complex", flt, "-q:v", "3", out], check=True)
print(out, n // cols, "rows:", " ".join(ids))
