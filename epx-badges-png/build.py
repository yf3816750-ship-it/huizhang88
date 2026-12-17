#!/usr/bin/env python3
"""Build a 映匣-compatible PNG badge pack from the EplayerX TagStyler JSON.

映匣's BadgePack.swift drops every filter whose imageURL ends in .svg
(Image I/O cannot decode SVG), so only the two .png badges survived.
This script rasterises every referenced SVG to a transparent PNG and
rewrites the JSON to point at the PNG files.

Usage:
    python3 build.py [BADGE_BASE_URL]

BADGE_BASE_URL is the public URL of the `badges/` folder once uploaded, e.g.
    https://raw.githubusercontent.com/<user>/<repo>/main/epx-badges-png/badges
    https://cdn.jsdelivr.net/gh/<user>/<repo>@main/epx-badges-png/badges
Without it a placeholder base URL is written.
"""
from __future__ import annotations

import io
import json
import sys
import time
import urllib.request
from pathlib import Path

import cairosvg
from PIL import Image

HERE = Path(__file__).resolve().parent
SRC_JSON = HERE / "source-fusion-tags.json"
OUT_JSON = HERE / "fusion-tags.json"
BADGES = HERE / "badges"
DEFAULT_BASE = "https://raw.githubusercontent.com/YOUR_GITHUB_USER/YOUR_REPO/main/epx-badges-png/badges"

# Epx-Badge originals that match the reference screenshot better than the
# TagStyler variants, plus the two filters that ship disabled.
URL_OVERRIDES = {
    "custom_dolby-digital-plus_21": "https://cdn.jsdelivr.net/gh/6otho/Epx-Badge@main/Badges/dolby-digitalplus-x.svg",
    "c5": "https://cdn.jsdelivr.net/gh/6otho/Epx-Badge@main/Badges/5.1-6.svg",
}
ENABLE_IDS = {"custom_hevc_15", "custom_avc_16"}

TARGET_HEIGHT = 200  # px, transparent PNG, keeps aspect ratio
UA = {"User-Agent": "Mozilla/5.0"}


def fetch(url: str) -> bytes:
    last: Exception | None = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read()
        except Exception as exc:  # noqa: BLE001
            last = exc
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"download failed: {url}: {last}")


def main() -> None:
    base = (sys.argv[1] if len(sys.argv) > 1 else DEFAULT_BASE).rstrip("/")
    data = json.loads(SRC_JSON.read_text(encoding="utf-8"))

    for f in data["filters"]:
        fid = f.get("id")
        if fid in URL_OVERRIDES:
            f["imageURL"] = URL_OVERRIDES[fid]
        if fid in ENABLE_IDS:
            f["isEnabled"] = True

    BADGES.mkdir(parents=True, exist_ok=True)
    seen: dict[str, str] = {}
    for f in data["filters"]:
        url = f["imageURL"]
        if url in seen:
            f["imageURL"] = f"{base}/{seen[url]}"
            continue
        stem = url.split("/")[-1].rsplit(".", 1)[0]
        ext = url.split(".")[-1].lower()
        out_name = f"{stem}.png"
        out_path = BADGES / out_name
        raw = fetch(url)
        if ext == "svg":
            png = cairosvg.svg2png(bytestring=raw, output_height=TARGET_HEIGHT)
        else:
            im = Image.open(io.BytesIO(raw)).convert("RGBA")
            if im.height != TARGET_HEIGHT:
                w = round(im.width * TARGET_HEIGHT / im.height)
                im = im.resize((w, TARGET_HEIGHT), Image.LANCZOS)
            buf = io.BytesIO()
            im.save(buf, "PNG")
            png = buf.getvalue()
        out_path.write_bytes(png)
        seen[url] = out_name
        f["imageURL"] = f"{base}/{out_name}"
        print(f"ok  {out_name:28s} {len(png):7d} bytes  <- {url.split('/')[-1]}")

    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nwrote {OUT_JSON.relative_to(HERE)} ({len(data['filters'])} filters), base = {base}")


if __name__ == "__main__":
    main()