"""Crea copias WebP optimizadas en images/ a partir de fotos-originales/.

- No modifica los originales.
- Corrige orientación EXIF, elimina metadatos (incluido GPS).
- Máximo 1200 px de ancho, objetivo < 200 KB.
Uso:  python tools/optimize.py
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "fotos-originales"
DST = ROOT / "images"
MAP = Path(__file__).with_name("photo-map.json")
MAX_W = 1200
LIMIT = 200 * 1024


def convert(src: Path, dst: Path) -> int:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
        if im.width > MAX_W:
            im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
        clean = Image.new(im.mode, im.size)
        clean.putdata(list(im.getdata()))  # copia sólo píxeles: sin EXIF/XMP/ICC
        for q in (82, 75, 68, 60, 50):
            clean.save(dst, "WEBP", quality=q, method=6)
            if dst.stat().st_size <= LIMIT:
                break
    return dst.stat().st_size


def main() -> None:
    DST.mkdir(exist_ok=True)
    mapping = json.loads(MAP.read_text(encoding="utf-8"))
    for original, target in mapping.items():
        size = convert(SRC / original, DST / target)
        flag = "" if size <= LIMIT else "  (>200KB)"
        print(f"{size/1024:6.0f} KB  {target}{flag}")


if __name__ == "__main__":
    sys.exit(main())
