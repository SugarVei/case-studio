"""Assemble the portable editor without network or package dependencies."""
from pathlib import Path
import sys

src = Path(__file__).resolve().parent
editor = (src / "shell.html").read_text(encoding="utf-8")
post_sources = sorted(src.glob("post-*.js"))
editor = editor.replace("/*__POSTS__*/", "\n".join(p.read_text(encoding="utf-8") for p in post_sources))
styles = [src / "style.css", src / "measurements.css"]
editor = editor.replace("/*__CSS__*/", "\n".join(p.read_text(encoding="utf-8") for p in styles))
for marker, filename in [
    ("ART", "art.js"), ("DEVICES", "devices.js"), ("ENGINE", "engine.js"),
    ("VENDOR3D","vendor-3d.js"), ("ACCESSORIES","accessories3d.js"), ("MODEL3D","model3d.js"),
    ("LIBRARY", "library.js"), ("UI", "ui.js"), ("FLOATING_PANELS", "floating-panels.js"),
]:
    code = (src / filename).read_text(encoding="utf-8")
    editor = editor.replace("/*__" + marker + "__*/", code)
target = Path(sys.argv[1]) if len(sys.argv)>1 else src.parent / "index.html"
staging = target.with_suffix(".building")
staging.write_text(editor, encoding="utf-8")
staging.replace(target)
