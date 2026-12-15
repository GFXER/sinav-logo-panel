#!/bin/bash
# Install the Sınav logo panel into every After Effects user ScriptUI Panels folder (like 1337emoji).
# Then restart AE (or open it) and use Window > Sinav_Logo_Panel.jsx
set -e
D="$(cd "$(dirname "$0")" && pwd)"
for P in "$HOME/Library/Preferences/Adobe/After Effects/"*/Scripts/ScriptUI\ Panels; do
  [ -d "$P" ] || continue
  cp "$D/Sinav_Logo_Panel.jsx" "$P/"
  mkdir -p "$P/sinav_logo_panel"
  cp "$D/sinav_logo_panel/sinav_logo_lib.aep" "$D/sinav_logo_panel/kurumlar.json" "$D/sinav_logo_panel/make_kurumlar.py" "$P/sinav_logo_panel/"
  echo "installed -> $P"
done
