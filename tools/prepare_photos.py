#!/usr/bin/env python3
"""
Prepare photos for the website.

  python3 tools/prepare_photos.py

Reads originals from  photos-source/   (never deployed)
Writes optimised copies to  site/assets/photos/        (large, for the final screen)
                            site/assets/photos/thumbs/ (small, for the background collage)
and regenerates            site/js/photos.js           (the list the website reads)

Every output is re-encoded from pixels only, so EXIF / GPS / camera metadata is
stripped. Originals are never modified.

To add a photo: drop it in photos-source/ and add a line to PHOTOS below.
  crop   = (left, top, right, bottom) in the original's pixels (optional)
  rotate = degrees counter-clockwise, e.g. 90 for a sideways screenshot (optional)
  (final / caption are kept in the manifest but no longer used by the site)
"""
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "photos-source"
OUT = ROOT / "site" / "assets" / "photos"
THUMBS = OUT / "thumbs"

LARGE_EDGE = 1400
THUMB_EDGE = 560

PHOTOS = [
    # name,              source,   options
    ("leopard-coat",     "7.jpg",  dict(alt="Us in the winter sun, you in the leopard coat", final=True)),
    ("cat-between-us",   "8.jpg",  dict(alt="Us with the cat squished between our faces", final=True)),
    ("the-shard",        "11.jpg", dict(crop=(0, 0, 1179, 1020), alt="Dressed up, high above the city at night", final=True)),
    ("car-selfie",       "10.jpg", dict(crop=(0, 0, 1179, 874), alt="Golden-hour selfie in the car", final=True)),
    ("the-rose",         "14.jpg", dict(alt="You in green, holding the rose", final=True)),
    ("bathrobes",        "9.jpg",  dict(alt="Matching bathrobes", final=True)),
    ("feeding-you",      "17.jpg", dict(rotate=90, alt="Feeding each other at dinner", final=True)),
    ("mirror-hug",       "12.jpg", dict(alt="Mirror selfie, hugging you from behind", final=True)),
    ("white-outfits",    "4.png",  dict(crop=(492, 0, 2064, 1179), alt="Us in white by the wooden doors", final=True)),
    ("with-the-little-one", "6.jpg", dict(crop=(0, 0, 1179, 785), alt="Us with the little one in her yellow bow", final=True)),
    ("cleo-and-mummy",   "18.jpg", dict(crop=(0, 0, 1179, 698), alt="Cleo de Nile and her mummy", final=True)),
    ("cleo-and-mummy-2", "18.jpg", dict(crop=(0, 698, 1179, 1396), alt="Cleo de Nile and her mummy, again")),
    ("police-night",     "19.jpg", dict(crop=(0, 0, 1179, 1045), alt="Halloween police, outside", final=True)),
    ("police-hats",      "19.jpg", dict(crop=(0, 1117, 1179, 2091), alt="Halloween police, tipping our hats")),
    ("cat-selfie",       "5.jpg",  dict(rotate=90, alt="Late-night selfie with the cat")),
    ("cosy-selfie",      "2.png",  dict(crop=(0, 230, 1179, 2326), rotate=90, alt="Cosy selfie in the maroon tee")),
    ("the-pout",         "1.png",  dict(crop=(0, 230, 1179, 2326), rotate=90, alt="You pouting at me")),
    ("you-and-the-cat",  "3.png",  dict(crop=(0, 492, 1179, 2064), alt="You stroking the cat on the sofa")),
    ("cat-in-blanket",   "16.jpg", dict(alt="You and the cat wrapped in a pink blanket")),
    ("you-glowing",      "15.jpg", dict(crop=(5, 0, 1179, 1370), alt="You, all dressed up and glowing", final=True)),

    # --- second batch ---------------------------------------------------------
    # Skipped as duplicates: 39 (screenshot of 38), 53 (same photo as 5.jpg),
    # and 64-121, which repeat 1-19 / 25-63.
    ("hiding-face",      "20.jpg", dict(alt="You hiding behind your hands")),
    ("black-ruffle-dress", "21.jpg", dict(alt="Mirror selfie, you in the black ruffle dress", final=True)),
    ("mid-yawn",         "22.jpg", dict(alt="You mid-yawn, cosy in bed")),
    ("pink-room-selfie", "24.jpg", dict(alt="Selfie together in your pink room")),
    ("christmas-tree",   "25.jpg", dict(alt="Us by the Christmas tree", final=True)),
    ("lego-night",       "26.jpg", dict(alt="You in pink pyjamas, building Lego")),
    ("the-portrait",     "27.jpg", dict(alt="Your portrait, all glamour", final=True)),
    ("lift-cuddle",      "28.jpg", dict(crop=(0, 247, 1284, 2531), rotate=90, alt="Cuddled up in the lift")),
    ("shop-selfie",      "29.jpg", dict(alt="Selfie together in the shop")),
    ("straw-hats",       "30.jpg", dict(alt="Us in straw hats")),
    ("cat-ears-smile",   "31.jpg", dict(alt="You in cat ears, beaming")),
    ("cat-ears-gasp",    "32.jpg", dict(alt="You in cat ears, gasping")),
    ("darlington",       "33.jpg", dict(alt="Us by the fence in Darlington", final=True)),
    ("cinema-selfie",    "34.png", dict(crop=(0, 770, 960, 1316), alt="A dark little selfie together")),
    ("purple-shoot",     "35.jpg", dict(alt="You on set against the purple backdrop")),
    ("car-selfie-2",     "36.jpg", dict(alt="Selfie together in the car", final=True)),
    ("sharing-a-bite",   "43.jpg", dict(alt="Sharing a bite at dinner", final=True)),
    ("soft-smile",       "44.jpg", dict(rotate=90, alt="You, soft-smiling selfie")),
    ("magazine-cover",   "45.jpg", dict(alt="You on the magazine cover", final=True)),
    ("milkshake",        "46.jpg", dict(alt="You with a milkshake and churros")),
    ("salon-day",        "47.jpg", dict(alt="You at the salon, mid-colour")),
    ("close-smile",      "48.jpg", dict(alt="Your close-up smile", final=True)),
    ("floral-dress",     "50.jpg", dict(alt="You in the floral dress in the garden", final=True)),
    ("white-gown",       "51.jpg", dict(alt="You in a white gown")),
    ("christmas-cat",    "52.jpg", dict(alt="Us and the cat by the Christmas tree", final=True)),
    ("cat-cuddle",       "54.jpg", dict(alt="You cuddling the cat")),
    ("magazine-shoot",   "55.jpg", dict(alt="You, magazine-shoot glow", final=True)),
    ("molten-light",     "56.jpg", dict(alt="Your magazine spread")),
    ("floral-edit",      "57.jpg", dict(alt="Your magazine spread, again")),
    ("city-lights",      "58.jpg", dict(alt="You glowing above the city lights", final=True)),
    ("cat-on-shoulder",  "59.jpg", dict(alt="The cat riding on your shoulder")),
    ("hallway-selfie",   "60.jpg", dict(rotate=90, alt="Selfie together in the hallway")),
    ("fast-asleep",      "84.jpg", dict(alt="You fast asleep")),
]


