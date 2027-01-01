"""Builds the small font files the site preloads, from the full ones in node_modules.

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools==4.69.1 brotli==1.2.1
    /tmp/fonts/bin/python src/fonts/subset.py

Run it again after updating a @fontsource package or changing CORE, then copy the printed ranges to
the matching @font-face rules in src/styles/global.css.

All three fonts are under the SIL Open Font License (OFL.txt). "Plex" is a reserved name, so a changed
file must not use it. Newsreader and Karla reserve nothing, but the script renames every file the same way.
"""

from pathlib import Path

from fontTools.subset import Options, Subsetter, parse_unicodes
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = Path(__file__).parent
PACKAGES = HERE.parent.parent / "node_modules"

# Printable ASCII, no-break space, the punctuation the site's text uses, and "é" as in "résumé". An accented letter
# adds about 150 bytes here, while a page with a character missing from this list downloads the full file as well.
CORE = "U+20-7E,U+A0,U+A9,U+B7,U+E9,U+2013-2014,U+2018-2019,U+201C-201D,U+2022,U+2026"

# What browsers apply by default. The rest (fractions) would keep extra glyphs for styles the site does not use.
FEATURES = ["ccmp", "kern", "liga", "mark", "mkmk"]

FONTS = [
    {
        "source": "@fontsource/newsreader/files/newsreader-latin-500-normal.woff2",
        "original": "Newsreader",
        "name": "Site Serif",
        "weights": None,
    },
    {
        "source": "@fontsource-variable/karla/files/karla-latin-wght-normal.woff2",
        "original": "Karla",
        "name": "Site Sans",
        "weights": (400, 600),
    },
    {
        "source": "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2",
        "original": "Plex",
        "name": "Site Mono",
        "weights": None,
    },
]

COPYRIGHT, FAMILY, UNIQUE_ID, FULL_NAME, POSTSCRIPT_NAME = 0, 1, 3, 4, 6
LICENCE, LICENCE_URL = 13, 14


def rename(font, original, name):
    table = font["name"]
    renamed = {FAMILY: name, UNIQUE_ID: name, FULL_NAME: name, POSTSCRIPT_NAME: name.replace(" ", "")}
    for record in list(table.names):
        if record.nameID in renamed:
            record.string = renamed[record.nameID]
        elif original in record.toUnicode() and record.nameID not in (COPYRIGHT, LICENCE, LICENCE_URL):
            table.removeNames(nameID=record.nameID)


def css_range(codepoints):
    runs = []
    for point in sorted(codepoints):
        if runs and point == runs[-1][1] + 1:
            runs[-1][1] = point
        else:
            runs.append([point, point])
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs)


for spec in FONTS:
    font = TTFont(PACKAGES / spec["source"], recalcTimestamp=False)
    everything = {point for point in font.getBestCmap() if point >= 0x20}
    core = set(parse_unicodes(CORE)) & everything

    options = Options()
    options.layout_features = FEATURES
    options.name_IDs = ["*"]
    options.notdef_outline = True
    # Without glyph names, Chrome on macOS smooths text slightly differently on standard-resolution displays.
    options.glyph_names = True
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=core)
    subsetter.subset(font)
    if spec["weights"]:
        font = instancer.instantiateVariableFont(font, {"wght": spec["weights"]})

    rename(font, spec["original"], spec["name"])
    out = HERE / f"{spec['name'].lower().replace(' ', '-')}.woff2"
    font.flavor = "woff2"
    font.save(out)
    print(f"{out.name}: {out.stat().st_size} bytes\n  small file: {css_range(core)}\n  full file:  {css_range(everything - core)}")
