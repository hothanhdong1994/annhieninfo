"""Lossless web-font container conversion; preserve glyphs/metadata and OFL files."""
from pathlib import Path
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parents[1]
sources=list((root/'public/assets/fonts').glob('*.ttf')) or list((root/'source-assets/fonts').glob('*.ttf'))
for source in sources:
    font=TTFont(source)
    font.flavor='woff2'
    target=root/'public/assets/fonts'/source.with_suffix('.woff2').name
    font.save(target)
    print(source.name,source.stat().st_size,'->',target.stat().st_size)
