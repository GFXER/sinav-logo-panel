// Sınav Logo Panel v1.0 (ScriptUI, After Effects 2026/2027)
// Window > Sinav_Logo_Panel.jsx
// - Logo builder: type, stacked / yatay, renkli / beyaz / mono, kurum name -> one precomp with separate vector layers
//   (eagle, frame, wordmark, badge / bar / VIP) + the kurum name as live Core Sans A 65 Bold text in the house standard.
// - Ready logos from S5_LIST.xlsx (kurumlar.json, "Listeyi yenile" rebuilds it).
// - Outro: white outro with the stacked logo + address + phones, blur-in without box edges.
// - Alt logo: yatay logo at the house bottom position, fades out before the outro.
// Needs the folder sinav_logo_panel/ next to this file (sinav_logo_lib.aep, kurumlar.json, make_kurumlar.py).
(function SinavLogoPanel(thisObj) {
    var VERSION = "1.0";
    var HERE = new File($.fileName).parent;
    var ASSET = new Folder(HERE.fsName + "/sinav_logo_panel");
    var LIB = new File(ASSET.fsName + "/sinav_logo_lib.aep");
    var KJSON = new File(ASSET.fsName + "/kurumlar.json");
    var UV = (function () {                                                          // uv in the usual places (mac + win)
        var h = $.getenv("HOME") || $.getenv("USERPROFILE") || "", c = [h + "/.local/bin/uv", "/opt/homebrew/bin/uv", "/usr/local/bin/uv", h + "/.cargo/bin/uv", h + "\\.local\\bin\\uv.exe"];
        for (var i = 0; i < c.length; i++) if (new File(c[i]).exists) return c[i];
        return c[0];
    })();

    // ---------------- house standard ----------------
    // stacked branch line = the HORASAN one (S5/DATA/name_line.py, measured on K09): cap 124 px and gap 85 px on a 2580 px logo
    // yatay branch line (user 2026-12-15, client's Yıldız reel; ysk_logos.py name_ref): cap 4.33 % of the logo width, gap 2.6 % under
    //   the wordmark, centred under the SINAV wordmark only; tracking 103 = YILDIZ at 22.9 % of the logo width
    // IK wide banner keeps the S5 K43 rule: cap 3.7 %, cap top 0.4 % above the banner bottom, centred on the whole banner
    var ST = { capW: 124 / 2580, gapW: 85 / 2580, yCap: 0.0433, yGap: 0.026, yTrack: 103, ikCap: 0.037, ikGap: -0.004,
               lead: 1.62, capRatio: 0.7, track: 39 };   // stacked tracking 38.58 measured; AE tracking is an integer
    // bottom logo (same rule): whole lockup 462 px wide @1080x1920, centred on the frame, top y 1748 (bottom ~1851)
    var ALT = { w: 462, top: 1748 };
    var FONT_B = "CoreSansA65Bold", FONT_M = "CoreSansA55Medium";
    var C_BLUE = [0, 105 / 255, 169 / 255], C_BLUE_IK = [14 / 255, 107 / 255, 172 / 255], C_WHITE = [1, 1, 1],
        C_NAVY = [16 / 255, 44 / 255, 92 / 255], C_RED = [227 / 255, 6 / 255, 19 / 255];
    var TYPES = [
        ["KOLEJ", "Sınav Koleji"], ["IK", "Sınav İleri Kurs (+VIP)"], ["AL", "Sınav Anadolu Liseleri"], ["ALF", "Sınav Anadolu-Fen Liseleri"],
        ["OKUL", "Sınav Okulları"], ["ORTA", "Sınav Ortaokulu"], ["ANA", "Sınav Koleji Anaokulu"], ["ILK", "Sınav Koleji İlkokulu"],
        ["KOK", "Sınav Kolej Okul Kurs (İzmir)"], ["SINAV", "Sınav (düz)"], ["KARTAL", "Kartal (sadece)"]];
    var ONLY = { KOK: "yatay", KARTAL: "stacked" };          // types that exist in one layout only
    var PARTNAME = { EAGLE: "SHP_EAGLE", FRAME: "SHP_FRAME", WORDMARK: "SHP_WORDMARK", BADGE: "SHP_BADGE", BAR: "SHP_BAR", VIP: "SHP_VIP_BADGE" };

    // ---------------- small helpers (ES3) ----------------
    function trUp(s) {                                       // Turkish capitals: i -> İ, ı -> I
        var o = "";
        for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += c == "i" ? "İ" : (c == "ı" ? "I" : c.toUpperCase()); }
        return o;
    }
    function slug(s) {
        var m = { "İ": "I", "ı": "I", "Ş": "S", "ş": "S", "Ğ": "G", "ğ": "G", "Ü": "U", "ü": "U", "Ö": "O", "ö": "O", "Ç": "C", "ç": "C" };
        var o = "";
        for (var i = 0; i < s.length; i++) { var c = s.charAt(i); c = m[c] || c; o += /[A-Za-z0-9]/.test(c) ? c.toUpperCase() : "_"; }
        return o.replace(/_+/g, "_").replace(/^_|_$/g, "");
    }
    function lines(s) { s = String(s || "").replace(/\r\n|\r/g, "\n"); var a = s.split("\n"), o = []; for (var i = 0; i < a.length; i++) { var t = a[i].replace(/^\s+|\s+$/g, ""); if (t) o.push(t); } return o; }
    function readJSON(f) { if (!f.exists) return null; f.encoding = "UTF-8"; f.open("r"); var t = f.read(); f.close(); try { return eval("(" + t + ")"); } catch (e) { return null; } }
    function parseMeta(s) {
        var o = { parts: {} }, a = String(s).split(";");
        for (var i = 0; i < a.length; i++) {
            var kv = a[i].split("="); if (kv.length < 2) continue;
            if (kv[0] == "parts") {
                var p = kv[1].split("|");
                for (var j = 0; j < p.length; j++) { var q = p[j].split(":"), b = q[1].split(","); o.parts[q[0]] = [parseFloat(b[0]), parseFloat(b[1]), parseFloat(b[2]), parseFloat(b[3])]; }
            } else o[kv[0]] = kv[1];
        }
        o.keep = o.keep ? o.keep.split(",") : [];
        return o;
    }
    function has(a, v) { for (var i = 0; i < a.length; i++) if (a[i] == v) return true; return false; }
    function union(boxes) { var b = null; for (var i = 0; i < boxes.length; i++) { var q = boxes[i]; if (!q) continue; if (!b) b = q.slice(0); else { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3]); } } return b; }
    function folder(name) {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name == name && it.parentFolder == app.project.rootFolder) return it; }
        return app.project.items.addFolder(name);
    }
    function findComp(fold, name) {
        for (var i = 1; i <= fold.numItems; i++) { var it = fold.item(i); if (it instanceof CompItem && it.name == name) return it; if (it instanceof FolderItem) { var r = findComp(it, name); if (r) return r; } }
        return null;
    }
    function setFills(layer, col) {
        function w(g) {
            for (var i = 1; i <= g.numProperties; i++) {
                var p = g.property(i);
                if (p.matchName == "ADBE Vector Graphic - Fill") p.property("ADBE Vector Fill Color").setValue([col[0], col[1], col[2], 1]);
                else if (p.matchName == "ADBE Vector Group") w(p.property("ADBE Vectors Group"));
                else if (p.matchName == "ADBE Vectors Group") w(p);
            }
        }
        w(layer.property("ADBE Root Vectors Group"));
    }
    function slider(layer, name, v) { var e = layer.property("ADBE Effect Parade").addProperty("ADBE Slider Control"); e.name = name; e.property(1).setValue(v); return e; }
    function textLayer(comp, str, font, size, col, track, lead) {
        var tl = comp.layers.addText(str), tp = tl.property("ADBE Text Properties").property("ADBE Text Document"), td = tp.value;
        td.resetCharStyle(); td.resetParagraphStyle();
        td.font = font; td.fontSize = size; td.applyFill = true; td.fillColor = col; td.applyStroke = false;
        td.tracking = Math.round(track || 0); td.justification = ParagraphJustification.CENTER_JUSTIFY;
        if (lead) { td.autoLeading = false; td.leading = lead; }
        tp.setValue(td); tl.label = 2; return tl;
    }
    function ease(prop, inf) { for (var k = 1; k <= prop.numKeys; k++) { var d = prop.value.length ? prop.value.length : 1, e = []; for (var j = 0; j < d; j++) e.push(new KeyframeEase(0, inf)); try { prop.setTemporalEaseAtKey(k, e, e); } catch (x) { var e1 = [new KeyframeEase(0, inf)]; prop.setTemporalEaseAtKey(k, e1, e1); } } }

    // ---------------- core: build one logo precomp ----------------
    // o = {type, layout, mode: "renkli"|"beyaz"|"mono", mono:[r,g,b], name:"…\n…", vip:true, W, H, par, dur, fps, pcName}
    function buildLogo(o) {
        if (!LIB.exists) throw new Error("Logo library missing: " + LIB.fsName);
        var layout = ONLY[o.type] || o.layout;
        var libF = app.project.importFile(new ImportOptions(LIB));
        try {
            var lc = findComp(libF, "LIB_" + o.type + "_" + layout);
            if (!lc) throw new Error("No library comp LIB_" + o.type + "_" + layout);
            var meta = parseMeta(lc.comment);
            var pc = app.project.items.addComp(o.pcName, o.W, o.H, o.par, o.dur, o.fps);
            pc.parentFolder = folder("SINAV_LOGO"); pc.comment = "sinav-logo-panel " + VERSION;
            var used = [], boxes = [], wm = [];
            for (var i = lc.numLayers; i >= 1; i--) {
                var src = lc.layer(i), part = src.comment;
                if (part == "VIP" && !o.vip) continue;
                src.copyToComp(pc);
                var ly = pc.layer(1); ly.name = PARTNAME[part] || ("SHP_" + part); ly.label = 4; ly.comment = part;
                ly.startTime = 0; ly.inPoint = 0; ly.outPoint = pc.duration;              // in first, then out (AE 26.5 quirk)
                used.push(ly); boxes.push(meta.parts[src.name] || meta.parts[part]);
                if (part == "WORDMARK" || part == "BADGE") wm.push(meta.parts[part]);
                if (o.mode != "renkli" && !has(meta.keep, part)) setFills(ly, o.mode == "beyaz" ? C_WHITE : o.mono);
            }
        } finally { libF.remove(); }
        try {
        var B = union(boxes), WM = union(wm) || B;
        var base = meta.wref ? parseFloat(meta.wref) : (B[2] - B[0]);
        var cap, gap, ref, cx, trk = ST.track;
        if (meta.rule == "stacked") { cap = ST.capW * base; gap = ST.gapW * base; ref = WM[3]; cx = (B[0] + B[2]) / 2; }
        else if (meta.rule == "ikyatay") { cap = ST.ikCap * base; gap = ST.ikGap * base; ref = B[3]; cx = (B[0] + B[2]) / 2; }
        else { cap = ST.yCap * base; gap = ST.yGap * base; ref = WM[3]; trk = ST.yTrack; cx = meta.cx == "wm" ? (WM[0] + WM[2]) / 2 : (B[0] + B[2]) / 2; }
        var fs = cap / ST.capRatio, ld = ST.lead * cap;
        // controller null: identity mapping at build time (anchor = position), moved/scaled by placeLogo()
        var ctrl = pc.layers.addNull(); ctrl.name = "CTRL_LOGO"; ctrl.label = 1;
        var nm = lines(o.name), tl = null, nameW = 0, fit = 100, bot = B[3];
        if (nm.length) {
            var col = o.mode == "renkli" ? (o.type == "IK" ? C_BLUE_IK : C_BLUE) : (o.mode == "beyaz" ? C_WHITE : o.mono);
            tl = textLayer(pc, nm.join("\r"), FONT_B, fs, col, trk, ld);
            tl.name = "TXT_KURUM_ADI"; tl.transform.position.setValue([cx, ref + gap + cap]);
            var r = tl.sourceRectAtTime(0, false); nameW = r.width;
            if (meta.rule != "stacked" && nameW > 0.98 * base) fit = Math.floor(98 * base / nameW * 100) / 100;   // yatay: long names shrink to the logo width
            bot = Math.max(B[3], ref + gap + cap * fit / 100 + (nm.length - 1) * ld * fit / 100);
        }
        var bw = Math.max(B[2] - B[0], nameW * fit / 100), bcx = (B[0] + B[2]) / 2, bcy = (B[1] + bot) / 2, bh = bot - B[1];
        ctrl.transform.anchorPoint.setValue([bcx, bcy, 0]); ctrl.transform.position.setValue([bcx, bcy, 0]);
        for (i = 0; i < used.length; i++) used[i].parent = ctrl;
        if (tl) tl.parent = ctrl;
        slider(ctrl, "Logo Scale %", 100); slider(ctrl, "Name Size %", fit); slider(ctrl, "Name Gap %", 100); slider(ctrl, "Name Tracking", trk);
        ctrl.transform.scale.expression = 'value * effect("Logo Scale %")(1) / 100';
        if (tl) {
            tl.property("ADBE Text Properties").property("ADBE Text Document").expression =
                'var c = thisComp.layer("CTRL_LOGO"), k = c.effect("Name Size %")(1) / 100;\n' +
                'text.sourceText.style.setFontSize(' + fs.toFixed(4) + ' * k).setTracking(Math.round(c.effect("Name Tracking")(1))).setAutoLeading(false).setLeading(' + ld.toFixed(4) + ' * k)';
            tl.transform.position.expression =
                'var c = thisComp.layer("CTRL_LOGO"), k = c.effect("Name Size %")(1) / 100, g = c.effect("Name Gap %")(1) / 100;\n' +
                'value + [0, ' + gap.toFixed(4) + ' * (g - 1) + ' + cap.toFixed(4) + ' * (k - 1)]';
        }
        } catch (err) { try { pc.remove(); } catch (x) { } throw err; }
        return { pc: pc, ctrl: ctrl, bw: bw, bh: bh, bcx: bcx, bcy: bcy, nameCx: cx, hasName: !!tl, layout: layout };
    }
    function placeLogo(res, tx, ty, widthPx) {
        var s = widthPx / res.bw;
        res.ctrl.transform.position.setValue([tx, ty, 0]); res.ctrl.transform.scale.setValue([s * 100, s * 100, 100]);
        res.scale = s; return s;
    }

    var DATA = readJSON(KJSON), KUR = DATA ? DATA.kurumlar : [];
    // ---------------- actions (UI-independent; p = parameters) ----------------
    // p = {type, layout, mode, mono, name, vip, width, adres:[], tel:[], adrSize, telSize, dur}
    function comp() { var c = app.project.activeItem; if (!(c instanceof CompItem)) throw new Error("Önce bir kompozisyon aç (aktif comp yok)."); return c; }
    function k1080(c) { return Math.min(c.width / 1080, c.height / 1920); }
    function opts(c, p, layout, mode) {
        var nm = lines(p.name), lay = ONLY[p.type] || layout;
        for (var i = 0; i < nm.length; i++) nm[i] = trUp(nm[i]);
        return { type: p.type, layout: lay, mode: mode || p.mode, mono: p.mono || [0, 0, 0], name: nm.join("\n"), vip: p.vip !== false,
                 W: c.width, H: c.height, par: c.pixelAspect, dur: c.duration, fps: c.frameRate,
                 pcName: "LOGO_" + p.type + (nm.length ? "_" + slug(nm.join(" ")) : "") + "_" + lay };
    }
    function defWidth(o) { return o.layout == "stacked" ? 800 : ALT.w; }
    function widthOr(p, def) { var v = parseFloat(p.width); return isNaN(v) || v <= 0 ? def : v; }
    function fadeBeforeOutro(c) {
        var t0 = null, i;
        for (i = 1; i <= c.numLayers; i++) if (c.layer(i).comment == "SINAV_OUTRO") t0 = t0 === null ? c.layer(i).inPoint : Math.min(t0, c.layer(i).inPoint);
        if (t0 === null) return;
        for (i = 1; i <= c.numLayers; i++) {
            var L = c.layer(i); if (L.comment != "SINAV_ALT") continue;
            var op = L.transform.opacity; while (op.numKeys) op.removeKey(1);
            op.setValueAtTime(Math.max(0, t0 - 0.4), 100); op.setValueAtTime(t0, 0); ease(op, 80);
        }
    }
    function doAdd(p) {
        var c = comp(), o = opts(c, p, p.layout), res = buildLogo(o), k = k1080(c);
        placeLogo(res, c.width / 2, c.height / 2, widthOr(p, defWidth(o)) * k);
        var L = c.layers.add(res.pc); L.startTime = 0; L.label = 10; L.comment = "SINAV_LOGO";
        return res.pc.name + " eklendi";
    }
    function doAlt(p) {
        var c = comp(), o = opts(c, p, "yatay", p.mode == "renkli" ? "beyaz" : p.mode);   // bottom logo: white unless Mono is picked
        if (p.altRenkli) o.mode = "renkli";
        if (o.type == "KARTAL") { o.type = "SINAV"; o.pcName = o.pcName.replace("LOGO_KARTAL", "LOGO_SINAV"); }
        o.layout = ONLY[o.type] || "yatay"; o.pcName = o.pcName.replace(/_(stacked|yatay)$/, "_yatay");
        var res = buildLogo(o), k = k1080(c), w = widthOr(p, defWidth(o)) * k;
        var s = w / res.bw, ty = c.height / 2 + (ALT.top - 960) * k + s * res.bh / 2;   // whole lockup: top at y 1748 @1080
        placeLogo(res, c.width / 2, ty, w);                                               // centred on the frame as a whole
        var L = c.layers.add(res.pc); L.name = "ALT_" + res.pc.name; L.label = 10; L.comment = "SINAV_ALT";
        fadeBeforeOutro(c);
        return "Alt logo eklendi (" + Math.round(w) + " px)";
    }
    function doOutro(p) {
        var c = comp(), k = k1080(c), D = parseFloat(p.dur); if (isNaN(D) || D <= 0) D = 3;
        D = Math.round(D / c.frameDuration) * c.frameDuration; var t0 = c.time;
        var o = opts(c, p, "stacked", "renkli"); o.dur = D;
        var A = p.adres || [], T = p.tel || [], adrSize = p.adrSize || 42;
        var res = buildLogo(o);
        // layout = S5/DATA/adr.py (units 1080x1920): logo, then address (Core Sans A 55, navy) and phones (Core Sans A 65, red)
        var ar = res.bw / res.bh, ww = Math.min(800, 800 * ar), lh = ww / ar, s1 = A.length > 3 ? Math.min(adrSize, 36) : adrSize, z = T.length < 3 ? 60 : 54;
        var hA = A.length * s1 * 1.32, hT = T.length * z * 1.25, g1 = 78, g2 = 36, TOP = 270, BOT = 1480, cy, y;
        if (!A.length && !T.length) cy = 820;
        else {
            var tot = lh + g1 + hA + (A.length && T.length ? g2 : 0) + hT, f = Math.min(1, (BOT - TOP - (tot - lh)) / lh);
            var rest = tot - lh; ww *= f; lh *= f; tot = lh + rest; y = TOP + (BOT - TOP - tot) * 0.42; cy = y + lh / 2; y += lh + g1;
        }
        var X = function (v) { return c.width / 2 + (v - 540) * k; }, Y = function (v) { return c.height / 2 + (v - 960) * k; };
        placeLogo(res, X(540), Y(cy), ww * k);
        var nm = res.pc.name.replace(/^LOGO_/, "");
        var oc = app.project.items.addComp("OUTRO_" + nm, c.width, c.height, c.pixelAspect, D, c.frameRate); oc.parentFolder = folder("SINAV_LOGO");
        var i, tl, ic = null;
        if (A.length || T.length) {
            ic = app.project.items.addComp("OUTRO_BILGI_" + nm, c.width, c.height, c.pixelAspect, D, c.frameRate); ic.parentFolder = folder("SINAV_LOGO");
            for (i = 0; i < A.length; i++) { tl = textLayer(ic, A[i], FONT_M, s1 * k, C_NAVY, 0); tl.name = "TXT_ADRES_" + (i + 1); tl.transform.position.setValue([X(540), Y(y + s1 * 0.74 + i * s1 * 1.32)]); }
            if (A.length) y += hA + (T.length ? g2 : 0);
            for (i = 0; i < T.length; i++) { tl = textLayer(ic, T[i], FONT_B, z * k, C_RED, 0); tl.name = "TXT_TELEFON_" + (i + 1); tl.transform.position.setValue([X(540), Y(y + z * 0.74 + i * z * 1.25)]); }
        }
        var bg = oc.layers.addSolid([1, 1, 1], "SHP_BEYAZ", c.width, c.height, c.pixelAspect, D); bg.label = 9;
        var Li = null; if (ic) { Li = oc.layers.add(ic); Li.name = "PC_BILGI"; Li.label = 10; }
        var Ll = oc.layers.add(res.pc); Ll.name = "PC_LOGO"; Ll.label = 10;
        // blur-in on comp-sized precomp layers with Repeat Edge Pixels off: the blur never meets a layer edge (no box edges)
        function blurIn(L, t, amt) {
            L.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
            var fx = L.property("ADBE Effect Parade").property(1);
            try { fx.property("ADBE Gaussian Blur 2-0003").setValue(0); } catch (e) { }
            var b = fx.property("ADBE Gaussian Blur 2-0001"); b.setValueAtTime(t, amt); b.setValueAtTime(t + 0.8, 0); ease(b, 90);
            var op = L.transform.opacity; op.setValueAtTime(t, 0); op.setValueAtTime(t + 0.4, 100); ease(op, 70);
            var sc = L.transform.scale; sc.setValueAtTime(t, [104, 104]); sc.setValueAtTime(t + 0.8, [100, 100]); ease(sc, 90);
        }
        blurIn(Ll, 0, 60 * k); if (Li) blurIn(Li, 0.3, 40 * k);
        var L = c.layers.add(oc); L.startTime = t0; L.name = oc.name; L.label = 10; L.comment = "SINAV_OUTRO";
        fadeBeforeOutro(c);
        return "Outro eklendi @" + t0.toFixed(2) + " s, " + D.toFixed(2) + " s";
    }
    function run(name, fn) {
        app.beginUndoGroup("Sınav Logo: " + name);
        var m = null;
        try { m = fn(); } catch (e) { m = "HATA: " + String(e.message) + (e.line ? " (L" + e.line + ")" : ""); if (!$.global.SINAV_LOGO_NO_UI) alert("Sınav Logo: " + m); }
        app.endUndoGroup(); return m;
    }
    $.global.SinavLogoAPI = { add: function (p) { return run("Ekle", function () { return doAdd(p); }); },
                              alt: function (p) { return run("Alt logo", function () { return doAlt(p); }); },
                              outro: function (p) { return run("Outro", function () { return doOutro(p); }); },
                              kurumlar: function () { return KUR; }, version: VERSION };
    if ($.global.SINAV_LOGO_NO_UI) return;

    // ---------------- UI ----------------
    var pal = (thisObj instanceof Panel) ? thisObj : new Window("palette", "Sınav Logo " + VERSION, undefined, { resizeable: true });
    pal.orientation = "column"; pal.alignChildren = ["fill", "top"]; pal.spacing = 6; pal.margins = 8;

    var g0 = pal.add("panel", undefined, "Hazır logo (S5_LIST.xlsx)"); g0.alignChildren = ["fill", "top"];
    var ddK = g0.add("dropdownlist"); var gR = g0.add("group"); gR.alignment = ["fill", "top"];
    var btRef = gR.add("button", undefined, "Listeyi yenile"); var stK = gR.add("statictext", undefined, ""); stK.alignment = ["fill", "center"];
    function fillKur() {
        ddK.removeAll(); ddK.add("item", "— Manuel —");
        for (var i = 0; i < KUR.length; i++) ddK.add("item", KUR[i].label);
        ddK.selection = 0; stK.text = KUR.length ? KUR.length + " kurum" : "kurumlar.json yok";
    }
    var g1 = pal.add("panel", undefined, "Logo"); g1.alignChildren = ["fill", "top"];
    var ddT = g1.add("dropdownlist"); for (var t = 0; t < TYPES.length; t++) ddT.add("item", TYPES[t][1]); ddT.selection = 0;
    var gL = g1.add("group"); var rbS = gL.add("radiobutton", undefined, "Stacked"), rbY = gL.add("radiobutton", undefined, "Yatay"); rbS.value = true;
    var gC = g1.add("group"); gC.add("statictext", undefined, "Renk:"); var ddC = gC.add("dropdownlist", undefined, ["Renkli", "Beyaz", "Mono"]); ddC.selection = 0;
    var btMono = gC.add("button", undefined, "Mono renk"); var MONO = [0, 0, 0];
    var cbVIP = g1.add("checkbox", undefined, "VIP rozeti (İleri Kurs yatay)"); cbVIP.value = true;
    g1.add("statictext", undefined, "Kurum adı (Enter = 2. satır):");
    var etN = g1.add("edittext", undefined, "", { multiline: true }); etN.preferredSize.height = 44;
    var gW = g1.add("group"); gW.add("statictext", undefined, "Genişlik px @1080:"); var etW = gW.add("edittext", undefined, "auto"); etW.characters = 6;
    var btAdd = g1.add("button", undefined, "Ekle");

    var g2 = pal.add("panel", undefined, "Outro (beyaz)"); g2.alignChildren = ["fill", "top"];
    g2.add("statictext", undefined, "Adres (satır satır):"); var etA = g2.add("edittext", undefined, "", { multiline: true }); etA.preferredSize.height = 54;
    g2.add("statictext", undefined, "Telefon (satır satır):"); var etP = g2.add("edittext", undefined, "", { multiline: true }); etP.preferredSize.height = 40;
    var gD = g2.add("group"); gD.add("statictext", undefined, "Süre (sn):"); var etD = gD.add("edittext", undefined, "3"); etD.characters = 4;
    var btOut = g2.add("button", undefined, "Outro ekle (CTI'dan)");
    var g3 = pal.add("panel", undefined, "Alt logo (9:16)"); g3.alignChildren = ["fill", "top"];
    var cbAltC = g3.add("checkbox", undefined, "Renkli (açık sahne); kapalıysa beyaz"); cbAltC.value = false;
    var btAlt = g3.add("button", undefined, "Alt logo ekle");
    var stS = pal.add("statictext", undefined, "Sınav Logo " + VERSION, { truncate: "end" }); stS.alignment = ["fill", "bottom"];

    var adrSize = 42, telSize = 60;
    ddK.onChange = function () {
        var i = ddK.selection ? ddK.selection.index - 1 : -1; if (i < 0) return;
        var k = KUR[i];
        for (var t = 0; t < TYPES.length; t++) if (TYPES[t][0] == k.type) ddT.selection = t;
        etN.text = String(k.name).replace(/\n/g, "\r"); etA.text = k.adres.join("\r"); etP.text = k.tel.join("\r");
        adrSize = k.adres_size || 42; telSize = k.tel_size || 60; syncUI();
    };
    function syncUI() {
        var c = TYPES[ddT.selection.index][0];
        rbS.enabled = rbY.enabled = !ONLY[c]; if (ONLY[c]) { rbS.value = ONLY[c] == "stacked"; rbY.value = !rbS.value; }
        cbVIP.enabled = c == "IK"; btMono.enabled = ddC.selection.index == 2;
    }
    ddT.onChange = syncUI; ddC.onChange = syncUI; rbS.onClick = rbY.onClick = syncUI;
    btMono.onClick = function () {
        var h = $.colorPicker(Math.round(MONO[0] * 255) * 65536 + Math.round(MONO[1] * 255) * 256 + Math.round(MONO[2] * 255));
        if (h >= 0) MONO = [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
    };
    btRef.onClick = function () {
        var py = ASSET.fsName + "/make_kurumlar.py";
        // S5 folder (has S5_LIST.xlsx + DATA/): remembered per PC; asked once when it isn't found
        var S5 = app.settings.haveSetting("SinavLogo", "S5") ? app.settings.getSetting("SinavLogo", "S5") : "";
        if (!S5 || !new File(S5 + "/S5_LIST.xlsx").exists) {
            var f = Folder.selectDialog("S5 klasörünü seç (içinde S5_LIST.xlsx ve DATA var)");
            if (!f) return; S5 = f.fsName; app.settings.saveSetting("SinavLogo", "S5", S5);
        }
        if (!new File(UV).exists) { alert("uv bulunamadı (https://docs.astral.sh/uv/). Terminal:\nuv run --with openpyxl --with pillow --with numpy python -I \"" + py + "\" \"" + S5 + "\""); return; }
        stK.text = "yenileniyor…";
        var out = system.callSystem("\"" + UV + "\" run --with openpyxl --with pillow --with numpy python -I \"" + py + "\" \"" + S5 + "\" 2>&1");
        DATA = readJSON(KJSON); KUR = DATA ? DATA.kurumlar : []; fillKur(); stS.text = String(out).replace(/\s+$/, "").split("\n").pop();
    };

    function P() {
        return { type: TYPES[ddT.selection.index][0], layout: rbS.value ? "stacked" : "yatay", mode: ["renkli", "beyaz", "mono"][ddC.selection.index],
                 mono: MONO, name: etN.text, vip: cbVIP.value, width: etW.text, adres: lines(etA.text), tel: lines(etP.text),
                 adrSize: adrSize, telSize: telSize, dur: etD.text, altRenkli: cbAltC.value };
    }
    btAdd.onClick = function () { stS.text = $.global.SinavLogoAPI.add(P()); };
    btAlt.onClick = function () { stS.text = $.global.SinavLogoAPI.alt(P()); };
    btOut.onClick = function () { stS.text = $.global.SinavLogoAPI.outro(P()); };

    fillKur(); syncUI();
    if ($.global.SINAV_LOGO_UI_TEST) { pal.layout.layout(true); $.global.SINAV_LOGO_UI_TEST = "ok " + ddK.items.length + " items"; return; }
    if (pal instanceof Window) { pal.center(); pal.show(); } else pal.layout.layout(true);
    pal.onResizing = pal.onResize = function () { this.layout.resize(); };
})(this);
