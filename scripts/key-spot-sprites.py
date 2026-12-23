#!/usr/bin/env python3
"""key-spot-sprites.py — chroma-key Sharp Eyes painted sprite sheets.

Sprite sheets are generated on a flat pure-magenta (#FF00FF) ground in a
strict 3x2 grid. This script slices each cell, keys the magenta out with
a distance-based alpha ramp, despills by un-mixing the key color from
semi-transparent edge pixels, keeps the object's real components (drops
speckle), trims to the alpha bounding box, and writes a WebP sprite per
object into public/spot/<world>/sprites/<object-id>.webp.

Usage:
  python3 scripts/key-spot-sprites.py <sheet.png> <id1,id2,id3,id4,id5,id6> [outdir]

Cell order is left-to-right, top-to-bottom. Every sprite is validated:
it must contain both transparent and opaque pixels and no strong magenta
residue in opaque pixels; failures are reported, never silently shipped.
"""
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

# px on the long side — sprites render at ~110 device px. The five
# rollout worlds key at 256 (SPOT_MAX_SPRITE=256): at display size
# the eye-check on validation composites showed no visible loss,
# and it keeps the six-world payload lean. Garden stays 320.
MAX_SPRITE = int(os.environ.get("SPOT_MAX_SPRITE", "320"))


def sample_key(sheet: Image.Image) -> np.ndarray:
    """The generator's 'pure magenta' is really ~(232, 0, 140) — sample
    the actual ground color from the sheet's corners instead of trusting
    the hex we asked for."""
    a = np.asarray(sheet.convert("RGB")).astype(np.float32)
    h, w, _ = a.shape
    patches = np.concatenate([
        a[:60, :60].reshape(-1, 3), a[:60, -60:].reshape(-1, 3),
        a[-60:, :60].reshape(-1, 3), a[-60:, -60:].reshape(-1, 3),
    ])
    return np.median(patches, axis=0)


def key_cell(cell: Image.Image, key: np.ndarray) -> Image.Image:
    rgb = np.asarray(cell.convert("RGB")).astype(np.float32)
    dist = np.sqrt(((rgb - key) ** 2).sum(axis=2)) / 441.673  # 0..1
    # Alpha from colour distance: <=0.045 from the sampled ground is
    # background, >=0.22 is solid object.
    alpha_dist = np.clip((dist - 0.045) / (0.22 - 0.045), 0.0, 1.0)
    # Alpha from spill: distance alone calls a pale object's edge blend
    # "opaque" (porcelain + magenta is still far from magenta), leaving a
    # pink rim. The ground's signature is two strong channels over one
    # weak one (green, for magenta); spill = min(strong) - weak measures
    # how much ground colour a pixel really holds.
    weak = int(np.argmin(key))
    strong = [c for c in range(3) if c != weak]
    spill = np.minimum(rgb[..., strong[0]], rgb[..., strong[1]]) - rgb[..., weak]
    spill_key = float(min(key[strong[0]], key[strong[1]]) - key[weak])
    alpha_spill = np.clip(1.0 - spill / max(spill_key * 0.88, 1.0), 0.0, 1.0)
    alpha = np.minimum(alpha_dist, alpha_spill)
    # Interior fill: an enclosed semi-transparent region whose alpha
    # never dips low is an object interior whose hue collides with the
    # ground (lavender, pink petals) — it is object, not hole. A real
    # see-through hole (trellis lattice) has near-zero alpha at its
    # centre and stays a hole; glass stays semi because its region
    # connects to the cell border.
    labels, count = ndimage.label(alpha < 0.98)
    if count:
        border = set(np.unique(np.concatenate([
            labels[0, :], labels[-1, :], labels[:, 0], labels[:, -1],
        ]))) - {0}
        mins = ndimage.minimum(alpha, labels, range(1, count + 1))
        fill = np.zeros(count + 1, dtype=bool)
        for lab in range(1, count + 1):
            if lab not in border and mins[lab - 1] >= 0.35:
                fill[lab] = True
        alpha = np.where(fill[labels], 1.0, alpha)
    # Un-mix the key color from semi-transparent pixels (despill):
    # C = a*F + (1-a)*K  =>  F = (C - (1-a)*K) / a
    a = alpha[..., None]
    semi = (alpha > 0.02) & (alpha < 0.98)
    if semi.any():
        fixed = (rgb - (1.0 - a) * key) / np.maximum(a, 0.05)
        rgb = np.where(semi[..., None], np.clip(fixed, 0, 255), rgb)
    # Drop speckle: keep components that are real parts of the object.
    # A component touching the cell border is a neighbour object bleeding
    # in from the next cell (objects always sit fully inside their cell),
    # so it goes too — unless it IS the object.
    solid = alpha > 0.5
    labels, count = ndimage.label(solid)
    if count:
        sizes = ndimage.sum(solid, labels, range(1, count + 1))
        keep = np.zeros(count + 1, dtype=bool)
        keep[1:] = sizes >= max(60.0, sizes.max() * 0.015)
        border_labels = set(np.unique(np.concatenate([
            labels[0, :], labels[-1, :], labels[:, 0], labels[:, -1],
        ]))) - {0}
        largest = int(np.argmax(sizes)) + 1
        for lab in border_labels:
            if lab != largest:
                keep[lab] = False
        alpha = np.where(keep[labels], alpha, 0.0)
    # Edge decontamination: any pixel that is not fully opaque takes the
    # colour of its nearest fully-opaque pixel. Semi edge pixels can keep
    # a key-coloured cast after un-mixing (worst on pale objects); the
    # nearest opaque colour cannot, by construction.
    opaque = alpha >= 0.98
    if opaque.any() and (~opaque).any():
        _, indices = ndimage.distance_transform_edt(
            ~opaque, return_indices=True)
        rgb = np.where(opaque[..., None], rgb, rgb[tuple(indices)])
    out = np.dstack([rgb, alpha * 255.0]).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    bbox = img.getchannel("A").getbbox()
    if bbox is None:
        raise ValueError("cell keyed to nothing")
    pad = 6
    box = (
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(img.width, bbox[2] + pad),
        min(img.height, bbox[3] + pad),
    )
    img = img.crop(box)
    # Downscale in premultiplied space: a plain RGBA resize interpolates
    # colour and alpha independently and bleeds edge colour outward.
    scale = min(MAX_SPRITE / img.width, MAX_SPRITE / img.height, 1.0)
    if scale < 1.0:
        size = (max(1, round(img.width * scale)), max(1, round(img.height * scale)))
        arr = np.asarray(img).astype(np.float32)
        arr[..., :3] *= arr[..., 3:4] / 255.0
        img = Image.fromarray(arr.astype(np.uint8), "RGBA").resize(size, Image.LANCZOS)
        arr = np.asarray(img).astype(np.float32)
        a255 = arr[..., 3:4]
        arr[..., :3] = np.where(
            a255 > 0, arr[..., :3] / np.maximum(a255, 1.0) * 255.0, 0)
        img = Image.fromarray(
            np.dstack([np.clip(arr[..., :3], 0, 255), a255]).astype(np.uint8),
            "RGBA")
    return img


