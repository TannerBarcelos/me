#!/usr/bin/env bash
# Rebuilds src/fonts/*.woff2 from the fontsource packages. Run it after upgrading
# those packages or changing CHARS. Needs uv (https://docs.astral.sh/uv/).
#
# These files hold only the characters nearly every page needs, at weights 400-700.
# Anything else comes from the full fontsource file, which global.css loads on
# demand. Keep the unicode-range lists there in step with CHARS.
set -euo pipefail
cd "$(dirname "$0")/.."

CHARS='U+0020-007E,U+00A0,U+00A9,U+00B7,U+00D7,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026'
SANS=node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2
MONO=node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

fonttools() { uvx --from 'fonttools[woff]==4.69.1' "$@"; }
subset() {
    # Hinting stays in: it keeps small text sharp on low-resolution Windows screens.
    fonttools pyftsubset "$1" --output-file="$2" --unicodes="$CHARS" --flavor=woff2 \
        --layout-features=ccmp,kern,liga,mark,mkmk
}

fonttools fonttools varLib.instancer "$SANS" wght=400:700 --no-recalc-timestamp -o "$tmp/sans.ttf"
subset "$tmp/sans.ttf" src/fonts/ibm-plex-sans-basic.woff2
subset "$MONO" src/fonts/ibm-plex-mono-basic.woff2
ls -l src/fonts
