"""Validate the image/caption manifest before any livery-model training.

Install: python -m pip install -r training/requirements-livery.txt
Run:     python training/validate_livery_dataset.py
"""
from __future__ import annotations
import json
from pathlib import Path
from collections import Counter
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "training" / "livery-images"
MANIFEST = DATA_DIR / "manifest.jsonl"
ALLOWED_SPLITS = {"train", "validation", "test"}
ALLOWED_LICENSES = {"created_by_project_owner", "licensed_with_permission", "public_domain"}

def main():
    if not MANIFEST.exists():
        raise SystemExit(f"Missing manifest: {MANIFEST}")
    rows = []
    errors = []
    for line_no, raw in enumerate(MANIFEST.read_text(encoding="utf-8").splitlines(), 1):
        if not raw.strip():
            continue
        try:
            row = json.loads(raw)
        except json.JSONDecodeError as exc:
            errors.append(f"Line {line_no}: invalid JSON: {exc}")
            continue
        for key in ("image", "caption", "license", "split"):
            if not isinstance(row.get(key), str) or not row[key].strip():
                errors.append(f"Line {line_no}: missing {key}")
        if row.get("license") not in ALLOWED_LICENSES:
            errors.append(f"Line {line_no}: license must be one of {sorted(ALLOWED_LICENSES)}")
        if row.get("split") not in ALLOWED_SPLITS:
            errors.append(f"Line {line_no}: split must be one of {sorted(ALLOWED_SPLITS)}")
        image_rel = row.get("image", "")
        if image_rel and (Path(image_rel).is_absolute() or ".." in Path(image_rel).parts):
            errors.append(f"Line {line_no}: image path must stay inside the livery-images folder")
        image_path = DATA_DIR / image_rel
        if image_rel and image_path.exists() and image_path.is_file():
            try:
                with Image.open(image_path) as im:
                    im.verify()
                with Image.open(image_path) as im:
                    if im.width < 256 or im.height < 256:
                        errors.append(f"Line {line_no}: image is too small ({im.width}x{im.height}); use at least 256x256")
            except Exception as exc:
                errors.append(f"Line {line_no}: cannot read image {image_rel}: {exc}")
        elif image_rel:
            errors.append(f"Line {line_no}: image file not found: {image_rel}")
        rows.append(row)

    print(f"Manifest rows: {len(rows)}")
    print(f"Split counts: {dict(Counter(r.get('split','?') for r in rows))}")
    if len(rows) < 20:
        print("Dataset is not ready: aim for at least 20 reviewed images for an initial experiment; substantially more are needed for useful results.")
    if not any(r.get("split") == "train" for r in rows):
        errors.append("No training images found.")
    if not any(r.get("split") == "validation" for r in rows):
        errors.append("No validation images found.")
    if errors:
        print("\nDataset problems:")
        for error in errors:
            print(f"- {error}")
        raise SystemExit(1)
    print("Dataset manifest and image files passed validation.")

if __name__ == "__main__":
    main()