def validate(img: Image.Image, key: np.ndarray) -> list[str]:
    arr = np.asarray(img).astype(np.float32)
    alpha = arr[..., 3]
    problems = []
    frac_transparent = float((alpha < 16).mean())
    frac_opaque = float((alpha > 240).mean())
    if frac_transparent < 0.05:
        problems.append(f"only {frac_transparent:.0%} transparent — key may have failed")
    if frac_opaque < 0.25:
        problems.append(f"only {frac_opaque:.0%} opaque — object may be eaten away")
    opaque = arr[..., :3][alpha > 240]
    if len(opaque):
        dist = np.sqrt(((opaque - key) ** 2).sum(axis=1)) / 441.673
        residue = float((dist < 0.10).mean())
        if residue > 0.005:
            problems.append(f"{residue:.1%} of opaque pixels still at the key color")
    # Fringe check: visible pixels NEAR the silhouette edge carrying
    # strong ground spill (min(strong channels) - weak channel) are an
    # un-cleaned key rim. Interior pixels are exempt — a painted pink
    # swirl inside a glass globe is art, not fringe.
    weak = int(np.argmin(key))
    strong = [c for c in range(3) if c != weak]
    visible_mask = alpha > 128
    if visible_mask.any():
        eroded = ndimage.binary_erosion(visible_mask, iterations=2)
        rim = visible_mask & ~eroded
        rim_rgb = arr[..., :3][rim]
        if len(rim_rgb):
            spill = np.minimum(rim_rgb[:, strong[0]], rim_rgb[:, strong[1]]) - rim_rgb[:, weak]
            fringed = float((spill > 70).mean())
            if fringed > 0.01:
                problems.append(f"{fringed:.1%} of rim pixels carry key-colour fringe")
    return problems


def main() -> int:
    sheet_path = Path(sys.argv[1])
    ids = sys.argv[2].split(",")
    outdir = Path(sys.argv[3] if len(sys.argv) > 3 else "public/spot/garden/sprites")
    assert len(ids) == 6, "a sheet carries exactly 6 object ids"
    outdir.mkdir(parents=True, exist_ok=True)
    sheet = Image.open(sheet_path).convert("RGB")
    key = sample_key(sheet)
    print(f"sampled key color: {key.round(0)}")
    cw, ch = sheet.width / 3, sheet.height / 2
    failures = 0
    for i, oid in enumerate(ids):
        cell = sheet.crop((int((i % 3) * cw), int((i // 3) * ch), int(((i % 3) + 1) * cw), int(((i // 3) + 1) * ch)))
        try:
            sprite = key_cell(cell, key)
        except ValueError as exc:
            print(f"FAIL {oid}: {exc}")
            failures += 1
            continue
        problems = validate(sprite, key)
        dest = outdir / f"{oid}.webp"
        sprite.save(dest, "WEBP", quality=88, method=6)
        status = "ok" if not problems else "WARN " + "; ".join(problems)
        if problems:
            failures += 1
        print(f"{status} {oid}: {sprite.width}x{sprite.height} {dest.stat().st_size // 1024}KB")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
