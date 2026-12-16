"""Generate only the glyph outlines needed by a local project; do not bundle font files."""
import hashlib, re, shutil, subprocess
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen

FAMILY = "Theoryu Editorial"

def resolve_font(weight, explicit=None, index=None):
    if explicit:
        path=Path(explicit)
        if not path.is_file(): raise ValueError(f"Missing font: {path}")
        return path, index if index is not None else 0
    if index is not None: raise ValueError("Font index requires an explicit font path")
    if not shutil.which("fc-match"):
        raise ValueError("Install Noto Serif CJK SC and specify --serif-regular and --serif-bold (and TTC face indexes if needed)")
    style="Bold" if weight==700 else "Regular"
    path,face=subprocess.check_output(["fc-match","-f","%{file}\n%{index}",FAMILY+":style="+style],text=True).splitlines()
    return Path(path), int(face)

def outlined_face(path,index,weight,chars,strict_family=True)
    font=TTFont(path,fontNumber=index,lazy=True)
    try:
        names={n.toUnicode() for n in font["name"].names if n.nameID in (1,16)}
        if strict_family and FAMILY not in names:
            raise ValueError(f"Expected {FAMILY}; got {sorted(names)}. Use the exact website font files from scripts/fetch_brand_fonts.py.")
        actual=font["OS/2"].usWeightClass
        if actual!=weight: raise ValueError(f"Expected weight {weight}; got {actual}: {path}")
        units=font["head"].unitsPerEm; cmap=font.getBestCmap(); gs=font.getGlyphSet(); glyphs={}
        for ch in sorted(chars):
            name=cmap.get(ord(ch))
            if not name: raise ValueError(f"Missing glyph U+{ord(ch):04X} {ch!r} in {FAMILY}")
            glyph=gs[name]; pen=SVGPathPen(gs); glyph.draw(pen)
            bp=BoundsPen(gs); glyph.draw(bp)
            glyphs[ch]=[pen.getCommands(),glyph.width/units,[v/units for v in (bp.bounds or (0,0,0,0))]]
        return {"units":units,"glyphs":glyphs,"family":FAMILY,"source_family":sorted(names),"weight":weight,"font_sha256":hashlib.sha256(path.read_bytes()).hexdigest(),"face_index":index}
    finally: font.close()

def build_serif_art(job,source,regular=None,bold=None,regular_index=None,bold_index=None):
    # ASCII covers numbers/computed labels. Literal CJK and common punctuation
    # are collected from source/job. Dynamic/non-CJK text uses explicit glyphs.
    import json
    raw=json.dumps(job,ensure_ascii=False)+source
    raw=re.sub(r'\\u(?:\{([0-9a-fA-F]{1,6})\}|([0-9a-fA-F]{4}))',lambda m:chr(int(m.group(1) or m.group(2),16)),raw)
    chars=set(chr(i) for i in range(32,127))
    chars.update(ch for ch in raw if 0x2e80<=ord(ch)<=0x9fff or 0xf900<=ord(ch)<=0xfaff or 0xff00<=ord(ch)<=0xffef or 0x2000<=ord(ch)<=0x206f)
    extra=job.get("glyphs","")
    if not isinstance(extra,str): raise ValueError("job.glyphs must be a string")
    chars.update(extra)
    result={}
    for weight,path,idx in [(400,regular,regular_index),(700,bold,bold_index)]:
        path,idx=resolve_font(weight,path,idx)
        result[str(weight)]=outlined_face(path,idx,weight,chars,strict_family=not bool(path)
    return result
