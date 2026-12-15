// build_lib.jsx: one-time builder of sinav_logo_panel/sinav_logo_lib.aep (vector shape layers split into parts).
// Run in AE on an EMPTY untitled project: ae_run.sh <abs path>/tools/build_lib.jsx
// Input: sinav_logo_panel/src_pdf/*.pdf (single artboards of the official Sınav .ai files, see split_sources.sh).
// Output: one comp per logo, "LIB_<TYPE>_<stacked|yatay>", layers = parts (EAGLE, FRAME, WORDMARK, BADGE, BAR, VIP),
// comp.comment = metadata the panel reads (part bounds, name rule).
app.beginSuppressDialogs();
(function () {
    var ROOT = new File($.fileName).parent.parent.fsName;
    var SRC = ROOT + "/sinav_logo_panel/src_pdf/";
    var OUT = ROOT + "/sinav_logo_panel/sinav_logo_lib.aep";
    var log = new File(ROOT + "/tools/build_lib.log"); log.encoding = "UTF-8"; log.open("w");
    function L(s) { log.write(s + "\n"); }
    if (app.project.file != null || app.project.numItems > 0) { L("ABORT: open project is not empty/untitled"); log.close(); return; }
    try {

    // ---------- geometry helpers ----------
    function walk(g, off, acc) {
        for (var i = 1; i <= g.numProperties; i++) {
            var p = g.property(i);
            if (p.matchName == "ADBE Vector Graphic - Fill" && acc.col == null) {
                var c = p.property("ADBE Vector Fill Color").value; acc.col = [c[0] * 255, c[1] * 255, c[2] * 255];
            }
            if (p.matchName == "ADBE Vector Shape - Group") {
                var v = p.property("ADBE Vector Shape").value.vertices;
                for (var k = 0; k < v.length; k++) {
                    var x = v[k][0] + off[0], y = v[k][1] + off[1];
                    if (x < acc.b[0]) acc.b[0] = x; if (y < acc.b[1]) acc.b[1] = y; if (x > acc.b[2]) acc.b[2] = x; if (y > acc.b[3]) acc.b[3] = y;
                }
            }
            if (p.matchName == "ADBE Vector Group") {
                var tr = p.property("ADBE Vector Transform Group");
                var ps = tr.property("ADBE Vector Position").value, an = tr.property("ADBE Vector Anchor").value;
                walk(p.property("ADBE Vectors Group"), [off[0] + ps[0] - an[0], off[1] + ps[1] - an[1]], acc);
            } else if (p.matchName == "ADBE Vectors Group") walk(p, off, acc);
        }
    }
    function groupInfo(layer) {
        var R = layer.property("ADBE Root Vectors Group"), out = [];
        for (var i = 1; i <= R.numProperties; i++) {
            var g = R.property(i), acc = { col: null, b: [1e9, 1e9, -1e9, -1e9] };
            if (g.matchName == "ADBE Vector Group") {
                var tr = g.property("ADBE Vector Transform Group");
                var ps = tr.property("ADBE Vector Position").value, an = tr.property("ADBE Vector Anchor").value;
                walk(g.property("ADBE Vectors Group"), [ps[0] - an[0], ps[1] - an[1]], acc);
            }
            out.push({ i: i, col: acc.col, b: acc.b, part: "" });
        }
        return out;
    }
    function isBlue(c) { return c && c[2] > 110 && c[0] < 90 && c[2] > c[1]; }
    function isRed(c) { return c && c[0] > 150 && c[1] < 90 && c[2] < 90; }
    function isWhite(c) { return c && c[0] > 245 && c[1] > 245 && c[2] > 245; }
    function layerBox(layer) { // comp-space bounds of a part layer (layer space -> comp via anchor/scale/position)
        var gi = groupInfo(layer), b = [1e9, 1e9, -1e9, -1e9];
        for (var i = 0; i < gi.length; i++) { var q = gi[i].b; if (q[0] < b[0]) b[0] = q[0]; if (q[1] < b[1]) b[1] = q[1]; if (q[2] > b[2]) b[2] = q[2]; if (q[3] > b[3]) b[3] = q[3]; }
        var an = layer.transform.anchorPoint.value, ps = layer.transform.position.value, sc = layer.transform.scale.value;
        return [(b[0] - an[0]) * sc[0] / 100 + ps[0], (b[1] - an[1]) * sc[1] / 100 + ps[1], (b[2] - an[0]) * sc[0] / 100 + ps[0], (b[3] - an[1]) * sc[1] / 100 + ps[1]];
    }
    function setColours(layer, fn) {
        function w(g) {
            for (var i = 1; i <= g.numProperties; i++) {
                var p = g.property(i);
                if (p.matchName == "ADBE Vector Graphic - Fill") {
                    var cp = p.property("ADBE Vector Fill Color"), c = cp.value, n = fn([c[0] * 255, c[1] * 255, c[2] * 255]);
                    if (n) cp.setValue([n[0] / 255, n[1] / 255, n[2] / 255, 1]);
                } else if (p.matchName == "ADBE Vector Group") w(p.property("ADBE Vectors Group"));
                else if (p.matchName == "ADBE Vectors Group") w(p);
            }
        }
        w(layer.property("ADBE Root Vectors Group"));
    }

    // ---------- sources: pdf -> shape layer ----------
    var srcComps = {}, srcLayers = {}, srcFootage = [];
    function convert(key) {
        if (srcLayers[key]) return srcLayers[key];
        var it = app.project.importFile(new ImportOptions(new File(SRC + key + ".pdf"))); srcFootage.push(it);
        var c = app.project.items.addComp("SRC_" + key, it.width, it.height, 1, 10, 25);
        var ly = c.layers.add(it);
        for (var j = 1; j <= c.numLayers; j++) c.layer(j).selected = false;
        ly.selected = true; c.openInViewer();
        app.executeCommand(app.findMenuCommandId("Create Shapes from Vector Layer"));
        var sh = c.layer(1);
        if (!(sh instanceof ShapeLayer)) throw new Error("Create Shapes failed for " + key);
        if (key == "iks" || key == "oks") setColours(sh, function (c) { // these two files carry print (CMYK-like) colours: bring them to the screen palette
            if (isRed(c)) return [227, 6, 19]; if (isBlue(c)) return [0, 105, 169]; return null;
        });
        srcComps[key] = c; srcLayers[key] = sh; return sh;
    }

    // classify top groups into parts
    function classify(key, mode, opt) {
        var gi = groupInfo(convert(key)); opt = opt || {};
        var i, eg = null;
        for (i = 0; i < gi.length; i++) { // drop white background boxes / hairlines
            var b = gi[i].b, w = b[2] - b[0], h = b[3] - b[1];
            if (isWhite(gi[i].col) && opt.dropWhite && (w < 6 || h < 6 || (b[0] < 0 && b[1] < 0))) gi[i].part = "DROP";
        }
        if (mode == "ikyatay") {
            for (i = 0; i < gi.length; i++) {
                var q = gi[i].b;
                if (q[0] >= 2000) gi[i].part = "VIP";
                else if (q[0] >= 70 && q[2] <= 360 && q[3] <= 350) gi[i].part = "EAGLE";
                else gi[i].part = "BAR";
            }
            return gi;
        }
        for (i = 0; i < gi.length; i++) { // the eagle = the blue group that is top-most (stacked) or left-most (yatay)
            if (gi[i].part || !isBlue(gi[i].col)) continue;
            if (!eg || (mode == "stacked" ? gi[i].b[1] < eg.b[1] : gi[i].b[0] < eg.b[0])) eg = gi[i];
        }
        for (i = 0; i < gi.length; i++) {
            var g = gi[i]; if (g.part) continue;
            var inEmblem = mode == "stacked" ? g.b[1] < eg.b[3] : g.b[2] <= eg.b[2] + 2;
            if (g === eg) g.part = "EAGLE";
            else if (inEmblem) g.part = "FRAME";
            else if (opt.badge && !isRed(g.col)) g.part = "BADGE";
            else g.part = "WORDMARK";
        }
        return gi;
    }

    // copy the groups of one part into comp as its own shape layer
    function makePart(comp, key, gi, part, name) {
        var keep = false, i;
        for (i = 0; i < gi.length; i++) if (gi[i].part == part) keep = true;
        if (!keep) return null;
        srcLayers[key].copyToComp(comp);
        var ly = comp.layer(1); ly.name = name || part;
        var R = ly.property("ADBE Root Vectors Group");
        for (i = gi.length - 1; i >= 0; i--) if (gi[i].part != part) R.property(gi[i].i).remove();
        ly.comment = part;
        return ly;
    }
    function maxIndex(gi, part) { var m = -1; for (var i = 0; i < gi.length; i++) if (gi[i].part == part && gi[i].i > m) m = gi[i].i; return m; }

    // build one library comp from (source, mode) or from pieces
    var libs = [];
    function libComp(type, layout) {
        var c = app.project.items.addComp("LIB_" + type + "_" + layout, 3200, 1400, 1, 10, 25); libs.push(c); return c;
    }
    function simple(type, layout, key, mode, opt) {
        var c = libComp(type, layout), gi = classify(key, mode, opt), parts = ["EAGLE", "FRAME", "WORDMARK", "BADGE", "BAR", "VIP"];
        // stack order like the source (a lower group index is drawn on top). A part is ranked by its LAST group
        // (the IK bar's letters come early but its red background is the last group, under the VIP badge): bottom-most first
        parts.sort(function (a, b) { return maxIndex(gi, b) - maxIndex(gi, a); });
        for (var i = 0; i < parts.length; i++) makePart(c, key, gi, parts[i]);
        return c;
    }
    function place(ly, from, dstL, dstB, s) { // move a part so its box `from` (comp space, scale 100) lands with left/bottom at dst, scale s
        var an = ly.transform.anchorPoint.value, ps = ly.transform.position.value;
        var lx = from[0] - ps[0] + an[0], lyb = from[3] - ps[1] + an[1];
        ly.transform.anchorPoint.setValue([lx, lyb]); ly.transform.position.setValue([dstL, dstB]); ly.transform.scale.setValue([s * 100, s * 100]);
    }
    function union(boxes) { var b = [1e9, 1e9, -1e9, -1e9]; for (var i = 0; i < boxes.length; i++) { var q = boxes[i]; if (!q) continue; if (q[0] < b[0]) b[0] = q[0]; if (q[1] < b[1]) b[1] = q[1]; if (q[2] > b[2]) b[2] = q[2]; if (q[3] > b[3]) b[3] = q[3]; } return b; }

    // ---------- the library ----------
    simple("SINAV", "stacked", "h2", "stacked");
    simple("SINAV", "yatay", "h1", "yatay");
    simple("KOLEJ", "stacked", "h6", "stacked");
    simple("KOLEJ", "yatay", "h5", "yatay");
    simple("IK", "stacked", "iks", "stacked", { dropWhite: true });
    simple("IK", "yatay", "h49", "ikyatay");
    simple("ORTA", "stacked", "h18", "stacked");
    simple("ORTA", "yatay", "h17", "yatay");
    simple("ANA", "stacked", "h10", "stacked", { badge: true });
    simple("ANA", "yatay", "h9", "yatay", { badge: true });
    simple("ILK", "stacked", "h14", "stacked", { badge: true });
    simple("ILK", "yatay", "h13", "yatay", { badge: true });
    simple("AL", "yatay", "h21", "yatay");
    simple("ALF", "stacked", "h26", "stacked");
    simple("ALF", "yatay", "h25", "yatay");
    simple("OKUL", "stacked", "oks", "stacked", { dropWhite: true });
    simple("KOK", "yatay", "h4", "yatay");

    // AL stacked: emblem of h22 + wordmark block of h21 (with ANADOLU), scaled so SINAV LİSELERİ matches h22's wordmark
    (function () {
        var c = libComp("AL", "stacked"), g22 = classify("h22", "stacked"), g21 = classify("h21", "yatay");
        makePart(c, "h22", g22, "EAGLE"); makePart(c, "h22", g22, "FRAME");
        var w22 = makePart(c, "h22", g22, "WORDMARK"), dst = layerBox(w22); w22.remove();
        var red = [1e9, 1e9, -1e9, -1e9]; // red letters of h21's wordmark (ANADOLU excluded)
        for (var i = 0; i < g21.length; i++) if (g21[i].part == "WORDMARK" && isRed(g21[i].col)) red = union([red, g21[i].b]);
        var w = makePart(c, "h21", g21, "WORDMARK"); var s = (dst[2] - dst[0]) / (red[2] - red[0]);
        place(w, red, dst[0], dst[3], s);
    })();
    // OKUL yatay: no wide file exists; emblem + wordmark of the stacked one in the proportions of yatay.py okul()
    (function () {
        var c = libComp("OKUL", "yatay"), g = classify("oks", "stacked", { dropWhite: true });
        var e1 = makePart(c, "oks", g, "EAGLE"), f1 = makePart(c, "oks", g, "FRAME"), wm = makePart(c, "oks", g, "WORDMARK");
        var eb = union([layerBox(e1), layerBox(f1)]), wb = layerBox(wm), h = 598, eh = eb[3] - eb[1], s = h / eh;
        place(e1, eb, 100, 100 + h, s); place(f1, eb, 100, 100 + h, s);
        var ew = (eb[2] - eb[0]) * s, wh = h * 0.965, ws = wh / (wb[3] - wb[1]);
        place(wm, wb, 100 + ew + 75, 100 + h, ws);
    })();
    // KARTAL: eagle + frame only (from the Koleji stacked lockup)
    (function () {
        var c = libComp("KARTAL", "stacked"), g = classify("h6", "stacked");
        makePart(c, "h6", g, "EAGLE"); makePart(c, "h6", g, "FRAME");
    })();

    // ---------- metadata ----------
    // rule: stacked = HORASAN branch line (cap 4.806 % of the logo width, gap 3.295 % under the wordmark, centred on the logo)
    //       yatay   = branch line 3.7 % of the logo width, 3 % under the logo, centred under the wordmark only (user 2026-12-15)
    //       ikyatay = IK wide banner: 3.7 %, cap top 0.4 % above the logo bottom, centred on the whole banner (as YATAY/K43)
    var KOLEJW = 0;
    for (var n = 0; n < libs.length; n++) if (libs[n].name == "LIB_KOLEJ_stacked") { var kb = []; for (var j = 1; j <= libs[n].numLayers; j++) kb.push(layerBox(libs[n].layer(j))); KOLEJW = union(kb); }
    for (n = 0; n < libs.length; n++) {
        var c = libs[n], parts = [], all = [];
        var type = c.name.split("_")[1], layout = c.name.split("_")[2];
        for (j = 1; j <= c.numLayers; j++) {
            var ly = c.layer(j), b = layerBox(ly); all.push(b);
            parts.push(ly.name + ":" + Math.round(b[0] * 100) / 100 + "," + Math.round(b[1] * 100) / 100 + "," + Math.round(b[2] * 100) / 100 + "," + Math.round(b[3] * 100) / 100);
        }
        var rule = layout == "stacked" ? "stacked" : (type == "IK" ? "ikyatay" : "yatay");
        var cx = (rule == "stacked" || type == "IK" || type == "KOK") ? "all" : "wm";
        var keep = type == "IK" ? (layout == "yatay" ? "EAGLE,BAR,VIP" : "WORDMARK") : "BADGE";
        var meta = "rule=" + rule + ";cx=" + cx + ";keep=" + keep + ";parts=" + parts.join("|");
        if (type == "KARTAL") meta += ";wref=" + Math.round((KOLEJW[2] - KOLEJW[0]) * 100) / 100; // name size as in the full Koleji lockup
        c.comment = meta; L(c.name + " " + meta);
    }
    // ---------- clean up and save ----------
    for (var k in srcComps) srcComps[k].remove();
    for (n = 0; n < srcFootage.length; n++) try { srcFootage[n].remove(); } catch (e) { }
    app.project.save(new File(OUT)); L("saved " + OUT);
    } catch (e) { L("ERR " + String(e.message) + " L" + e.line); }
    log.close();
})();
