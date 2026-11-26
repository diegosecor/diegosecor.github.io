#!/usr/bin/env python3
"""
Rename all files in Images/p16 to p16-01.ext, p16-02.ext, ...
Also updates list-project/parametric-nest.html replacing occurrences of the original filenames
(and their URL-encoded variants) with the new names.

Run from the repository root with: python .\python\rename_p16.py
"""
import os
import sys
from pathlib import Path
from uuid import uuid4
import urllib.parse

repo_root = Path(__file__).resolve().parent.parent
p16_dir = repo_root / 'Images' / 'parametric-nest'
html_file = repo_root / 'list-project' / 'parametric-nest.html'

if not p16_dir.exists():
    print(f"Directory not found: {p16_dir}")
    sys.exit(1)

files = [f for f in sorted(p16_dir.iterdir()) if f.is_file()]
if not files:
    print(f"No files found in {p16_dir}")
    sys.exit(0)

# Build mapping original -> new
mapping = {}
for i, f in enumerate(files, start=1):
    ext = f.suffix.lower()
    new_name = f"p16-{i:02d}{ext}"
    mapping[str(f.name)] = new_name

# Step 1: rename to temporary unique names to avoid collisions
temp_names = {}
for i, f in enumerate(files, start=1):
    ext = f.suffix
    tmp = p16_dir / f".rename_tmp_{i}_{uuid4().hex}{ext}"
    f.rename(tmp)
    temp_names[str(tmp.name)] = str(f.name)

# Step 2: rename temps to final names in the desired order
temps = [p for p in sorted(p16_dir.iterdir()) if p.name.startswith('.rename_tmp_')]
# We want to place final names in the same order as original sorted list; mapping preserves that
finals_map = {}
for i, (orig_name, new_name) in enumerate(mapping.items(), start=1):
    # find the temp that originally corresponded to orig_name
    # temp_names maps temp -> orig
    temp_path = None
    for tname, oname in temp_names.items():
        if oname == orig_name:
            temp_path = p16_dir / tname
            break
    if temp_path is None:
        print(f"Unable to find temp for {orig_name}")
        continue
    final_path = p16_dir / new_name
    temp_path.rename(final_path)
    finals_map[orig_name] = new_name

print("Renaming complete. Mapping:")
for k, v in finals_map.items():
    print(f"  {k} -> {v}")

# Step 3: update HTML references (replace raw and URL-encoded occurrences)
if html_file.exists():
    txt = html_file.read_text(encoding='utf-8')
    new_txt = txt
    for orig, new in finals_map.items():
        url_encoded = urllib.parse.quote(orig)
        # Replace both plain and encoded occurrences
        new_txt = new_txt.replace(orig, new)
        new_txt = new_txt.replace(url_encoded, new)
    if new_txt != txt:
        html_file.write_text(new_txt, encoding='utf-8')
        print(f"Updated HTML file: {html_file}")
    else:
        print("No references updated in HTML.")
else:
    print(f"HTML file not found: {html_file}")

print("Done.")
