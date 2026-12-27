# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow==12.0.0", "pyyaml==6.0.3"]
# ///
"""Resize the photos listed in _data/photography.yml for the photography page.

Writes WebP files to images/photography/ and their dimensions to
_data/photo_sizes.json. Run with: uv run scripts/build_photos.py <folder of originals>
"""

import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import yaml
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "images" / "photography"
WIDTHS = [640, 1200, 2000]
WIDE_WIDTH = 2880  # Extra size for photos that span the whole window.


def resize(photo, path, widths):
    image = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    image = image.crop((photo.get("trim_left", 0), 0, image.width, image.height))
    for width in widths:
        height = round(image.height * width / image.width)
        image.resize((width, height), Image.Resampling.LANCZOS).save(
            OUTPUT / f"{photo['slug']}-{width}.webp", quality=80, method=6
        )
    return {
        "width": widths[-1],
        "height": height,
        "ratio": round(image.width / image.height, 4),
        "widths": widths,
        "color": "#%02x%02x%02x" % image.resize((1, 1), Image.Resampling.BOX).getpixel((0, 0)),
    }


def main(originals):
    data = yaml.safe_load((ROOT / "_data" / "photography.yml").read_text())
    photos = [data["hero"], data["finale"]]
    photos += [photo for chapter in data["chapters"] for row in chapter["rows"] for photo in row]
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        jobs = {}
        for i, photo in enumerate(photos):
            widths = WIDTHS + [WIDE_WIDTH] if i < 2 or photo.get("full") else WIDTHS
            jobs[photo["slug"]] = pool.submit(resize, photo, originals / photo["source"], widths)
        sizes = {slug: job.result() for slug, job in jobs.items()}
    (ROOT / "_data" / "photo_sizes.json").write_text(json.dumps(sizes, indent=1) + "\n")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(Path(sys.argv[1]))
