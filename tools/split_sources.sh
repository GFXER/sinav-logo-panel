#!/bin/bash
# Split the official Sınav .ai artboards (NAS, read only) into single-page PDFs for build_lib.jsx.
# Sources: /Volumes/sinav/00_elements/sinav_logolar_hepsi.ai (58 artboards), sinavKursLogoSube.ai, sinav_okullari_logo.ai
set -e
D="$(cd "$(dirname "$0")" && pwd)"; O="$D/../sinav_logo_panel/src_pdf"; N=/Volumes/sinav/00_elements
T="${TMPDIR:-/tmp}/pdfsplit_$$"; swiftc -O -o "$T" "$D/pdfsplit.swift"; mkdir -p "$O"
for p in 1 2 4 5 6 9 10 13 14 17 18 21 22 25 26 49; do "$T" "$N/sinav_logolar_hepsi.ai" $p "$O/h$p.pdf"; done
"$T" "$N/sinavKursLogoSube.ai" 1 "$O/iks.pdf"; "$T" "$N/sinav_okullari_logo.ai" 1 "$O/oks.pdf"; rm -f "$T"
