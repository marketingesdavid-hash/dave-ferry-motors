"""Reject missing, truncated or undecodable artwork used by the shop catalogue."""

import json
from pathlib import Path
import struct
import subprocess
from urllib.parse import unquote, urlsplit

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
catalog = json.loads(subprocess.check_output([
    "node", "-e",
    "const fs=require('node:fs'),vm=require('node:vm');"
    "const ctx={window:{}};vm.runInNewContext("
    "fs.readFileSync('assets/dfm-catalog-v3.js','utf8'),ctx);"
    "process.stdout.write(JSON.stringify(ctx.window.DFM_CATALOG));",
], cwd=ROOT, text=True))

checked = set()
errors = []
for product in catalog:
    for field in ("art", "print"):
        url = urlsplit(product[field])
        if url.scheme or url.netloc:
            errors.append(f"{product['key']}: {field} must be a local image")
            continue
        path = (ROOT / unquote(url.path).lstrip("/")).resolve()
        if path in checked:
            continue
        checked.add(path)
        try:
            if not path.is_relative_to(ROOT):
                raise ValueError("image path is outside the repository")
            data = path.read_bytes()
            if path.suffix.lower() == ".webp":
                if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
                    raise ValueError("invalid WebP container")
                if struct.unpack("<I", data[4:8])[0] + 8 != len(data):
                    raise ValueError("WebP byte length does not match its header")
            with Image.open(path) as image:
                image.verify()
            with Image.open(path) as image:
                image.load()
                expected = {".png": "PNG", ".webp": "WEBP"}.get(path.suffix.lower())
                if expected and image.format != expected:
                    raise ValueError("file format does not match extension")
                if image.width <= 0 or image.height <= 0 or not image.getbbox():
                    raise ValueError("empty image")
        except Exception as error:
            errors.append(f"{path.relative_to(ROOT)}: {error}")

if errors:
    raise SystemExit("Catalogue image validation failed:\n" + "\n".join(errors))
print(f"PASS: {len(checked)} complete images decoded for {len(catalog)} products.")