def resized(im, edge):
    im = im.copy()
    im.thumbnail((edge, edge), Image.LANCZOS)
    return im


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    THUMBS.mkdir(parents=True, exist_ok=True)
    entries = []
    for name, src, opt in PHOTOS:
        path = SRC / src
        if not path.exists():
            print(f"  skip {name}: {src} not found")
            continue
        im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
        if "crop" in opt:
            im = im.crop(opt["crop"])
        if opt.get("rotate"):
            im = im.rotate(opt["rotate"], expand=True)
        # fresh image from raw pixels -> no metadata carried over
        clean = Image.new("RGB", im.size)
        clean.paste(im)
        big = resized(clean, LARGE_EDGE)
        big.save(OUT / f"{name}.webp", "WEBP", quality=78, method=6)
        t = resized(clean, THUMB_EDGE)
        t.save(THUMBS / f"{name}.webp", "WEBP", quality=72, method=6)
        entries.append((name, t.size, big.size, opt.get("alt", ""), opt.get("caption", ""), bool(opt.get("final"))))
        print(f"  {name:22s} {clean.size[0]}x{clean.size[1]}")

    lines = [
        "// Generated by tools/prepare_photos.py. Edit PHOTOS in that script, then re-run it.",
        "window.PHOTOS = [",
    ]
    for name, (w, h), (lw, lh), alt, caption, final in entries:
        lines.append(
            f"  {{ name: {json.dumps(name)}, w: {w}, h: {h}, lw: {lw}, lh: {lh}, "
            f"alt: {json.dumps(alt, ensure_ascii=False)}, caption: {json.dumps(caption, ensure_ascii=False)}, "
            f"final: {str(final).lower()} }},"
        )
    lines.append("];\n")
    (ROOT / "site" / "js" / "photos.js").write_text("\n".join(lines))
    print(f"Wrote {len(entries)} photos and site/js/photos.js")


if __name__ == "__main__":
    main()
