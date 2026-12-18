"""Generate vector glyph outlines from the canonical Theoryu font and its pinned CJK fallback."""
import hashlib, re, shutil, subprocess, json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen

FAMILY = "Theoryu Editorial"

def resolve_font(weight, explicit=None, index=None):
    if explicit:
        path=Path(explicit)
        if not path.is_file(): raise ValueError(f"Missing font: {path}")
        return path, index if index is not None else 0
    if index is not None: raise ValueError("Font index requires an explicit font path")
    if not shutil.which("fc-match"): raise ValueError("Run scripts/fetch_brand_fonts.py or provide explicit Theoryu Editorial font paths")
    style="Bold" if weight==700 else "Regular"
    path,face=subprocess.check_output(["fc-match","-f","%{file}\n%{index}",FAMILY+":style="+style],text=True).splitlines()
    return Path(path),int(face)

def outlined_face(path,index,weight,chars,strict_family=True,allowed_families=None,allow_missing=False,target_units=None):
    path=Path(path)
    font=TTFont(path,fontNumber=index,lazy=True)
    try:
        names={n.toUnicode() for n in font["name"].names if n.nameID in (1,16)}
        expected_names={FAMILY}
        expected_names.update(allowed_families or [])
        if strict_family and not names.intersection(expected_names):
            raise ValueError(f"Expected one of {sorted(expected_names)}; got {sorted(names)}")
        actual=font["OS/2"].usWeightClass
        if actual!=weight and not (actual==400 and weight==700): raise ValueError(f"Expected weight {weight}; got {actual}: {path}")
        units=font["head"].unitsPerEm
        output_units=target_units or units
        scale=output_units/units
        cmap=font.getBestCmap();gs=font.getGlyphSet();glyphs={};missing=[]
        for ch in sorted(chars):
            name=cmap.get(ord(ch))
            if not name and ch.isspace():
                candidates=("space","uni0020") if ord(ch)==0x20 else ("ideographicspace","uni3000")
                name=next((candidate for candidate in candidates if candidate in gs),None)
                if not name:
                    advance=1.0 if ord(ch)==0x3000 else 0.256
                    glyphs[ch]=["",advance,[0,0,0,0]]
                    continue
            if not name:
                if allow_missing:
                    missing.append(ch)
                    continue
                raise ValueError(f"Missing glyph U+{ord(ch):04X} {ch!r} in {FAMILY} / {sorted(names)}")
            glyph=gs[name]
            pen=SVGPathPen(gs)
            draw_pen=TransformPen(pen,(scale,0,0,scale,0,0)) if scale!=1 else pen
            glyph.draw(draw_pen)
            bp=BoundsPen(gs);glyph.draw(bp)
            glyphs[ch]=[pen.getCommands(),glyph.width/units,[v/units for v in (bp.bounds or (0,0,0,0))]]
        return {"units":output_units,"glyphs":glyphs,"family":FAMILY,"source_family":sorted(names),"weight":weight,"font_sha256":hashlib.sha256(path.read_bytes()).hexdigest(),"face_index":index,"missing":missing}
    finally:
        font.close()

def git_blob_sha1(data):
    return hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()

def build_serif_art(job,source,regular=None,bold=None,regular_index=None,bold_index=None,fallback_regular=None,fallback_bold=None):
    raw=json.dumps(job,ensure_ascii=False)+source
    raw=re.sub(r'\\\\u(?:\\{([0-9a-fA-F]{1,6})\\}|([0-9a-fA-F]{4}))',lambda m:chr(int(m.group(1) or m.group(2),16)),raw)
    chars=set(chr(i) for i in range(32,127))
    chars.update(ch for ch in raw if 0x00a0<=ord(ch)<=0x00ff or 0x2e80<=ord(ch)<=0x9fff or 0xf900<=ord(ch)<=0xfaff or 0xff00<=ord(ch)<=0xffef or 0x2000<=ord(ch)<=0x206f)
    extra=job.get("glyphs","")
    if not isinstance(extra,str): raise ValueError("job.glyphs must be a string")
    chars.update(extra);result={}
    root=Path(__file__).resolve().parents[1]
    manifest=json.loads((root/"brand/theoryu.tokens.json").read_text(encoding="utf-8"))
    fallback_config=json.loads((root/"brand/fonts.json").read_text(encoding="utf-8"))["fallback"]
    fallback_family=fallback_config["family"]
    if fallback_family not in manifest["typography"].get("fallback",[]):
        raise ValueError(f"{fallback_family} is not in the website-approved typography fallback stack")
    for weight,path,idx,fallback_path in [(400,regular,regular_index,fallback_regular),(700,bold,bold_index,fallback_bold)]:
        path,idx=resolve_font(weight,path,idx)
        allowed_names={manifest["typography"]["family"],*manifest["typography"].get("fallback",[])}
        primary=outlined_face(path,idx,weight,chars,strict_family=True,allowed_families=allowed_names,allow_missing=True)
        missing=primary.pop("missing")
        expected=manifest["typography"]["fontAssets"]["regular" if weight==400 else "bold"]["sha256"]
        if primary["font_sha256"]!=expected:
            raise ValueError(f"Font asset hash does not match the canonical Theoryu font for weight {weight}")
        if missing:
            if not fallback_path:
                raise ValueError(f"Theoryu Editorial subset is missing {len(missing)} required glyphs (e.g. {''.join(missing[:12])}). Run scripts/fetch_brand_fonts.py.")
            fallback_path=Path(fallback_path)
            if not fallback_path.is_file():
                raise ValueError(f"Missing pinned {fallback_family} fallback font: {fallback_path}. Run scripts/fetch_brand_fonts.py.")
            fallback_data=fallback_path.read_bytes()
            digest=git_blob_sha1(fallback_data)
            spec=fallback_config.get("assets",{}).get("regular" if weight==400 else "bold")
            if spec and (len(fallback_data)!=spec["size_bytes"] or digest!=spec["git_blob_sha1"]):
                raise ValueError(f"Pinned {fallback_family} {weight} font integrity check failed")
            fallback=outlined_face(fallback_path,0,weight,missing,strict_family=True,allowed_families={fallback_family},target_units=primary["units"])
            primary["glyphs"].update(fallback["glyphs"])
            primary["fallback_family"]=fallback_family
            primary["fallback_glyph_count"]=len(missing)
            primary["fallback_source_family"]=fallback["source_family"]
            primary["fallback_font_git_blob_sha1"]=digest
            primary["fallback_font_sha256"]=hashlib.sha256(fallback_data).hexdigest()
        else:
            primary["fallback_family"]=None
            primary["fallback_glyph_count"]=0
        result[str(weight)]=primary
    return result
