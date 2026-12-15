# Sınav logo panel (After Effects)

A ScriptUI panel that builds Sınav logos in After Effects from vector parts, with the kurum name as live text set to the house standard.

## Install

You need After Effects 2024 or newer (tested in AE 2026). The **Core Sans A 55 Regular** and **Core Sans A 65 Bold** fonts must be installed. They are not in this repo.

- **Mac:** `bash install.sh`
- **Windows:** `powershell -ExecutionPolicy Bypass -File install.ps1`

The installer copies `Sinav_Logo_Panel.jsx` and the `sinav_logo_panel/` folder into every After Effects version's `Scripts/ScriptUI Panels` folder. Restart AE, then open **Window > Sinav_Logo_Panel.jsx**.

For the "Listeyi yenile" button, also turn on *Settings > Scripting & Expressions > Allow Scripts to Write Files and Access Network*.

## What it does

- **Logo (Ekle):** pick a type (Koleji, İleri Kurs with or without VIP, Anadolu Liseleri, Anadolu-Fen, Okulları, Ortaokulu, Anaokulu, İlkokulu, Kolej Okul Kurs, plain Sınav, eagle only), stacked or yatay, and colour, white or mono. Type the kurum name; two lines are allowed.
  - Clicking Ekle adds one precomp with separate shape layers (`SHP_EAGLE`, `SHP_FRAME`, `SHP_WORDMARK`, `SHP_BADGE`, `SHP_BAR`, `SHP_VIP_BADGE`) and the name as a text layer, `TXT_KURUM_ADI`.
  - The `CTRL_LOGO` null has sliders for logo scale, name size, gap and tracking. Their defaults are the standard sizes, and every layer can still be moved by hand.
- **Kurum list:** 42 kurumlar from the S5 Excel, active ones first. Picking one fills in the type, name, address and phones.
- **Outro:** adds a white outro at the current time. The stacked logo blurs in with no hard box edges, and the address and phones sit under it.
- **Alt logo:** adds the yatay logo at the standard bottom place. At 1080×1920 it is 462 px wide, centred, top at y 1748, and it scales with the comp size. It fades out before an outro.

## Name rules

- **Stacked:** Core Sans A 65 Bold, cap height 4.8 % of the logo width, centred.
- **Yatay:** cap height 4.33 % of the logo width, 2.6 % gap, centred under the SINAV wordmark (not under the eagle).
- **İleri Kurs banner:** the name is centred under the whole banner at 3.7 %.

## Refresh the kurum list

"Listeyi yenile" runs `sinav_logo_panel/make_kurumlar.py` with [uv](https://docs.astral.sh/uv/). The first time, it asks for the S5 folder (the one with `S5_LIST.xlsx` and `DATA/`) and remembers it on that PC. You can also run it by hand:

```
uv run --with openpyxl --with pillow --with numpy python -I sinav_logo_panel/make_kurumlar.py /path/to/S5
```

Without uv the panel keeps using the bundled `kurumlar.json`.

## Rebuild the vector library

The parts come from the Sınav .ai files (`sinav_logolar_hepsi.ai`, `sinavKursLogoSube.ai`, `sinav_okullari_logo.ai`). `tools/split_sources.sh` splits the artboards into PDFs in `sinav_logo_panel/src_pdf/`. `tools/build_lib.jsx` turns them into shape layers in `sinav_logo_lib.aep`.

## Limits

- AE tracking only takes whole numbers. The stacked name uses 39, against a measured 38.58.
- In white and mono modes, the İleri Kurs bar, the VIP badge and the Anaokulu/İlkokul badge stay in colour.
- The Anadolu Liseleri stacked, Okulları yatay and İleri Kurs / Okulları stacked lockups are put together from parts.

The logos belong to Sınav. This repo is for Sınav's own video work.
