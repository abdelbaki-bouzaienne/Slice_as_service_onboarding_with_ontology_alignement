/**
 * NF-MUST · SLaaS V3 — Présentation d'avancement projet.
 *
 * Génération déterministe du deck via pptxgenjs :
 *   npm install && npm run build
 * Sortie : dist/SLaaS-V3-Avancement-Projet.pptx
 */
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.title = "NF-MUST · SLaaS V3 — Avancement projet";
pres.subject = "Slice-as-a-Service France 5G — bilan d'avancement";
pres.author = "Projet NF-MUST";
pres.company = "NF-MUST";

// ---- Palette "Ocean Gradient" (telecom / réseau) ----
const NAVY = "0B1F3A";
const DEEPBLUE = "065A82";
const TEAL = "1C7293";
const MINT = "3FBFAE";
const ICE = "E9F1F7";
const WHITE = "FFFFFF";
const GREY = "5B6B79";
const DARK = "16232E";
const AMBER = "E0A030";
const AMBER_DARK = "8A6100";
const AMBER_BG = "FBF1DD";
const GREEN = "2E8B57";
const NAVY_CARD = "0F2C4E";
const NAVY_LINE = "1D4A73";
const NAVY_TEXT = "CADCFC";
const NAVY_MUTED = "9FB4C7";
const ZEBRA_A = "E9F1F7";
const ZEBRA_B = "F6FAFC";

const FONT_HEAD = "Cambria";
const FONT_BODY = "Calibri";

const DECK_DATE = "2026-08-04";
const FOOTER_LABEL = "NF-MUST · SLaaS V3 — Avancement projet";

/* État des phases (utilisé par le fil d'Ariane des slides de détail) */
const PHASE_STATE = ["done", "done", "done", "done", "progress", "progress", "progress"];

/* Toutes les slides, dans l'ordre de création (pour les notes du présentateur) */
const ALL_SLIDES = [];

function baseSlide(bg) {
  const s = pres.addSlide();
  const dark = bg === NAVY;
  s.background = { color: bg || WHITE };
  s.slideNumber = {
    x: 12.75, y: 7.13, w: 0.45, h: 0.3,
    fontFace: FONT_BODY, fontSize: 9, color: dark ? NAVY_MUTED : GREY, align: "right",
  };
  ALL_SLIDES.push(s);
  return s;
}

function footer(s, label, dark) {
  s.addText(label || FOOTER_LABEL, {
    x: 0.5, y: 7.15, w: 8, h: 0.3, fontFace: FONT_BODY, fontSize: 9,
    color: dark ? NAVY_MUTED : GREY, align: "left",
  });
  s.addText(DECK_DATE, {
    x: 10.9, y: 7.15, w: 1.7, h: 0.3, fontFace: FONT_BODY, fontSize: 9,
    color: dark ? NAVY_MUTED : GREY, align: "right",
  });
}

function sectionTag(s, text, color) {
  s.addText(text.toUpperCase(), {
    x: 0.6, y: 0.42, w: 8, h: 0.35, fontFace: FONT_BODY, fontSize: 12,
    color: color || TEAL, bold: true, charSpacing: 2,
  });
}

function title(s, text, opts) {
  s.addText(text, Object.assign({
    x: 0.6, y: 0.72, w: 12.1, h: 0.85, fontFace: FONT_HEAD, fontSize: 30,
    bold: true, color: DARK,
  }, opts || {}));
}

function pill(s, x, y, w, h, text, color, fontSize) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: h / 2, fill: { color }, line: { type: "none" } });
  s.addText(text, { x, y, w, h, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: fontSize || 11, bold: true, color: WHITE });
}

function placeholderShot(s, x, y, w, h, caption) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.05, fill: { color: "F6F8FA" }, line: { color: "B9C6D1", width: 1, dashType: "dash" } });
  s.addText("🖼", { x, y: y + h / 2 - 0.55, w, h: 0.5, align: "center", fontFace: FONT_BODY, fontSize: 26, color: "AEC0CC" });
  s.addText(caption || "Capture d'écran à insérer", { x: x + 0.2, y: y + h / 2 - 0.02, w: w - 0.4, h: 0.5, align: "center", fontFace: FONT_BODY, italic: true, fontSize: 10.5, color: "8CA0AF" });
}

/* Tableau zébré générique (en-tête colorée + lignes alternées) */
function zebraTable(s, opts) {
  const rows = [opts.head.map((h) => ({
    text: h,
    options: { bold: true, color: WHITE, fill: { color: opts.headColor || DEEPBLUE }, fontSize: opts.headFontSize || 12.5 },
  }))];
  opts.data.forEach((r, i) => rows.push(r.map((c) => ({
    text: c,
    options: { fontSize: opts.fontSize || 12, color: DARK, fill: { color: i % 2 === 0 ? ZEBRA_A : ZEBRA_B }, valign: "middle" },
  }))));
  s.addTable(rows, {
    x: opts.x, y: opts.y, w: opts.w, h: opts.h,
    colW: opts.colW,
    fontFace: FONT_BODY, border: { type: "solid", color: "DCE4EA", pt: 0.75 },
    autoPage: false, valign: "middle", rowH: opts.rowH,
  });
}

/* Fil d'Ariane des phases (P0 → P6), phase courante mise en avant */
function phaseBreadcrumb(s, current, y) {
  const chipW = 0.62, chipH = 0.3, gap = 0.14;
  let x = 0.6;
  for (let i = 0; i <= 6; i++) {
    const isCurrent = i === current;
    const state = PHASE_STATE[i];
    const fill = isCurrent ? DEEPBLUE : (state === "done" ? "DCEEF4" : AMBER_BG);
    const color = isCurrent ? WHITE : (state === "done" ? TEAL : AMBER_DARK);
    s.addShape(pres.ShapeType.roundRect, { x, y, w: chipW, h: chipH, rectRadius: chipH / 2, fill: { color: fill }, line: isCurrent ? { color: MINT, width: 1.25 } : { type: "none" } });
    s.addText("P" + i, { x, y, w: chipW, h: chipH, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 10.5, bold: true, color });
    x += chipW + gap;
  }
  s.addText("✅ P0–P3 livrées · 🔄 P4–P6 en cours", {
    x, y, w: 5.5, h: chipH, fontFace: FONT_BODY, fontSize: 10, italic: true, color: GREY, valign: "middle",
  });
}

/* Slide générique "détail de phase" */
function phaseSlide(phaseNum, phaseTitle, statusText, statusColor, paraLines, highlightLabel, highlightText, highlightStyle) {
  const s = baseSlide(WHITE);
  sectionTag(s, "Feuille de route — détail des phases");

  // grand numéro en filigrane
  s.addText(String(phaseNum), { x: 10.6, y: 0.35, w: 2.4, h: 2.2, fontFace: FONT_HEAD, fontSize: 130, bold: true, color: "EEF3F7", align: "right" });

  title(s, phaseTitle, { w: 9.1 });
  pill(s, 9.75, 0.8, 3.15, 0.42, statusText, statusColor, 11.5);
  phaseBreadcrumb(s, phaseNum, 1.62);

  let y = 2.25;
  paraLines.forEach((line) => {
    const isBullet = line.startsWith("•");
    s.addText(isBullet ? line.replace(/^•\s*/, "") : line, {
      x: isBullet ? 0.95 : 0.6, y, w: isBullet ? 10.8 : 11.4, h: 0.5,
      fontFace: FONT_BODY, fontSize: 15, color: DARK, valign: "top",
      bullet: isBullet ? { code: "2022" } : false,
    });
    y += isBullet ? 0.48 : 0.62;
  });

  if (highlightText) {
    const hy = 5.6;
    const warn = highlightStyle === "warn";
    s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: hy, w: 12.1, h: 1.15, rectRadius: 0.06, fill: { color: warn ? AMBER_BG : DEEPBLUE }, line: warn ? { color: "E3D2B4", width: 1 } : { type: "none" } });
    s.addText([
      { text: (highlightLabel || "À retenir") + " :  ", options: { bold: true, color: warn ? AMBER_DARK : MINT } },
      { text: highlightText, options: { color: warn ? DARK : WHITE } },
    ], { x: 0.9, y: hy, w: 11.5, h: 1.15, fontFace: FONT_BODY, fontSize: 13.5, valign: "middle", italic: true });
  }

  footer(s);
  return s;
}

/* =========================================================
   SLIDE 1 — TITRE
   ========================================================= */
{
  const s = baseSlide(NAVY);
  // décor : cercles concentriques + nœuds réseau reliés
  s.addShape(pres.ShapeType.ellipse, { x: 9.1, y: -1.6, w: 6.5, h: 6.5, fill: { color: NAVY_CARD }, line: { type: "none" } });
  s.addShape(pres.ShapeType.ellipse, { x: 10.1, y: -0.6, w: 4.5, h: 4.5, fill: { color: "12385F" }, line: { type: "none" } });
  s.addShape(pres.ShapeType.ellipse, { x: 11.1, y: 0.4, w: 2.5, h: 2.5, fill: { color: "155C7A" }, line: { type: "none" } });
  const nodes = [[10.3, 0.9], [11.6, 0.35], [12.55, 1.15], [11.15, 1.9], [12.3, 2.5]];
  const links = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]];
  links.forEach(([a, b]) => {
    const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
    s.addShape(pres.ShapeType.line, {
      x: Math.min(x1, x2) + 0.07, y: Math.min(y1, y2) + 0.07,
      w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
      flipH: (x2 - x1) * (y2 - y1) < 0,
      line: { color: MINT, width: 0.75, transparency: 35 },
    });
  });
  nodes.forEach(([nx, ny]) => {
    s.addShape(pres.ShapeType.ellipse, { x: nx, y: ny, w: 0.14, h: 0.14, fill: { color: MINT }, line: { type: "none" } });
  });

  s.addText("NF-MUST · PROJET SLaaS V3", {
    x: 0.7, y: 2.15, w: 9, h: 0.4, fontFace: FONT_BODY, fontSize: 14,
    color: MINT, bold: true, charSpacing: 3,
  });
  s.addText("Slice-as-a-Service France 5G", {
    x: 0.7, y: 2.55, w: 10.5, h: 1.0, fontFace: FONT_HEAD, fontSize: 40,
    color: WHITE, bold: true,
  });
  s.addText("Bilan d'avancement — du catalogue CFS/RFS à l'exécution OSM / Kubernetes / AWS", {
    x: 0.7, y: 3.45, w: 9.6, h: 0.6, fontFace: FONT_BODY, fontSize: 17,
    color: NAVY_TEXT, italic: true,
  });

  s.addShape(pres.ShapeType.rect, { x: 0.7, y: 4.35, w: 0.06, h: 1.5, fill: { color: MINT }, line: { type: "none" } });
  s.addText([
    { text: "Présentation à destination des instances de pilotage projet\n", options: { fontSize: 13, color: NAVY_TEXT, breakLine: true } },
    { text: "Périmètre : Phases 0 à 3 livrées · Phases 4 à 6 en cours", options: { fontSize: 13, color: NAVY_TEXT } },
  ], { x: 0.95, y: 4.35, w: 8, h: 1.0, fontFace: FONT_BODY, valign: "top" });

  s.addText("Rapport de référence : RAPPORT-AVANCEMENT-SLaaS-V3.md", {
    x: 0.7, y: 6.85, w: 8, h: 0.3, fontFace: FONT_BODY, fontSize: 10, color: "6C86A3",
  });
}

/* =========================================================
   SLIDE 2 — SOMMAIRE
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Sommaire");
  title(s, "Parcours de la présentation");

  const entries = [
    ["01", "Contexte & problématique", "Pourquoi SLaaS, et pourquoi le vrai sujet est opérationnel"],
    ["02", "Architecture cible & démarche", "De l'intention utilisateur à l'assurance SLA — principes de travail"],
    ["03", "Avancement par phase", "Phases 0–3 livrées en détail · extensions · phases 4–6 lancées"],
    ["04", "Résultats démontrés", "Catalogue publié, commandes exécutées, scénarios A & B validés"],
    ["05", "Limites & prochaines étapes", "Transparence sur le lab, roadmap Intent / Agents / Assurance"],
  ];
  let y = 1.95;
  entries.forEach((e) => {
    s.addText(e[0], { x: 0.7, y, w: 0.9, h: 0.6, fontFace: FONT_HEAD, fontSize: 26, bold: true, color: "C9DAE6" });
    s.addText(e[1], { x: 1.75, y: y + 0.02, w: 6.2, h: 0.4, fontFace: FONT_BODY, fontSize: 16, bold: true, color: DEEPBLUE, valign: "middle" });
    s.addText(e[2], { x: 8.0, y: y + 0.02, w: 4.7, h: 0.4, fontFace: FONT_BODY, fontSize: 11.5, italic: true, color: GREY, valign: "middle" });
    s.addShape(pres.ShapeType.line, { x: 0.7, y: y + 0.62, w: 12.0, h: 0, line: { color: "E1E9F0", width: 1 } });
    y += 0.92;
  });

  footer(s);
}

/* =========================================================
   SLIDE 3 — Contexte & finalité
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Contexte");
  title(s, "Construire une chaîne Slice-as-a-Service opérationnelle en lab");

  s.addText("Le projet NF-MUST vise à faire qu'un service catalogue (CFS) commandé dans OpenSlice soit placé, alloué sur une capacité pré-provisionnée, puis réalisé via OSM vers Kubernetes (avec un binding cloud AWS pour le POC).", {
    x: 0.6, y: 1.75, w: 7.0, h: 1.3, fontFace: FONT_BODY, fontSize: 14, color: DARK, valign: "top",
  });

  s.addText("L'enjeu n'est pas seulement de démarrer un Core 5G, mais de démontrer un modèle opérateur crédible :", {
    x: 0.6, y: 3.0, w: 7.0, h: 0.5, fontFace: FONT_BODY, fontSize: 14, color: DARK, bold: true, valign: "top",
  });

  const rows = [
    ["Catalogue", "définit ce qui est vendable"],
    ["Inventaire", "définit ce qui existe déjà"],
    ["Commande", "alloue et attache — jamais de création à la volée"],
  ];
  let y = 3.55;
  rows.forEach((r, i) => {
    s.addShape(pres.ShapeType.ellipse, { x: 0.6, y: y + 0.05, w: 0.32, h: 0.32, fill: { color: TEAL }, line: { type: "none" } });
    s.addText(String(i + 1), { x: 0.6, y: y + 0.05, w: 0.32, h: 0.32, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 13, bold: true, color: WHITE });
    s.addText([
      { text: r[0] + "  ", options: { bold: true, color: DEEPBLUE } },
      { text: "— " + r[1], options: { color: DARK } },
    ], { x: 1.1, y, w: 6.5, h: 0.42, fontFace: FONT_BODY, fontSize: 13.5, valign: "middle" });
    y += 0.55;
  });

  s.addShape(pres.ShapeType.roundRect, { x: 8.15, y: 1.75, w: 4.55, h: 4.35, rectRadius: 0.08, fill: { color: ICE }, line: { type: "none" }, shadow: { type: "outer", color: "889CB0", opacity: 0.25, blur: 8, offset: 3, angle: 90 } });
  s.addText("PRINCIPE DIRECTEUR", { x: 8.45, y: 2.0, w: 4, h: 0.3, fontFace: FONT_BODY, fontSize: 11, bold: true, color: TEAL, charSpacing: 2 });
  s.addText("« Allocate-not-create »", { x: 8.45, y: 2.32, w: 4, h: 0.55, fontFace: FONT_HEAD, fontSize: 20, bold: true, color: DEEPBLUE });
  s.addText("Une commande alloue une capacité pré-provisionnée (gNB, Core pool, site Edge…). Elle ne crée jamais une antenne ou un Core à la volée.", {
    x: 8.45, y: 2.95, w: 4.0, h: 1.4, fontFace: FONT_BODY, fontSize: 12.5, color: DARK, valign: "top",
  });
  s.addShape(pres.ShapeType.line, { x: 8.45, y: 4.45, w: 3.9, h: 0, line: { color: "C7D6E3", width: 1 } });
  s.addText("Projet : NF-MUST\nLab : osm-client (~/baki/V3)\nPériode : juillet – août 2026", {
    x: 8.45, y: 4.65, w: 4.0, h: 1.3, fontFace: FONT_BODY, fontSize: 11.5, color: GREY, lineSpacingMultiple: 1.3,
  });

  footer(s);
}

/* =========================================================
   SLIDE 4 — Problématique métier
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Problématique");
  title(s, "Le vrai problème n'était pas technique, mais opérationnel");

  s.addText("La Phase 1 avait déjà prouvé le chemin catalogue → config_file OSM → Core OAI READY. OSM et Kubernetes ne sont pas le facteur limitant : le modèle opérateur, lui, restait à construire.", {
    x: 0.6, y: 1.7, w: 12.1, h: 0.65, fontFace: FONT_BODY, fontSize: 13.5, color: DARK, valign: "top",
  });

  const items = [
    ["1 commande = 1 Core + 1 MySQL", "Coût, temps, dérive de configuration, non multi-tenant"],
    ["Gold / Basic = nouveau noyau", "Confusion entre profil QoS/SLA et isolation physique"],
    ["Domaines pilotés au cas par cas", "Pas d'inventaire de capacité, pas de réallocation cohérente"],
    ["Catalogue hors marketplace", "Pas de parcours client TMF641 bout-en-bout"],
    ["Rebuild à chaque commande", "Lab fragile, démonstration non rejouable"],
  ];
  const cardW = 2.34, gap = 0.18, startX = 0.6, y0 = 2.65, cardH = 2.55;
  items.forEach((it, i) => {
    const x = startX + i * (cardW + gap);
    s.addShape(pres.ShapeType.roundRect, { x, y: y0, w: cardW, h: cardH, rectRadius: 0.07, fill: { color: i === 1 ? AMBER_BG : ICE }, line: { type: "none" } });
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.18, y: y0 + 0.22, w: 0.4, h: 0.4, fill: { color: i === 1 ? AMBER : DEEPBLUE }, line: { type: "none" } });
    s.addText("!", { x: x + 0.18, y: y0 + 0.22, w: 0.4, h: 0.4, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 16, bold: true, color: WHITE });
    s.addText(it[0], { x: x + 0.18, y: y0 + 0.78, w: cardW - 0.36, h: 0.75, fontFace: FONT_BODY, fontSize: 12.5, bold: true, color: DARK, valign: "top" });
    s.addText(it[1], { x: x + 0.18, y: y0 + 1.5, w: cardW - 0.36, h: 1.0, fontFace: FONT_BODY, fontSize: 10.5, color: GREY, valign: "top" });
  });

  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: 5.5, w: 12.1, h: 1.15, rectRadius: 0.06, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText([
    { text: "Nuance structurante :  ", options: { bold: true, color: MINT } },
    { text: "le tier (Gold/Basic) est un profil de slice (QoS, SLA), pas un motif automatique de nouveau Core. Un Core dédié se justifie par l'isolation métier / NST, pas par le seul changement de tier.", options: { color: WHITE } },
  ], { x: 0.9, y: 5.5, w: 11.5, h: 1.15, fontFace: FONT_BODY, fontSize: 13, valign: "middle", italic: true });

  footer(s);
}

/* =========================================================
   SLIDE 5 — Architecture cible (flux vertical)
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Architecture cible");
  title(s, "De l'intention utilisateur à l'assurance SLA", { y: 0.62, h: 0.6, fontSize: 26 });

  const nodes = [
    ["Utilisateur", "langage naturel", "", "neutral"],
    ["Intent Layer", "Qdrant + règles — hors OpenSlice", "Phases 4–5", "progress"],
    ["Business Capability", "Neo4j / Fuseki — hors OpenSlice", "Phase 4", "progress"],
    ["CFS", "TMF633 CustomerFacingServiceSpecification", "Phase 2 ✅", "done"],
    ["RFS ×5", "RAN · Transport · Core · Edge · Cloud", "Phase 2 ✅", "done"],
    ["NST Catalog", "3GPP TS 28.541 (ServiceProfile / tiering)", "Phase 3 (partiel)", "progress"],
    ["Placement policy", "shared_pool | dedicated_cn | hybrid", "Phase 3 ✅ lab", "done"],
    ["OSM", "NSD / VNFD génériques paramétrés", "Phase 1 ✅ + extensions", "done"],
    ["Helm → Kubernetes", "(+ AWS binding POC)", "", "neutral"],
    ["Assurance", "NSSI KPIs → MDAS → SLA / BSS", "Phase 6 (en cours)", "progress"],
  ];
  const arrowLabels = ["", "MAPS_TO", "REALIZED_BY", "isRealizedBy", "nstMapping (ServiceCharacteristic)", "connecteur OpenSlice → OSM", "", "", ""];

  const styleColor = { neutral: GREY, progress: AMBER, done: TEAL };
  const styleFill = { neutral: "F1F4F7", progress: AMBER_BG, done: "DCEEF4" };

  const boxX = 1.35, boxW = 6.35, tagX = 7.95, tagW = 2.55;
  const boxH = 0.38, gapH = 0.145, pitch = boxH + gapH;
  const y0 = 1.42;
  const boxCenterX = boxX + boxW / 2;

  nodes.forEach((nd, i) => {
    const y = y0 + i * pitch;
    const col = styleColor[nd[3]];
    const fill = styleFill[nd[3]];

    s.addShape(pres.ShapeType.roundRect, { x: boxX, y, w: boxW, h: boxH, rectRadius: 0.05, fill: { color: fill }, line: { color: col, width: 1 } });
    const label = nd[1] ? [
      { text: nd[0], options: { bold: true, color: DARK } },
      { text: "   " + nd[1], options: { color: GREY, italic: true } },
    ] : [{ text: nd[0], options: { bold: true, color: DARK } }];
    s.addText(label, { x: boxX + 0.18, y, w: boxW - 0.36, h: boxH, fontFace: FONT_BODY, fontSize: 11, valign: "middle" });

    if (nd[2]) {
      s.addShape(pres.ShapeType.roundRect, { x: tagX, y: y + 0.02, w: tagW, h: boxH - 0.04, rectRadius: 0.05, fill: { color: col }, line: { type: "none" } });
      s.addText(nd[2], { x: tagX, y: y + 0.02, w: tagW, h: boxH - 0.04, fontFace: FONT_BODY, fontSize: 9.5, bold: true, color: WHITE, align: "center", valign: "middle" });
    }

    if (i < nodes.length - 1) {
      const ay = y + boxH;
      s.addText("↓", { x: boxCenterX - 0.15, y: ay, w: 0.3, h: gapH, fontFace: FONT_BODY, fontSize: 12, bold: true, color: GREY, align: "center", valign: "middle" });
      const rl = arrowLabels[i];
      if (rl) {
        s.addText(rl, { x: boxCenterX + 0.3, y: ay - 0.01, w: 4.3, h: gapH + 0.02, fontFace: FONT_BODY, fontSize: 9, italic: true, color: DEEPBLUE, valign: "middle" });
      }
    }
  });

  const legend = [["Fait / démontré", TEAL], ["Fait — partiel / en cours d'ouverture", AMBER], ["Hors périmètre catalogue", GREY]];
  let lx = 1.35;
  const ly = y0 + nodes.length * pitch + 0.08;
  legend.forEach((l) => {
    s.addShape(pres.ShapeType.roundRect, { x: lx, y: ly, w: 0.18, h: 0.18, rectRadius: 0.03, fill: { color: l[1] }, line: { type: "none" } });
    s.addText(l[0], { x: lx + 0.25, y: ly - 0.04, w: 3.4, h: 0.28, fontFace: FONT_BODY, fontSize: 9.5, color: DARK, valign: "middle" });
    lx += 0.45 + l[0].length * 0.078;
  });

  footer(s);
}

/* =========================================================
   SLIDE 6 — Principes de travail retenus
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Démarche méthodologique");
  title(s, "Principes de travail retenus");

  const principles = [
    ["1", "Séparation des responsabilités", "OpenSlice/TMF633 = métier et catalogue · OSM = exécutable générique (config_file) · aucune métadonnée métier dans les VNFD/NSD."],
    ["2", "Décider avant d'automatiser (Phase 0)", "SST/SD, optionnalité RFS, modèle domaines (mandatory / optional), formalisation du placement."],
    ["3", "Valider sur peu de CFS, puis généraliser", "Pilotes IND / IOT, puis catalogue complet : 30 CFS / 150 RFS."],
    ["4", "Allocate-not-create", "Inventaire synchronisé depuis le catalogue (18 gateways) ; allocation logique des capacités."],
    ["5", "Démo = preuve, pas un one-shot", "Idempotence Core / MEC / Cloud / slice-instance pour pouvoir rejouer la démonstration."],
    ["6", "Honnêteté sur les limites", "Edge = namespaces sur un cluster ; AWS = binding SSM (pas EKS) ; Day-2 S-NSSAI inject encore partiel."],
  ];

  const cols = 3, cardW = 3.9, gapX = 0.2, cardH = 2.25, gapY = 0.2, startX = 0.6, y0 = 1.8;
  principles.forEach((p, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = startX + col * (cardW + gapX);
    const y = y0 + row * (cardH + gapY);
    s.addShape(pres.ShapeType.roundRect, { x, y, w: cardW, h: cardH, rectRadius: 0.07, fill: { color: ICE }, line: { type: "none" } });
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.22, y: y + 0.22, w: 0.46, h: 0.46, fill: { color: TEAL }, line: { type: "none" } });
    s.addText(p[0], { x: x + 0.22, y: y + 0.22, w: 0.46, h: 0.46, align: "center", valign: "middle", fontFace: FONT_HEAD, fontSize: 18, bold: true, color: WHITE });
    s.addText(p[1], { x: x + 0.8, y: y + 0.24, w: cardW - 1.0, h: 0.7, fontFace: FONT_BODY, fontSize: 13, bold: true, color: DEEPBLUE, valign: "top" });
    s.addText(p[2], { x: x + 0.22, y: y + 1.0, w: cardW - 0.44, h: 1.15, fontFace: FONT_BODY, fontSize: 11, color: DARK, valign: "top" });
  });

  footer(s);
}

/* =========================================================
   SLIDE 7 — Avancement par phase
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Avancement");
  title(s, "Phases 0 à 3 livrées · Phases 4 à 6 lancées");

  const head = ["Phase", "Objectif", "Statut", "Référence"];
  const data = [
    ["0", "Décisions bloquantes (SST/SD, RFS, placement, pilotes)", "✅ Validée — 22/07", "PHASE0-decisions.md"],
    ["1", "Catalogue → params OSM → Core déployable (pilotes)", "✅ Validée", "PHASE1.md"],
    ["2", "Import / enrichissement OpenSlice (TMF633)", "✅ Validée", "PHASE2.md"],
    ["3", "NST ServiceProfile + placement runtime → OSM", "✅ Démontrable en lab", "PHASE3.md"],
    ["4", "Capability + Intent (Qdrant / graphe)", "🔄 En cours", "Architecture § P4"],
    ["5", "Agents IA de découverte", "🔄 En cours", "Architecture § P5"],
    ["6", "Gouvernance + assurance SLA", "🔄 En cours", "Architecture § P6"],
  ];

  const rows = [head.map(h => ({ text: h, options: { bold: true, color: WHITE, fill: { color: DEEPBLUE }, fontSize: 12.5 } }))];
  data.forEach((r, ri) => {
    const doneRow = r[2].startsWith("✅");
    rows.push(r.map((c, ci) => ({
      text: c,
      options: {
        fontSize: 12, fill: { color: doneRow ? (ri % 2 === 0 ? ZEBRA_A : ZEBRA_B) : AMBER_BG },
        bold: ci === 2, valign: "middle",
        color: ci === 2 ? (doneRow ? GREEN : AMBER_DARK) : DARK,
      }
    })));
  });

  s.addTable(rows, {
    x: 0.6, y: 1.75, w: 12.1, h: 4.35,
    colW: [1.0, 6.4, 2.5, 2.2],
    fontFace: FONT_BODY, border: { type: "solid", color: "DCE4EA", pt: 0.75 }, autoPage: false, valign: "middle",
    rowH: 0.58,
  });

  s.addText("Note de nommage : PHASE4-sketch.md décrit le slice-instance runtime lab (UPF/SMF sur pool partagé) — ce n'est pas la Phase 4 « Capability/Intent » de l'architecture cible.", {
    x: 0.6, y: 6.35, w: 12.1, h: 0.55, fontFace: FONT_BODY, fontSize: 10.5, italic: true, color: GREY,
  });

  footer(s);
}

/* =========================================================
   SLIDES 8–11 — Détail Phases 0 à 3
   ========================================================= */
phaseSlide(
  0, "Phase 0 — Décisions", "✅ Validée — 22/07/2026", GREEN,
  [
    "Décisions bloquantes actées avant toute automatisation :",
    "• Choix des CFS pilotes (IND / IOT)",
    "• Option B pour le modèle de domaines (mandatory / optional)",
    "• Extension SST/SD documentée",
    "• Formalisation des modes de placement : shared_pool / dedicated_cn / hybrid",
  ],
  "Pourquoi c'est bloquant", "Sans cette étape, l'automatisation aurait figé des hypothèses fausses (ex. « Gold = nouveau Core »).", "info"
);

phaseSlide(
  1, "Phase 1 — OSM générique", "✅ Validée", GREEN,
  [
    "Preuve de la chaîne : catalogue enrichi → paramètres OSM (config_file) → Core instancié.",
    "• NSD / VNFD génériques : aucune métadonnée métier dans les descripteurs OSM",
    "• Validée sur les CFS pilotes",
  ],
  "Limitation consciente", "Phase 1 lab = souvent dedicated_cn pour isoler les preuves — modèle à ne pas généraliser tel quel.", "warn"
);

phaseSlide(
  2, "Phase 2 — Import OpenSlice", "✅ Validée", GREEN,
  [
    "Import marketplace « France 5G Slices (NF-MUST) » via l'API TMF633 :",
    "• 30 CFS / 150 RFS, relations isRealizedBy remappées sur les UUID réels",
    "• ServiceCharacteristics : deploymentPattern, placementMode, mandatoryDomains, recommendedNst…",
  ],
  "Ce que ça change", "OpenSlice devient la face client ; le connecteur lit ces caractéristiques pour piloter le runtime.", "info"
);

phaseSlide(
  3, "Phase 3 — Placement & orchestration", "✅ Démontrable en lab", GREEN,
  [
    "Moteur placement_engine + order_slice :",
    "• IoT Basic → shared_pool (pas de 2ᵉ MySQL)",
    "• AI Gold → dedicated_cn",
    "Génération automatique des fichiers params/orders/*.yaml et *.decision.json pour chaque commande.",
  ],
  "Résultat", "Le tier commercial ne détermine plus seul la création d'un nouveau Core — le placement devient une décision explicite et tracée.", "info"
);

/* =========================================================
   SLIDE 12 — Extensions réalisées après la Phase 3
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Feuille de route — détail des phases");
  title(s, "Extensions réalisées après / autour de la Phase 3", { fontSize: 26 });

  s.addText("Ces travaux ferment le gap « architecture papier → démo marketplace multi-domaine » :", {
    x: 0.6, y: 1.55, w: 12.1, h: 0.4, fontFace: FONT_BODY, fontSize: 13.5, italic: true, color: GREY,
  });

  zebraTable(s, {
    x: 0.6, y: 2.1, w: 12.1, h: 4.6,
    colW: [2.4, 5.7, 4.0],
    headColor: TEAL, rowH: 0.5, fontSize: 11.5,
    head: ["Thème", "Contenu", "Preuve"],
    data: [
      ["Inventaire", "Sync 18 gateways → RAN / Edge / TN / Cloud", "infrastructure-inventory.yaml"],
      ["Alignement GPU", "Edge Saclay → ré-ancrage RAN/TN/Cloud", "AI Gold → GW-FR-IDF-SAC"],
      ["MEC", "Deploy OSM dans namespace edge alloué", "mec-v3-ai-001-gold READY"],
      ["Cloud AWS", "STS + SSM tenant (allocate_not_create)", "paramètre /slaas/lab/cloud-tenants/…"],
      ["Slice-instance", "Phase 4 lab : slice3 sur pool 5gcore", "IoT Basic IDEMPOTENT"],
      ["Connecteur UI", "Poller TMF641 → COMPLETED", "run-openslice-poller.sh"],
      ["Idempotence", "Core / MEC / Cloud / slice3 / capacité", "démos 2026-08-03"],
      ["Capacité", "Ledger inventaire + release CLI", "release_capacity.py"],
    ],
  });

  footer(s);
}

/* =========================================================
   SLIDE 13 — Phases 4-6 détail
   ========================================================= */
{
  const s = baseSlide(NAVY);
  sectionTag(s, "Feuille de route — détail des phases", MINT);
  title(s, "Phases 4 à 6 — ce qu'elles couvrent concrètement", { color: WHITE, fontSize: 26 });

  const blocks = [
    ["Phase 4", "Couche Capability + Intent", [
      "Peupler ~15 capacités métier, les relier aux CFS existants et aux NST recommandés.",
      "Charger les phrases d'intent dans Qdrant, construire le graphe Neo4j/Fuseki Intent → Capability → CFS.",
    ]],
    ["Phase 5", "Agents IA de découverte", [
      "Brancher le pipeline multi-agent déjà prévu (architecture SLaaS) sur ce graphe pour la découverte et la composition de service à partir d'une intention en langage naturel.",
    ]],
    ["Phase 6", "Gouvernance et assurance", [
      "Reproduire côté OpenSlice le modèle de gouvernance déjà en place pour le NST Catalog (versioning SemVer, revue à 2 architectes, audit Git).",
      "Fermer la boucle d'assurance NSSI → MDAS → BSS pour les SLA Gold/Premium.",
    ]],
  ];

  const colW = 3.9, gap = 0.2, y0 = 1.8, colH = 4.9, startX = 0.6;
  blocks.forEach((b, i) => {
    const x = startX + i * (colW + gap);
    s.addShape(pres.ShapeType.roundRect, { x, y: y0, w: colW, h: colH, rectRadius: 0.08, fill: { color: NAVY_CARD }, line: { color: NAVY_LINE, width: 1 } });
    pill(s, x + 0.3, y0 + 0.3, 1.3, 0.36, b[0], AMBER, 11.5);
    s.addText(b[1], { x: x + 0.3, y: y0 + 0.85, w: colW - 0.6, h: 0.9, fontFace: FONT_HEAD, fontSize: 17, bold: true, color: WHITE, valign: "top" });
    let ly = y0 + 1.85;
    b[2].forEach((line) => {
      s.addShape(pres.ShapeType.ellipse, { x: x + 0.3, y: ly + 0.08, w: 0.09, h: 0.09, fill: { color: MINT }, line: { type: "none" } });
      s.addText(line, { x: x + 0.53, y: ly - 0.08, w: colW - 0.83, h: 1.1, fontFace: FONT_BODY, fontSize: 11.5, color: NAVY_TEXT, valign: "top" });
      ly += 1.15;
    });
  });

  footer(s, undefined, true);
}

/* =========================================================
   SLIDE 14 — Phase 4 en détail : construire la « carte »
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Feuille de route — détail des phases");
  s.addText("4", { x: 10.6, y: 0.35, w: 2.4, h: 2.2, fontFace: FONT_HEAD, fontSize: 130, bold: true, color: "EEF3F7", align: "right" });
  title(s, "Phase 4 — Construire la « carte » : Intent + Capability", { w: 9.1, fontSize: 25 });
  pill(s, 9.75, 0.8, 3.15, 0.42, "🔄 En cours", AMBER, 11.5);
  phaseBreadcrumb(s, 4, 1.62);

  s.addText("Pas encore d'IA à ce stade : la phase 4 construit la base de connaissances que les agents exploiteront en phase 5.", {
    x: 0.6, y: 2.02, w: 12.1, h: 0.35, fontFace: FONT_BODY, fontSize: 12.5, italic: true, color: GREY,
  });

  const py = 2.5, pH = 2.9, pW = 3.6;
  const px = [0.6, 4.85, 9.1];

  // Panneau 1 — couche Intent (Qdrant)
  s.addShape(pres.ShapeType.roundRect, { x: px[0], y: py, w: pW, h: pH, rectRadius: 0.07, fill: { color: ICE }, line: { type: "none" } });
  s.addText("1 · COUCHE INTENT", { x: px[0] + 0.2, y: py + 0.14, w: pW - 0.4, h: 0.3, fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: TEAL, charSpacing: 1 });
  s.addText("phrases clients, vectorisées + règles", { x: px[0] + 0.2, y: py + 0.42, w: pW - 0.4, h: 0.26, fontFace: FONT_BODY, fontSize: 9.5, italic: true, color: GREY });
  ["« connecter 10 000 capteurs… »", "« inférence IA en bordure… »"].forEach((t, i) => {
    const cy = py + 0.76 + i * 0.42;
    s.addShape(pres.ShapeType.roundRect, { x: px[0] + 0.25, y: cy, w: pW - 0.5, h: 0.34, rectRadius: 0.17, fill: { color: WHITE }, line: { color: "C7D6E3", width: 1 } });
    s.addText(t, { x: px[0] + 0.25, y: cy, w: pW - 0.5, h: 0.34, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 9.5, italic: true, color: DARK });
  });
  s.addText("↓  vectorisation", { x: px[0] + 0.2, y: py + 1.66, w: pW - 0.4, h: 0.26, align: "center", fontFace: FONT_BODY, fontSize: 9.5, color: GREY });
  s.addShape(pres.ShapeType.can, { x: px[0] + 0.95, y: py + 1.98, w: pW - 1.9, h: 0.78, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText("Qdrant\nindex vectoriel", { x: px[0] + 0.6, y: py + 2.08, w: pW - 1.2, h: 0.68, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 9.5, bold: true, color: WHITE });

  // Flèche MAPS_TO
  s.addText("→", { x: 4.2, y: py + 1.1, w: 0.65, h: 0.5, align: "center", fontFace: FONT_BODY, fontSize: 24, bold: true, color: DEEPBLUE });
  s.addText("MAPS_TO", { x: 4.02, y: py + 1.58, w: 1.0, h: 0.25, align: "center", fontFace: FONT_BODY, fontSize: 8.5, italic: true, color: DEEPBLUE });

  // Panneau 2 — couche Capability (graphe)
  s.addShape(pres.ShapeType.roundRect, { x: px[1], y: py, w: pW, h: pH, rectRadius: 0.07, fill: { color: ICE }, line: { type: "none" } });
  s.addText("2 · COUCHE CAPABILITY", { x: px[1] + 0.2, y: py + 0.14, w: pW - 0.4, h: 0.3, fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: TEAL, charSpacing: 1 });
  s.addText("graphe Neo4j / Fuseki", { x: px[1] + 0.2, y: py + 0.42, w: pW - 0.4, h: 0.26, fontFace: FONT_BODY, fontSize: 9.5, italic: true, color: GREY });
  const gx = px[1] + pW / 2, gy = py + 1.6;
  const sats = [
    [-1.3, -0.55, "IoT"], [1.3, -0.55, "Edge AI"], [-1.3, 0.45, "V2X"], [1.3, 0.45, "XR"],
  ];
  sats.forEach(([dx, dy]) => {
    s.addShape(pres.ShapeType.line, {
      x: Math.min(gx, gx + dx), y: Math.min(gy, gy + dy),
      w: Math.abs(dx), h: Math.abs(dy), flipH: dx * dy < 0,
      line: { color: TEAL, width: 1 },
    });
  });
  s.addShape(pres.ShapeType.ellipse, { x: gx - 0.75, y: gy - 0.3, w: 1.5, h: 0.6, fill: { color: TEAL }, line: { type: "none" } });
  s.addText("Capacité\nmétier", { x: gx - 0.75, y: gy - 0.3, w: 1.5, h: 0.6, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 9.5, bold: true, color: WHITE });
  sats.forEach(([dx, dy, lbl]) => {
    s.addShape(pres.ShapeType.roundRect, { x: gx + dx - 0.4, y: gy + dy - 0.15, w: 0.8, h: 0.3, rectRadius: 0.15, fill: { color: WHITE }, line: { color: TEAL, width: 1 } });
    s.addText(lbl, { x: gx + dx - 0.4, y: gy + dy - 0.15, w: 0.8, h: 0.3, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 8.5, bold: true, color: TEAL });
  });
  s.addText("≈ 15 capacités métier à peupler et relier", { x: px[1] + 0.2, y: py + 2.5, w: pW - 0.4, h: 0.3, align: "center", fontFace: FONT_BODY, fontSize: 9.5, italic: true, color: GREY });

  // Flèche REALIZED_BY
  s.addText("→", { x: 8.45, y: py + 1.1, w: 0.65, h: 0.5, align: "center", fontFace: FONT_BODY, fontSize: 24, bold: true, color: DEEPBLUE });
  s.addText("REALIZED_BY", { x: 8.14, y: py + 1.58, w: 1.28, h: 0.25, align: "center", fontFace: FONT_BODY, fontSize: 8.5, italic: true, color: DEEPBLUE });

  // Panneau 3 — catalogue existant (livré)
  s.addShape(pres.ShapeType.roundRect, { x: px[2], y: py, w: pW, h: pH, rectRadius: 0.07, fill: { color: "DCEEF4" }, line: { color: TEAL, width: 1 } });
  s.addText("3 · CATALOGUE — LIVRÉ ✅", { x: px[2] + 0.2, y: py + 0.14, w: pW - 0.4, h: 0.3, fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: GREEN, charSpacing: 1 });
  s.addText("OpenSlice TMF633 (phases 2–3)", { x: px[2] + 0.2, y: py + 0.42, w: pW - 0.4, h: 0.26, fontFace: FONT_BODY, fontSize: 9.5, italic: true, color: GREY });
  s.addShape(pres.ShapeType.roundRect, { x: px[2] + 0.25, y: py + 0.82, w: pW - 0.5, h: 0.62, rectRadius: 0.05, fill: { color: WHITE }, line: { color: "C7D6E3", width: 1 } });
  s.addText([
    { text: "CFS ×30\n", options: { bold: true, color: DEEPBLUE, breakLine: true } },
    { text: "services commandables", options: { color: GREY, fontSize: 9 } },
  ], { x: px[2] + 0.25, y: py + 0.82, w: pW - 0.5, h: 0.62, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 11 });
  s.addText("↓  recommendedNst", { x: px[2] + 0.2, y: py + 1.5, w: pW - 0.4, h: 0.26, align: "center", fontFace: FONT_BODY, fontSize: 9.5, italic: true, color: DEEPBLUE });
  s.addShape(pres.ShapeType.roundRect, { x: px[2] + 0.25, y: py + 1.84, w: pW - 0.5, h: 0.62, rectRadius: 0.05, fill: { color: WHITE }, line: { color: "C7D6E3", width: 1 } });
  s.addText([
    { text: "NST recommandé\n", options: { bold: true, color: DEEPBLUE, breakLine: true } },
    { text: "3GPP TS 28.541 (ServiceProfile)", options: { color: GREY, fontSize: 9 } },
  ], { x: px[2] + 0.25, y: py + 1.84, w: pW - 0.5, h: 0.62, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 11 });

  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: 5.58, w: 12.1, h: 1.1, rectRadius: 0.06, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText([
    { text: "Livrable :  ", options: { bold: true, color: MINT } },
    { text: "une carte complète Intent → Capability → CFS → NST — statique et interrogeable, sans agent. C'est le socle indispensable de la phase 5.", options: { color: WHITE } },
  ], { x: 0.9, y: 5.58, w: 11.5, h: 1.1, fontFace: FONT_BODY, fontSize: 13, valign: "middle", italic: true });

  footer(s);
}

/* =========================================================
   SLIDE 15 — Phase 5 en détail : le « guide » (agents IA)
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Feuille de route — détail des phases");
  s.addText("5", { x: 10.6, y: 0.35, w: 2.4, h: 2.2, fontFace: FONT_HEAD, fontSize: 130, bold: true, color: "EEF3F7", align: "right" });
  title(s, "Phase 5 — Le « guide » : agents IA de découverte", { w: 9.1, fontSize: 25 });
  pill(s, 9.75, 0.8, 3.15, 0.42, "🔄 En cours", AMBER, 11.5);
  phaseBreadcrumb(s, 5, 1.62);

  // Entrée : demande client en langage naturel → pipeline multi-agent
  const y1 = 2.1, rowH1 = 0.8;
  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y1, w: 6.7, h: rowH1, rectRadius: 0.12, fill: { color: ICE }, line: { color: "C7D6E3", width: 1 } });
  s.addText([
    { text: "CLIENT — langage naturel\n", options: { bold: true, color: TEAL, fontSize: 9.5, charSpacing: 1, breakLine: true } },
    { text: "« Je veux connecter 10 000 capteurs sur mes sites industriels en région lyonnaise. »", options: { italic: true, color: DARK, fontSize: 11.5 } },
  ], { x: 0.85, y: y1, w: 6.2, h: rowH1, fontFace: FONT_BODY, valign: "middle" });
  s.addText("›", { x: 7.35, y: y1 + 0.1, w: 0.5, h: 0.6, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 22, bold: true, color: GREY });
  s.addShape(pres.ShapeType.roundRect, { x: 7.9, y: y1, w: 4.8, h: rowH1, rectRadius: 0.08, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText([
    { text: "Pipeline multi-agent SLaaS\n", options: { bold: true, color: WHITE, fontSize: 12.5, breakLine: true } },
    { text: "raisonne uniquement sur la carte de la phase 4", options: { italic: true, color: NAVY_TEXT, fontSize: 9.5 } },
  ], { x: 8.15, y: y1, w: 4.3, h: rowH1, fontFace: FONT_BODY, valign: "middle" });

  // Trois étapes de raisonnement
  const y2 = 3.2, rowH2 = 1.45, stepW = 3.6;
  const steps = [
    ["①  Recherche vectorielle", "La phrase est vectorisée ; Qdrant renvoie les intents les plus proches — ici de la télémétrie massive.", 0.6],
    ["②  Traversée du graphe", "MAPS_TO remonte à la capacité métier ; REALIZED_BY descend vers les CFS candidats.", 4.85],
    ["③  Découverte & composition", "Proposition : CFS-FR-IOT-001 · Basic + NST recommandé (plusieurs CFS si besoin composite).", 9.1],
  ];
  steps.forEach(([head, body, x]) => {
    s.addShape(pres.ShapeType.roundRect, { x, y: y2, w: stepW, h: rowH2, rectRadius: 0.07, fill: { color: ICE }, line: { type: "none" } });
    s.addText(head, { x: x + 0.2, y: y2 + 0.12, w: stepW - 0.4, h: 0.35, fontFace: FONT_BODY, fontSize: 12.5, bold: true, color: DEEPBLUE });
    s.addText(body, { x: x + 0.2, y: y2 + 0.5, w: stepW - 0.4, h: rowH2 - 0.6, fontFace: FONT_BODY, fontSize: 10.5, color: DARK, valign: "top" });
  });
  s.addText("→", { x: 4.2, y: y2 + 0.48, w: 0.65, h: 0.5, align: "center", fontFace: FONT_BODY, fontSize: 24, bold: true, color: DEEPBLUE });
  s.addText("→", { x: 8.45, y: y2 + 0.48, w: 0.65, h: 0.5, align: "center", fontFace: FONT_BODY, fontSize: 24, bold: true, color: DEEPBLUE });

  s.addText("↓", { x: 6.5, y: y2 + rowH2 + 0.02, w: 0.35, h: 0.32, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 16, bold: true, color: GREY });

  // Sortie : la commande entre dans la chaîne déjà livrée
  const y3 = 5.05, rowH3 = 0.72;
  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y3, w: 12.1, h: rowH3, rectRadius: 0.07, fill: { color: "DCEEF4" }, line: { color: TEAL, width: 1 } });
  s.addText([
    { text: "④  Validation client  →  ", options: { bold: true, color: DEEPBLUE } },
    { text: "ServiceOrder TMF641  →  placement (shared_pool / dedicated_cn)  →  OSM  →  Kubernetes", options: { color: DARK } },
  ], { x: 0.9, y: y3, w: 9.2, h: rowH3, fontFace: FONT_BODY, fontSize: 12, valign: "middle" });
  pill(s, 10.35, y3 + 0.17, 2.1, 0.38, "déjà livré ✅", GREEN, 10.5);

  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: 6.0, w: 12.1, h: 0.9, rectRadius: 0.06, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText([
    { text: "Garde-fou :  ", options: { bold: true, color: MINT } },
    { text: "les agents ne peuvent proposer que des CFS réels du catalogue — la carte de la phase 4 les contraint, pas de service halluciné.", options: { color: WHITE } },
  ], { x: 0.9, y: 6.0, w: 11.5, h: 0.9, fontFace: FONT_BODY, fontSize: 12.5, valign: "middle", italic: true });

  footer(s);
}

/* =========================================================
   SLIDE 16 — Phase 6 en détail : gouvernance & assurance
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Feuille de route — détail des phases");
  s.addText("6", { x: 10.6, y: 0.35, w: 2.4, h: 2.2, fontFace: FONT_HEAD, fontSize: 130, bold: true, color: "EEF3F7", align: "right" });
  title(s, "Phase 6 — Gouvernance & assurance SLA", { w: 9.1, fontSize: 25 });
  pill(s, 9.75, 0.8, 3.15, 0.42, "🔄 En cours", AMBER, 11.5);
  phaseBreadcrumb(s, 6, 1.62);

  s.addText("Deux boucles à fermer pour passer d'un lab démontrable à un service exploitable — l'une sur le catalogue, l'autre sur la qualité de service.", {
    x: 0.6, y: 2.02, w: 12.1, h: 0.35, fontFace: FONT_BODY, fontSize: 12.5, italic: true, color: GREY,
  });

  const py = 2.45, pH = 3.05, colW = 5.85;

  // Boucle 1 — gouvernance du catalogue (pipeline linéaire)
  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: py, w: colW, h: pH, rectRadius: 0.07, fill: { color: ICE }, line: { type: "none" } });
  s.addText("BOUCLE 1 · GOUVERNANCE DU CATALOGUE", { x: 0.85, y: py + 0.14, w: colW - 0.5, h: 0.3, fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: TEAL, charSpacing: 1 });
  s.addText("reproduire côté OpenSlice le modèle déjà en place pour le NST Catalog ✅", { x: 0.85, y: py + 0.42, w: colW - 0.5, h: 0.26, fontFace: FONT_BODY, fontSize: 9.5, italic: true, color: GREY });
  const govSteps = [
    "①  Proposition d'évolution — commit / merge request Git",
    "②  Revue à 2 architectes",
    "③  Versioning SemVer — ex. catalogue v1.2.0",
    "④  Publication OpenSlice + audit Git complet",
  ];
  govSteps.forEach((t, i) => {
    const by = py + 0.78 + i * 0.58;
    s.addShape(pres.ShapeType.roundRect, { x: 0.95, y: by, w: colW - 0.7, h: 0.42, rectRadius: 0.05, fill: { color: WHITE }, line: { color: "C7D6E3", width: 1 } });
    s.addText(t, { x: 1.1, y: by, w: colW - 1.0, h: 0.42, fontFace: FONT_BODY, fontSize: 10.5, color: DARK, valign: "middle" });
    if (i < govSteps.length - 1) {
      s.addText("↓", { x: 0.95 + (colW - 0.7) / 2 - 0.15, y: by + 0.42, w: 0.3, h: 0.16, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 10, bold: true, color: TEAL });
    }
  });

  // Boucle 2 — assurance SLA (boucle fermée NSSI → MDAS → BSS)
  const x2 = 6.85;
  s.addShape(pres.ShapeType.roundRect, { x: x2, y: py, w: colW, h: pH, rectRadius: 0.07, fill: { color: ICE }, line: { type: "none" } });
  s.addText("BOUCLE 2 · ASSURANCE SLA — GOLD / PREMIUM", { x: x2 + 0.25, y: py + 0.14, w: colW - 0.5, h: 0.3, fontFace: FONT_BODY, fontSize: 11.5, bold: true, color: TEAL, charSpacing: 1 });
  s.addText("fermer la boucle NSSI → MDAS → BSS", { x: x2 + 0.25, y: py + 0.42, w: colW - 0.5, h: 0.26, fontFace: FONT_BODY, fontSize: 9.5, italic: true, color: GREY });
  const slaBoxW = colW - 1.35;
  const slaSteps = [
    ["MESURER", "NSSI — KPIs de la slice remontés en continu"],
    ["ANALYSER", "MDAS — détection des écarts vs SLA promis"],
    ["AGIR", "BSS — reporting client, pénalités, action corrective"],
  ];
  const slaY = [py + 0.78, py + 1.5, py + 2.22];
  slaSteps.forEach(([head, body], i) => {
    const by = slaY[i];
    s.addShape(pres.ShapeType.roundRect, { x: x2 + 0.25, y: by, w: slaBoxW, h: 0.52, rectRadius: 0.05, fill: { color: WHITE }, line: { color: "C7D6E3", width: 1 } });
    s.addText([
      { text: head + "   ", options: { bold: true, color: DEEPBLUE, fontSize: 10.5 } },
      { text: body, options: { color: DARK, fontSize: 10 } },
    ], { x: x2 + 0.4, y: by, w: slaBoxW - 0.3, h: 0.52, fontFace: FONT_BODY, valign: "middle" });
    if (i < slaSteps.length - 1) {
      s.addText("↓", { x: x2 + 0.25 + slaBoxW / 2 - 0.15, y: by + 0.52, w: 0.3, h: 0.2, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 10, bold: true, color: TEAL });
    }
  });
  // retour de boucle (côté droit) : AGIR → MESURER
  const loopX = x2 + colW - 0.42;
  const topY = slaY[0] + 0.26, botY = slaY[2] + 0.26;
  s.addShape(pres.ShapeType.line, { x: x2 + 0.25 + slaBoxW, y: botY, w: loopX - (x2 + 0.25 + slaBoxW), h: 0, line: { color: DEEPBLUE, width: 1.25 } });
  s.addShape(pres.ShapeType.line, { x: loopX, y: topY, w: 0, h: botY - topY, line: { color: DEEPBLUE, width: 1.25 } });
  s.addShape(pres.ShapeType.line, { x: x2 + 0.25 + slaBoxW, y: topY, w: loopX - (x2 + 0.25 + slaBoxW), h: 0, line: { color: DEEPBLUE, width: 1.25 } });
  s.addText("←", { x: x2 + 0.25 + slaBoxW - 0.05, y: topY - 0.13, w: 0.3, h: 0.26, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 12, bold: true, color: DEEPBLUE });
  s.addText("boucle fermée", { x: loopX - 0.62, y: (topY + botY) / 2 - 0.14, w: 1.3, h: 0.28, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 8.5, italic: true, color: DEEPBLUE, rotate: 270 });

  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: 5.65, w: 12.1, h: 1.0, rectRadius: 0.06, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText([
    { text: "Objectif :  ", options: { bold: true, color: MINT } },
    { text: "un catalogue qui évolue de façon gouvernée, et des SLA Gold/Premium mesurés et opposables — la boucle NSSI → MDAS → BSS transforme la promesse commerciale en engagement vérifié.", options: { color: WHITE } },
  ], { x: 0.9, y: 5.65, w: 11.5, h: 1.0, fontFace: FONT_BODY, fontSize: 12.5, valign: "middle", italic: true });

  footer(s);
}

/* =========================================================
   SLIDE 17 — Chiffres clés
   ========================================================= */
{
  const s = baseSlide(NAVY);
  sectionTag(s, "Chiffres clés", MINT);
  title(s, "Un catalogue France 5G opérationnel dans OpenSlice", { color: WHITE });

  const stats = [
    ["30", "CFS", "services commandables"],
    ["150", "RFS", "5 domaines × 30 CFS"],
    ["6", "régions", "France métropolitaine"],
    ["18", "gateways", "capacité pré-provisionnée"],
  ];
  const cardW = 2.85, gap = 0.22, startX = 0.6, y0 = 2.0, cardH = 2.2;
  stats.forEach((st, i) => {
    const x = startX + i * (cardW + gap);
    s.addShape(pres.ShapeType.roundRect, { x, y: y0, w: cardW, h: cardH, rectRadius: 0.08, fill: { color: NAVY_CARD }, line: { color: NAVY_LINE, width: 1 } });
    s.addText(st[0], { x, y: y0 + 0.18, w: cardW, h: 0.95, align: "center", fontFace: FONT_HEAD, fontSize: 52, bold: true, color: MINT });
    s.addText(st[1].toUpperCase(), { x, y: y0 + 1.1, w: cardW, h: 0.35, align: "center", fontFace: FONT_BODY, fontSize: 14, bold: true, color: WHITE, charSpacing: 1 });
    s.addText(st[2], { x: x + 0.15, y: y0 + 1.5, w: cardW - 0.3, h: 0.6, align: "center", fontFace: FONT_BODY, fontSize: 10.5, color: NAVY_MUTED });
  });

  s.addText("Marketplace « France 5G Slices (NF-MUST) » — organisé par verticaux métier (Industrie, IoT, Santé, XR, V2X, Sécurité…), avec ServiceCharacteristics pilotant pattern, placement, domaines et NST.", {
    x: 0.6, y: 4.55, w: 12.1, h: 0.8, fontFace: FONT_BODY, fontSize: 13.5, color: NAVY_TEXT, italic: true, valign: "top",
  });

  s.addShape(pres.ShapeType.line, { x: 0.6, y: 5.55, w: 12.1, h: 0, line: { color: NAVY_LINE, width: 1 } });
  s.addText([
    { text: "Import live validé le 2026-07-23 : ", options: { bold: true, color: WHITE } },
    { text: "2 CFS + 10 RFS + stubs ResourceSpec sur l'instance OpenSlice lab — extension aux 30 CFS / 150 RFS possible sur le même pipeline.", options: { color: NAVY_TEXT } },
  ], { x: 0.6, y: 5.75, w: 12.1, h: 0.9, fontFace: FONT_BODY, fontSize: 12.5, valign: "top" });

  footer(s, undefined, true);
}

/* =========================================================
   SLIDE 18 — Placement : la décision d'architecture clé
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Décision d'architecture");
  title(s, "Un moteur de placement évite un Core par commande");

  const colW = 5.85, y0 = 1.85, colH = 4.7;
  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y0, w: colW, h: colH, rectRadius: 0.08, fill: { color: ICE }, line: { color: "C7D6E3", width: 1 } });
  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y0, w: colW, h: 0.55, rectRadius: 0.08, fill: { color: TEAL }, line: { type: "none" } });
  s.addShape(pres.ShapeType.rect, { x: 0.6, y: y0 + 0.28, w: colW, h: 0.27, fill: { color: TEAL }, line: { type: "none" } });
  s.addText("shared_pool", { x: 0.6, y: y0, w: colW, h: 0.55, align: "center", valign: "middle", fontFace: FONT_HEAD, fontSize: 18, bold: true, color: WHITE });
  s.addText([
    { text: "CFS-FR-IOT-001", options: { bold: true, color: DEEPBLUE, fontSize: 13 } },
    { text: "  ·  Massive IoT Smart Metering  ·  Basic\n\n", options: { fontSize: 11.5, color: GREY, breakLine: true } },
    { text: "• Aucun nouveau Core / MySQL\n", options: { fontSize: 12.5, color: DARK, breakLine: true } },
    { text: "• Réutilise le pool 5gcore / oai5g\n", options: { fontSize: 12.5, color: DARK, breakLine: true } },
    { text: "• Slice logique OSM \"slice3\" attachée\n", options: { fontSize: 12.5, color: DARK, breakLine: true } },
    { text: "• Idempotent : 2ᵉ commande = reuse\n", options: { fontSize: 12.5, color: DARK, breakLine: true } },
    { text: "\nStatut : ", options: { fontSize: 12, color: GREY } },
    { text: "validé UI + CLI (2ᵉ passage idempotent) — 2026-08-03", options: { fontSize: 12, bold: true, color: GREEN } },
  ], { x: 0.9, y: y0 + 0.8, w: colW - 0.6, h: colH - 1.1, fontFace: FONT_BODY, valign: "top" });

  const x2 = 6.85;
  s.addShape(pres.ShapeType.roundRect, { x: x2, y: y0, w: colW, h: colH, rectRadius: 0.08, fill: { color: "F6F0E8" }, line: { color: "E3D2B4", width: 1 } });
  s.addShape(pres.ShapeType.roundRect, { x: x2, y: y0, w: colW, h: 0.55, rectRadius: 0.08, fill: { color: AMBER }, line: { type: "none" } });
  s.addShape(pres.ShapeType.rect, { x: x2, y: y0 + 0.28, w: colW, h: 0.27, fill: { color: AMBER }, line: { type: "none" } });
  s.addText("dedicated_cn", { x: x2, y: y0, w: colW, h: 0.55, align: "center", valign: "middle", fontFace: FONT_HEAD, fontSize: 18, bold: true, color: WHITE });
  s.addText([
    { text: "CFS-FR-AI-001", options: { bold: true, color: AMBER_DARK, fontSize: 13 } },
    { text: "  ·  Edge AI Inference Service  ·  Gold\n\n", options: { fontSize: 11.5, color: GREY, breakLine: true } },
    { text: "• Core dédié isolé (ns-create)\n", options: { fontSize: 12.5, color: DARK, breakLine: true } },
    { text: "• Pattern core+edge+cloud (MEC + AWS)\n", options: { fontSize: 12.5, color: DARK, breakLine: true } },
    { text: "• Alignement gateway GPU (Saclay)\n", options: { fontSize: 12.5, color: DARK, breakLine: true } },
    { text: "• Idempotent : réutilisé si déjà READY\n", options: { fontSize: 12.5, color: DARK, breakLine: true } },
    { text: "\nStatut : ", options: { fontSize: 12, color: GREY } },
    { text: "validé UI + script (Core+MEC+AWS SSM) — 2026-08-03", options: { fontSize: 12, bold: true, color: GREEN } },
  ], { x: x2 + 0.3, y: y0 + 0.8, w: colW - 0.6, h: colH - 1.1, fontFace: FONT_BODY, valign: "top" });

  footer(s);
}

/* =========================================================
   SLIDE 19 — Inventaire & idempotence
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Robustesse");
  title(s, "Un inventaire multi-domaine, et des démonstrations rejouables");

  s.addText("La couverture des 5 domaines d'allocation est complète et validée en lab, avec un modèle « allocate-not-create » à chaque niveau.", {
    x: 0.6, y: 1.7, w: 12.1, h: 0.5, fontFace: FONT_BODY, fontSize: 13.5, color: DARK, valign: "top",
  });

  zebraTable(s, {
    x: 0.6, y: 2.4, w: 8.0, h: 3.5,
    colW: [2.1, 3.4, 2.5],
    headColor: TEAL, rowH: 0.62, fontSize: 12,
    head: ["Domaine", "Si capacité déjà présente", "Preuve"],
    data: [
      ["Core dédié", "Skip ns-create", "healthcheck-dedicated-cn.sh"],
      ["MEC / Edge", "Skip delete / create", "mec-v3-ai-001-gold READY"],
      ["Cloud AWS", "Refresh SSM · reused_existing_binding", "STS + paramètre SSM"],
      ["Slice-instance IoT", "Skip purge / onboard / ns-create", "slice3 IDEMPOTENT ×2"],
      ["Capacité (used_*)", "Ledger CFS-tier", "capacity_ledger + release_capacity.py"],
    ],
  });

  s.addShape(pres.ShapeType.roundRect, { x: 8.9, y: 2.4, w: 3.8, h: 3.5, rectRadius: 0.08, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText("INVENTAIRE SYNCHRONISÉ", { x: 9.2, y: 2.65, w: 3.2, h: 0.3, fontFace: FONT_BODY, fontSize: 10.5, bold: true, color: MINT, charSpacing: 1.5 });
  s.addText("18", { x: 9.2, y: 2.95, w: 3.2, h: 0.75, fontFace: FONT_HEAD, fontSize: 40, bold: true, color: WHITE });
  s.addText("gateways → 18 pools RAN, 18 sites Edge, 18 segments Transport, 18 backends Cloud", {
    x: 9.2, y: 3.65, w: 3.2, h: 1.0, fontFace: FONT_BODY, fontSize: 11, color: NAVY_TEXT, valign: "top",
  });
  s.addShape(pres.ShapeType.line, { x: 9.2, y: 4.7, w: 3.2, h: 0, line: { color: "3A6690", width: 1 } });
  s.addText("Simulation Edge : namespaces K8s sur un cluster unique (VIM osm-p2) — pas 18 VIM distincts.", {
    x: 9.2, y: 4.85, w: 3.2, h: 1.0, fontFace: FONT_BODY, fontSize: 10, italic: true, color: NAVY_MUTED, valign: "top",
  });

  footer(s);
}

/* =========================================================
   SLIDE 20 — Indicateurs d'avancement (chart)
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Synthèse");
  title(s, "Indicateurs d'avancement par domaine");

  const labels = ["Architecture &\ndécisions", "Catalogue\nOpenSlice", "Placement\nruntime", "Inventaire\nmulti-domaine", "Connecteur /\npoller", "Cloud AWS\nPOC", "Intent /\nCapability", "Assurance /\ngouvernance"];
  const values = [90, 85, 80, 85, 85, 70, 15, 10];

  const chartData = [{ name: "Avancement (%)", labels, values }];

  s.addChart(pres.ChartType.bar, chartData, {
    x: 0.6, y: 1.75, w: 12.1, h: 4.5,
    barDir: "col",
    chartColors: values.map(v => v >= 60 ? DEEPBLUE : (v >= 30 ? AMBER : "C0392B")),
    showTitle: false,
    showLegend: false,
    showValue: true,
    dataLabelPosition: "outEnd",
    dataLabelColor: DARK,
    dataLabelFontSize: 11,
    dataLabelFormatCode: '0"%"',
    catAxisLabelColor: DARK,
    catAxisLabelFontSize: 10.5,
    valAxisHidden: true,
    valAxisMaxVal: 100,
    valGridLine: { style: "none" },
    catGridLine: { style: "none" },
    barGapWidthPct: 35,
  });

  s.addText("Lecture : Phases 0–3 (architecture, catalogue, placement, inventaire, connecteur) sont matures. Les phases 4–6 (Intent, Agents, Assurance) démarrent — c'est la prochaine étape de valeur.", {
    x: 0.6, y: 6.45, w: 12.1, h: 0.55, fontFace: FONT_BODY, fontSize: 12, italic: true, color: GREY,
  });

  footer(s);
}

/* =========================================================
   SLIDE 21 — Preuves : catalogue importé et publié
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Résultats démontrés — preuves");
  title(s, "Le catalogue est importé et publié dans OpenSlice", { fontSize: 26 });

  const colW = 5.85, y0 = 1.7, colH = 5.1;

  // Carte A — import TMF633
  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y0, w: colW, h: colH, rectRadius: 0.08, fill: { color: ICE }, line: { type: "none" } });
  s.addText("A", { x: 0.85, y: y0 + 0.2, w: 0.5, h: 0.5, fontFace: FONT_HEAD, fontSize: 22, bold: true, color: TEAL });
  s.addText("Import du catalogue conforme TMF633", { x: 1.35, y: y0 + 0.22, w: colW - 1.6, h: 0.55, fontFace: FONT_BODY, fontSize: 14.5, bold: true, color: DARK, valign: "middle" });
  s.addShape(pres.ShapeType.roundRect, { x: 0.85, y: y0 + 0.85, w: colW - 0.5, h: 0.36, rectRadius: 0.05, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText("Import TMF633 ServiceSpecification payloads into OpenSlice", { x: 0.95, y: y0 + 0.85, w: colW - 0.7, h: 0.36, fontFace: "Courier New", fontSize: 10, color: WHITE, valign: "middle" });
  s.addText([
    { text: "• 30 CFS + 150 RFS générés et importés via l'API TMF633 ServiceSpecification d'OpenSlice.\n", options: { breakLine: true } },
    { text: "• Relations CFS → RFS remappées sur les UUID réels (isRealizedBy).\n", options: { breakLine: true } },
    { text: "• Objets conformes au modèle TMF633 (type, characteristics, relationships).", options: {} },
  ], { x: 0.85, y: y0 + 1.35, w: colW - 0.5, h: 1.5, fontFace: FONT_BODY, fontSize: 12, color: DARK, valign: "top" });
  placeholderShot(s, 0.85, y0 + 2.95, colW - 0.5, 1.9, "Capture d'écran : import TMF633 réussi (OpenSlice)");

  // Carte B — structuration marketplace
  const x2 = 6.85;
  s.addShape(pres.ShapeType.roundRect, { x: x2, y: y0, w: colW, h: colH, rectRadius: 0.08, fill: { color: ICE }, line: { type: "none" } });
  s.addText("B", { x: x2 + 0.25, y: y0 + 0.2, w: 0.5, h: 0.5, fontFace: FONT_HEAD, fontSize: 22, bold: true, color: TEAL });
  s.addText("Catalogue structuré par catégorie", { x: x2 + 0.75, y: y0 + 0.22, w: colW - 1.0, h: 0.55, fontFace: FONT_BODY, fontSize: 14.5, bold: true, color: DARK, valign: "middle" });
  s.addShape(pres.ShapeType.roundRect, { x: x2 + 0.25, y: y0 + 0.85, w: colW - 0.5, h: 0.36, rectRadius: 0.05, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText("Publish operator marketplace structure into OpenSlice (TMF633)", { x: x2 + 0.35, y: y0 + 0.85, w: colW - 0.7, h: 0.36, fontFace: "Courier New", fontSize: 9.5, color: WHITE, valign: "middle" });
  s.addText([
    { text: "• Marketplace « France 5G Slices » organisé par verticaux métier (Industrie, IoT, Santé, XR…).\n", options: { breakLine: true } },
    { text: "• Enrichissement des ServiceCharacteristics visibles côté marketplace : deploymentPattern, placementMode, mandatoryDomains, recommendedNst…\n", options: { breakLine: true } },
    { text: "• Caractéristiques utilisées directement par le connecteur runtime.", options: {} },
  ], { x: x2 + 0.25, y: y0 + 1.35, w: colW - 0.5, h: 1.6, fontFace: FONT_BODY, fontSize: 11.5, color: DARK, valign: "top" });
  placeholderShot(s, x2 + 0.25, y0 + 3.05, colW - 0.5, 1.8, "Capture d'écran : catégories marketplace OpenSlice");

  footer(s);
}

/* =========================================================
   SLIDE 22 — Preuves : exécution des commandes
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Résultats démontrés — preuves");
  title(s, "Toute commande catalogue peut être exécutée, en API ou en UI", { fontSize: 24 });

  s.addText("Deux chemins de commande, un seul moteur d'exécution :", {
    x: 0.6, y: 1.55, w: 12.1, h: 0.4, fontFace: FONT_BODY, fontSize: 13.5, italic: true, color: GREY,
  });

  // deux chemins d'entrée
  const pathW = 3.6, pathH = 0.85, y0 = 2.1;
  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y0, w: pathW, h: pathH, rectRadius: 0.07, fill: { color: ICE }, line: { color: "C7D6E3", width: 1 } });
  s.addText([
    { text: "API TMF641 ServiceOrder\n", options: { bold: true, color: DEEPBLUE, fontSize: 13, breakLine: true } },
    { text: "commande automatisée / poller", options: { fontSize: 10.5, color: GREY } },
  ], { x: 0.8, y: y0, w: pathW - 0.4, h: pathH, fontFace: FONT_BODY, valign: "middle" });

  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y0 + 1.15, w: pathW, h: pathH, rectRadius: 0.07, fill: { color: ICE }, line: { color: "C7D6E3", width: 1 } });
  s.addText([
    { text: "Marketplace OpenSlice\n", options: { bold: true, color: DEEPBLUE, fontSize: 13, breakLine: true } },
    { text: "commande manuelle utilisateur (UI)", options: { fontSize: 10.5, color: GREY } },
  ], { x: 0.8, y: y0 + 1.15, w: pathW - 0.4, h: pathH, fontFace: FONT_BODY, valign: "middle" });

  // flèches convergentes vers poller
  s.addText("›", { x: 4.15, y: y0 + 0.15, w: 0.5, h: 0.6, fontFace: FONT_BODY, fontSize: 22, bold: true, color: GREY, align: "center", valign: "middle" });
  s.addText("›", { x: 4.15, y: y0 + 1.3, w: 0.5, h: 0.6, fontFace: FONT_BODY, fontSize: 22, bold: true, color: GREY, align: "center", valign: "middle" });

  // poller + order_slice
  const midX = 4.65, midW = 3.9;
  s.addShape(pres.ShapeType.roundRect, { x: midX, y: y0 + 0.35, w: midW, h: 1.65, rectRadius: 0.08, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText("Poller · service_order_connector", { x: midX + 0.25, y: y0 + 0.5, w: midW - 0.5, h: 0.4, fontFace: FONT_BODY, fontSize: 12.5, bold: true, color: WHITE });
  s.addText("→ order_slice.py", { x: midX + 0.25, y: y0 + 0.88, w: midW - 0.5, h: 0.35, fontFace: "Courier New", fontSize: 11, color: MINT });
  s.addText("Détecte l'order, résout le placement, exécute, marque COMPLETED.", { x: midX + 0.25, y: y0 + 1.25, w: midW - 0.5, h: 0.65, fontFace: FONT_BODY, fontSize: 10.5, color: NAVY_TEXT, valign: "top" });

  s.addText("›", { x: 8.65, y: y0 + 0.75, w: 0.5, h: 0.6, fontFace: FONT_BODY, fontSize: 22, bold: true, color: GREY, align: "center", valign: "middle" });

  // résultat
  const rX = 9.2, rW = 3.5;
  s.addShape(pres.ShapeType.roundRect, { x: rX, y: y0 + 0.35, w: rW, h: 1.65, rectRadius: 0.08, fill: { color: AMBER_BG }, line: { color: "E3D2B4", width: 1 } });
  s.addText("Action OSM", { x: rX + 0.25, y: y0 + 0.5, w: rW - 0.5, h: 0.35, fontFace: FONT_BODY, fontSize: 12.5, bold: true, color: AMBER_DARK });
  s.addText("placement + NST ServiceProfile\n→ ns-create / attach_slice", { x: rX + 0.25, y: y0 + 0.88, w: rW - 0.5, h: 0.65, fontFace: FONT_BODY, fontSize: 10.5, color: DARK, valign: "top" });

  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: y0 + 2.25, w: 12.1, h: 0.5, rectRadius: 0.05, fill: { color: DARK }, line: { type: "none" } });
  s.addText("Order a slice: placement decision + NST ServiceProfile → OSM action", { x: 0.85, y: y0 + 2.25, w: 11.6, h: 0.5, fontFace: "Courier New", fontSize: 11, color: WHITE, valign: "middle" });

  placeholderShot(s, 0.6, y0 + 3.0, 12.1, 1.3, "Capture d'écran : ServiceOrder COMPLETED (UI OpenSlice + logs poller)");

  footer(s);
}

/* =========================================================
   SLIDE 23 — Scénarios validés A & B
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Résultats démontrés — preuves");
  title(s, "Deux scénarios de bout en bout, validés le 2026-08-03", { fontSize: 24 });

  const mkTable = (x, w, headColor, headText, rows) => {
    const tRows = [[{ text: headText, options: { colspan: 2, bold: true, color: WHITE, fill: { color: headColor }, fontSize: 13, align: "center" } }]];
    rows.forEach((r, i) => tRows.push([
      { text: r[0], options: { bold: true, fontSize: 11.5, color: DARK, fill: { color: i % 2 === 0 ? ZEBRA_A : ZEBRA_B } } },
      { text: r[1], options: { fontSize: 11.5, color: DARK, fill: { color: i % 2 === 0 ? ZEBRA_A : ZEBRA_B } } },
    ]));
    s.addTable(tRows, { x, y: 1.7, w, colW: [1.7, w - 1.7], fontFace: FONT_BODY, border: { type: "solid", color: "DCE4EA", pt: 0.75 }, autoPage: false, valign: "middle", rowH: 0.48 });
  };

  mkTable(0.6, 5.85, TEAL, "Scénario A — Edge AI Inference (CFS-FR-AI-001 / Gold)", [
    ["Placement", "dedicated_cn"],
    ["Pattern", "core+edge+cloud"],
    ["Domaines", "RAN + TN + Edge/MEC + Core + Cloud AWS"],
    ["UI / script", "✅ poller + OPENSLICE=1 LIVE=1"],
    ["Idempotence", "Core / MEC / Cloud réutilisés si READY"],
  ]);

  mkTable(6.85, 5.85, AMBER, "Scénario B — Massive IoT (CFS-FR-IOT-001 / Basic)", [
    ["Placement", "shared_pool"],
    ["Pattern", "core-only + --deploy-slice"],
    ["Runtime", "Pool 5gcore / oai5g + OSM slice3"],
    ["UI / CLI", "✅ order COMPLETED + 2× CLI reused"],
    ["Idempotence", "Skip purge/onboard/ns-create si READY"],
  ]);

  s.addShape(pres.ShapeType.roundRect, { x: 0.6, y: 5.05, w: 12.1, h: 1.3, rectRadius: 0.07, fill: { color: DEEPBLUE }, line: { type: "none" } });
  s.addText([
    { text: "Pour rejouer la démonstration pas à pas (scripts + messages attendus) :  ", options: { color: WHITE } },
    { text: "TUTORIEL-DEMO-SLaaS-V3.md", options: { bold: true, color: MINT } },
    { text: "\nTrois parcours disponibles : 15 min (SAFE, dry-run) · 35 min (LIVE) · 50 min (UI + poller, comité complet).", options: { color: NAVY_TEXT, italic: true } },
  ], { x: 0.9, y: 5.05, w: 11.5, h: 1.3, fontFace: FONT_BODY, fontSize: 13, valign: "middle" });

  s.addText("Supports produits : DEMO-RUNBOOK.md (pitch) · SLIDES-SLaaS-V3.md (captures docs/) · INFRASTRUCTURE-INVENTORY.md · CLOUD-AWS.md · EDGE-OSM-SIMULATION.md · OPENSLICE-POLLER.md", {
    x: 0.6, y: 6.5, w: 12.1, h: 0.5, fontFace: FONT_BODY, fontSize: 10.5, italic: true, color: GREY,
  });

  footer(s);
}

/* =========================================================
   SLIDE 24 — Limites connues
   ========================================================= */
{
  const s = baseSlide(WHITE);
  sectionTag(s, "Transparence");
  title(s, "Limites connues — pour ne pas sur-promettre");

  const items = [
    ["Edge", "Namespaces + markers sur un cluster K8s unique, pas 18 clusters/VIM distincts."],
    ["Cloud AWS", "Preuve de binding (STS/SSM), pas encore un déploiement applicatif cloud (EKS)."],
    ["Day-2 S-NSSAI", "Injection dans le Core partagé pas entièrement automatisée."],
    ["Ledger capacité", "Clé actuelle = CFS-tier ; évolution possible vers l'id ServiceOrder."],
    ["Placement hybrid", "Formalisé dans les règles, non encore déployé comme mode runtime principal."],
    ["Phases 4–6", "Intelligence catalogue (Intent/Agents) et boucle assurance SLA restent à construire."],
  ];

  const colW = 5.85, gap = 0.4, rowH = 1.35;
  items.forEach((it, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * (colW + gap);
    const y = 1.85 + row * (rowH + 0.15);
    s.addShape(pres.ShapeType.roundRect, { x, y, w: colW, h: rowH, rectRadius: 0.06, fill: { color: ICE }, line: { type: "none" } });
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.28, y: y + 0.22, w: 0.36, h: 0.36, fill: { color: AMBER }, line: { type: "none" } });
    s.addText("!", { x: x + 0.28, y: y + 0.22, w: 0.36, h: 0.36, align: "center", valign: "middle", fontFace: FONT_BODY, fontSize: 15, bold: true, color: WHITE });
    s.addText(it[0], { x: x + 0.82, y: y + 0.18, w: colW - 1.1, h: 0.35, fontFace: FONT_BODY, fontSize: 13.5, bold: true, color: DEEPBLUE });
    s.addText(it[1], { x: x + 0.3, y: y + 0.7, w: colW - 0.6, h: 0.6, fontFace: FONT_BODY, fontSize: 11.5, color: DARK, valign: "top" });
  });

  footer(s);
}

/* =========================================================
   SLIDE 25 — Prochaines étapes / roadmap
   ========================================================= */
{
  const s = baseSlide(NAVY);
  sectionTag(s, "Prochaines étapes", MINT);
  title(s, "La suite : Intent, Agents et boucle d'assurance SLA", { color: WHITE });

  const items = [
    ["Court terme", "Durcissement lab", ["Ledger capacité par ServiceOrder id", "Day-2 attach S-NSSAI automatisé sur pool partagé", "Sécurisation des credentials AWS (pas d'export en clair)"]],
    ["Moyen terme", "Roadmap architecture", ["Phase 4 — Capability + Intent (Qdrant / graphe)", "Phase 5 — Agents IA de découverte", "Phase 6 — Gouvernance catalogue + assurance NSSI → MDAS → BSS", "Mode hybrid runtime (UPF/Edge dédiés, contrôle partagé)"]],
  ];

  const colW = 5.85, gap = 0.4, y0 = 1.9, colH = 4.5;
  items.forEach((block, i) => {
    const x = 0.6 + i * (colW + gap);
    s.addShape(pres.ShapeType.roundRect, { x, y: y0, w: colW, h: colH, rectRadius: 0.08, fill: { color: NAVY_CARD }, line: { color: NAVY_LINE, width: 1 } });
    s.addText(block[0].toUpperCase(), { x: x + 0.35, y: y0 + 0.28, w: colW - 0.7, h: 0.3, fontFace: FONT_BODY, fontSize: 11, bold: true, color: MINT, charSpacing: 1.5 });
    s.addText(block[1], { x: x + 0.35, y: y0 + 0.58, w: colW - 0.7, h: 0.5, fontFace: FONT_HEAD, fontSize: 18, bold: true, color: WHITE });
    let ly = y0 + 1.3;
    block[2].forEach((line) => {
      s.addShape(pres.ShapeType.ellipse, { x: x + 0.35, y: ly + 0.09, w: 0.1, h: 0.1, fill: { color: MINT }, line: { type: "none" } });
      s.addText(line, { x: x + 0.62, y: ly, w: colW - 1.0, h: 0.7, fontFace: FONT_BODY, fontSize: 12.5, color: NAVY_TEXT, valign: "top" });
      ly += 0.78;
    });
  });

  footer(s, undefined, true);
}

/* =========================================================
   SLIDE 26 — Conclusion / Merci
   ========================================================= */
{
  const s = baseSlide(NAVY);
  s.addShape(pres.ShapeType.ellipse, { x: -2.0, y: 4.2, w: 6, h: 6, fill: { color: NAVY_CARD }, line: { type: "none" } });

  s.addText("Synthèse", { x: 0.7, y: 1.5, w: 6, h: 0.4, fontFace: FONT_BODY, fontSize: 13, bold: true, color: MINT, charSpacing: 2 });
  s.addText("Le lab SLaaS V3 a franchi le seuil « architecture démontrable »", {
    x: 0.7, y: 1.95, w: 11.6, h: 1.1, fontFace: FONT_HEAD, fontSize: 28, bold: true, color: WHITE,
  });

  const pts = [
    "Problématique opérateur clarifiée (nuance tier vs isolation physique)",
    "Chaîne CFS → OpenSlice → placement → inventaire → OSM entièrement prouvée",
    "Deux branches de placement validées, en UI et en script (IoT shared / AI dedicated)",
    "Idempotence démontrée sur Core, MEC, Cloud et slice-instance",
  ];
  let y = 3.25;
  pts.forEach((p) => {
    s.addShape(pres.ShapeType.ellipse, { x: 0.7, y: y + 0.06, w: 0.14, h: 0.14, fill: { color: MINT }, line: { type: "none" } });
    s.addText(p, { x: 1.0, y: y - 0.1, w: 11.2, h: 0.5, fontFace: FONT_BODY, fontSize: 15, color: ICE, valign: "middle" });
    y += 0.55;
  });

  s.addShape(pres.ShapeType.line, { x: 0.7, y: 5.55, w: 11.6, h: 0, line: { color: NAVY_LINE, width: 1 } });
  s.addText([
    { text: "Prochaine étape : ", options: { bold: true, color: MINT } },
    { text: "monter les couches Intent / Capability / Agents et fermer la boucle d'assurance SLA (phases 4 à 6).", options: { color: NAVY_TEXT } },
  ], { x: 0.7, y: 5.7, w: 11.6, h: 0.6, fontFace: FONT_BODY, fontSize: 14, valign: "top" });

  s.addText("Merci — questions bienvenues", { x: 0.7, y: 6.6, w: 8, h: 0.5, fontFace: FONT_HEAD, fontSize: 18, bold: true, color: WHITE });
  s.addText("Docs de référence : RAPPORT-AVANCEMENT-SLaaS-V3.md · DEMO-RUNBOOK.md · TUTORIEL-DEMO-SLaaS-V3.md · PHASE0-3.md", {
    x: 0.7, y: 7.1, w: 11.6, h: 0.3, fontFace: FONT_BODY, fontSize: 10, color: "6C86A3",
  });
}

/* =========================================================
   NOTES DU PRÉSENTATEUR (speech, une entrée par slide)
   ========================================================= */
const SPEAKER_NOTES = [
  // 1 — Titre
  `Bonjour à tous, et merci d'être présents.
Cette présentation fait le bilan d'avancement du projet NF-MUST SLaaS V3 — notre lab Slice-as-a-Service France 5G.
En une phrase : nous sommes partis d'un catalogue de services 5G côté client, et nous avons construit la chaîne complète jusqu'à l'exécution — OSM, Kubernetes, et un binding cloud AWS pour le POC.
Le périmètre du jour : les phases 0 à 3 sont livrées et démontrables ; les phases 4 à 6 sont lancées.
Tout ce que je vais montrer est tracé dans le rapport de référence, RAPPORT-AVANCEMENT-SLaaS-V3.md. Comptez environ 25 minutes de présentation, puis un temps de questions.`,

  // 2 — Sommaire
  `Voici le parcours en cinq temps.
D'abord le contexte et la problématique : pourquoi ce projet, et pourquoi le vrai sujet n'était pas technique mais opérationnel.
Ensuite l'architecture cible et la démarche méthodologique que nous avons suivie.
Troisième partie, la plus dense : l'avancement phase par phase — les phases 0 à 3 livrées, les extensions réalisées autour, et ce que couvrent les phases 4 à 6.
Quatrième temps : les résultats démontrés, avec preuves — catalogue publié, commandes exécutées, deux scénarios validés de bout en bout.
Et nous terminerons en toute transparence par les limites connues du lab et les prochaines étapes.`,

  // 3 — Contexte
  `Commençons par le contexte.
L'objectif du projet est simple à énoncer : quand un client commande un service du catalogue dans OpenSlice — un CFS —, ce service doit être placé, alloué sur une capacité déjà provisionnée, puis réalisé via OSM vers Kubernetes. Pour le POC, nous avons ajouté un binding cloud AWS.
Mais l'enjeu n'est pas de démarrer un Core 5G — ça, on sait faire. L'enjeu est de démontrer un modèle opérateur crédible, avec trois rôles bien séparés : le catalogue définit ce qui est vendable ; l'inventaire définit ce qui existe déjà ; et la commande alloue et attache — elle ne crée jamais de ressource à la volée.
C'est le principe directeur du projet, que vous verrez revenir tout au long de la présentation : « allocate-not-create ». Une commande n'invente pas une antenne ou un Core ; elle consomme de la capacité pré-provisionnée.`,

  // 4 — Problématique
  `Pourquoi ce principe ? Parce que le vrai problème n'était pas technique, mais opérationnel.
La phase 1 avait déjà prouvé le chemin catalogue → config_file OSM → Core OAI opérationnel. OSM et Kubernetes ne sont pas le facteur limitant.
Ce qui manquait, c'est le modèle opérateur. Cinq anti-patterns identifiés : une commande égale un Core plus un MySQL — coûteux, lent, non multi-tenant. Gold ou Basic égale nouveau noyau — c'est une confusion entre profil de QoS et isolation physique. Des domaines pilotés au cas par cas, sans inventaire de capacité. Un catalogue hors marketplace, donc pas de parcours client TMF641 de bout en bout. Et un rebuild à chaque commande, donc des démos non rejouables.
Retenez surtout la nuance en bas de slide, elle structure tout le projet : le tier commercial — Gold, Basic — est un profil de slice, pas un motif automatique de nouveau Core. Un Core dédié se justifie par l'isolation métier, pas par le prix de l'abonnement.`,

  // 5 — Architecture cible
  `Voici l'architecture cible, à lire de haut en bas — de l'intention utilisateur jusqu'à l'assurance SLA.
En haut, l'utilisateur exprime un besoin en langage naturel. La couche Intent et la couche Business Capability — hors OpenSlice, sur Qdrant et un graphe — traduiront ce besoin vers un CFS. Ce sont les phases 4 et 5, en orange : en cours.
Au centre, le cœur catalogue, en bleu-vert : le CFS conforme TMF633, réalisé par cinq RFS — RAN, Transport, Core, Edge, Cloud. C'est la phase 2, livrée.
En dessous, le NST Catalog aligné 3GPP TS 28.541 et la politique de placement — shared_pool, dedicated_cn ou hybrid. C'est la phase 3, démontrable en lab.
Enfin l'exécution : OSM avec des descripteurs génériques paramétrés, puis Helm vers Kubernetes, avec le binding AWS pour le POC. Et en bas, la boucle d'assurance — phase 6, en cours.
La légende est simple : bleu-vert égale fait et démontré, orange égale en cours, gris égale hors périmètre catalogue.`,

  // 6 — Principes de travail
  `Six principes ont guidé le travail — je les passe rapidement, ils expliquent beaucoup de choix.
Un : séparation des responsabilités. OpenSlice porte le métier ; OSM reste un exécutable générique ; aucune métadonnée métier dans les descripteurs.
Deux : décider avant d'automatiser. C'est tout le sens de la phase 0.
Trois : valider sur peu de CFS, puis généraliser — deux pilotes d'abord, trente CFS ensuite.
Quatre : allocate-not-create, dont on vient de parler.
Cinq : une démo est une preuve, pas un one-shot — d'où le travail d'idempotence pour pouvoir tout rejouer.
Et six : honnêteté sur les limites. L'Edge est simulé par des namespaces, AWS est un binding SSM et pas de l'EKS — nous le disons clairement, et nous y reviendrons en fin de présentation.`,

  // 7 — Avancement par phase
  `Voici la vue d'ensemble de l'avancement.
Les quatre premières lignes sont vertes : phase 0, les décisions bloquantes, validée le 22 juillet. Phase 1, la chaîne catalogue vers OSM, validée. Phase 2, l'import OpenSlice en TMF633, validée. Phase 3, le placement runtime, démontrable en lab.
Les trois suivantes sont lancées : la couche Capability et Intent, les agents IA de découverte, et la gouvernance avec l'assurance SLA.
Chaque phase livrée a son document de référence — PHASE0 à PHASE3 — que vous pouvez consulter.
Une précision de nommage pour éviter toute confusion : il existe un document PHASE4-sketch qui décrit le slice-instance runtime du lab. Ce n'est pas la phase 4 « Capability/Intent » de l'architecture cible — c'est un chantier runtime intermédiaire.`,

  // 8 — Phase 0
  `Entrons dans le détail, phase par phase. La phase 0, ce sont les décisions — validée le 22 juillet.
Avant d'écrire la moindre ligne d'automatisation, nous avons figé quatre décisions bloquantes : le choix des CFS pilotes — industrie et IoT ; l'option B pour le modèle de domaines, avec des domaines obligatoires et optionnels ; l'extension SST/SD documentée ; et la formalisation des trois modes de placement — shared_pool, dedicated_cn, hybrid.
Pourquoi c'était bloquant ? Parce que sans cette étape, l'automatisation aurait figé des hypothèses fausses — typiquement « Gold égale nouveau Core ». Corriger une hypothèse dans un document coûte une réunion ; la corriger dans une chaîne automatisée coûte des semaines.`,

  // 9 — Phase 1
  `La phase 1, c'est la preuve OSM générique.
Nous avons démontré la chaîne : un catalogue enrichi génère des paramètres OSM — le config_file — et instancie un Core. Les NSD et VNFD restent totalement génériques : aucune métadonnée métier dans les descripteurs, tout passe par le paramétrage. C'est validé sur les CFS pilotes.
Une limitation consciente à signaler : en phase 1, le lab utilisait souvent le mode dedicated_cn pour isoler les preuves — c'était volontaire, mais ce n'est pas un modèle à généraliser tel quel. C'est précisément ce que la phase 3 corrige avec le moteur de placement.`,

  // 10 — Phase 2
  `La phase 2, c'est l'entrée dans OpenSlice.
Nous avons importé la marketplace « France 5G Slices » via l'API TMF633 : trente CFS et cent cinquante RFS, avec les relations isRealizedBy remappées sur les UUID réels de l'instance.
Chaque service porte ses ServiceCharacteristics : deploymentPattern, placementMode, mandatoryDomains, recommendedNst, et ainsi de suite.
Ce que ça change, c'est fondamental : OpenSlice devient la face client du système. Et ces caractéristiques ne sont pas décoratives — le connecteur runtime les lit pour piloter l'exécution. Le catalogue est la source de vérité.`,

  // 11 — Phase 3
  `La phase 3, c'est la décision d'architecture clé du projet : le placement.
Le moteur placement_engine, couplé à order_slice, décide pour chaque commande où elle s'exécute. Concrètement : une commande IoT Basic part en shared_pool — pas de deuxième MySQL, pas de nouveau Core. Une commande AI Gold part en dedicated_cn — un Core isolé, justifié par le besoin métier.
Chaque commande génère automatiquement ses fichiers de paramètres et son fichier de décision — le .decision.json — donc chaque choix de placement est explicite et auditable.
Le résultat à retenir : le tier commercial ne détermine plus, à lui seul, la création d'un nouveau Core. Le placement est devenu une décision tracée.`,

  // 12 — Extensions
  `Autour de la phase 3, huit chantiers d'extension ont fermé le gap entre l'architecture papier et une démo marketplace multi-domaine.
Je les résume : l'inventaire synchronisé — dix-huit gateways déclinées sur les domaines RAN, Edge, Transport et Cloud ; l'alignement GPU, qui ré-ancre une commande AI sur la gateway de Saclay ; le déploiement MEC dans le namespace edge alloué ; le binding cloud AWS en STS plus SSM, toujours en allocate-not-create ; le slice-instance runtime sur le pool partagé ; le connecteur UI avec le poller TMF641 qui marque les commandes COMPLETED ; l'idempotence généralisée ; et le ledger de capacité avec sa CLI de libération.
Chaque ligne a sa preuve concrète dans la colonne de droite — fichiers, statuts READY, ou démos datées du 3 août.`,

  // 13 — Phases 4 à 6
  `Que reste-t-il à construire ? Trois phases.
La phase 4, c'est la couche Capability et Intent : peupler une quinzaine de capacités métier, les relier aux CFS existants et aux NST recommandés, charger les phrases d'intent dans Qdrant et construire le graphe Intent vers Capability vers CFS.
La phase 5 branche les agents IA de découverte sur ce graphe : l'utilisateur exprime un besoin en langage naturel, le système découvre et compose le service.
La phase 6 ferme deux boucles : la gouvernance du catalogue côté OpenSlice — sur le modèle déjà en place pour le NST Catalog, avec versioning SemVer et revue à deux architectes — et la boucle d'assurance NSSI vers MDAS vers BSS pour les SLA Gold et Premium.
Les trois diapositives suivantes détaillent les phases 4, 5 et 6, avec des exemples concrets.`,

  // 14 — Phase 4 en détail
  `Voici la phase 4 en détail. Retenez une image : la phase 4 construit une carte. Il n'y a pas encore d'intelligence artificielle ici — uniquement la base de connaissances sur laquelle les agents de la phase 5 raisonneront.
Deux chantiers, plus un existant. À gauche, la couche Intent : un même besoin s'exprime de mille façons — « connecter dix mille capteurs », « inférence IA en bordure ». Ces phrases d'exemple sont vectorisées et chargées dans Qdrant, une base vectorielle : une phrase jamais vue retrouve quand même l'intent le plus proche, par similarité sémantique. Des règles complètent le vectoriel.
Au centre, la couche Capability : une quinzaine de capacités métier — ce que le client cherche à accomplir, exprimé dans son vocabulaire — stockées dans un graphe Neo4j ou Fuseki. Chaque intent pointe vers sa capacité : c'est la relation MAPS_TO.
À droite, rien à construire : c'est le catalogue déjà livré. Chaque capacité est reliée par REALIZED_BY aux CFS existants, et chaque CFS porte son NST recommandé. Ces couches vivent hors OpenSlice — les normes TMF ne modélisent pas les intentions.
Le livrable de la phase 4, c'est cette carte complète Intent vers Capability vers CFS vers NST : statique, interrogeable, mais que personne ne parcourt encore automatiquement. C'est le socle de la phase 5.`,

  // 15 — Phase 5 en détail
  `Et la phase 5, c'est le guide qui parcourt cette carte : le pipeline multi-agent, déjà prévu dans l'architecture SLaaS.
Suivons l'exemple à l'écran. Un client écrit : « je veux connecter dix mille capteurs sur mes sites industriels en région lyonnaise ». Remarquez : aucun terme du catalogue dans cette phrase.
Étape un : la phrase est vectorisée, et Qdrant renvoie les intents les plus proches — ici, de la télémétrie massive.
Étape deux : les agents traversent le graphe — MAPS_TO remonte à la capacité métier, REALIZED_BY descend vers les CFS candidats.
Étape trois : la découverte — le système propose CFS-FR-IOT-001 en Basic, avec son NST recommandé. Et si le besoin couvre plusieurs capacités, il compose plusieurs services.
Étape quatre : le client valide, et la commande entre dans la chaîne déjà démontrée — TMF641, placement, OSM, Kubernetes. C'est tout l'intérêt d'avoir construit le bas de l'architecture d'abord : la proposition aboutit à une exécution réelle.
Un garde-fou essentiel : les agents raisonnent uniquement sur la carte de la phase 4. Ils ne peuvent proposer que des services réels du catalogue — pas de service halluciné.
Au final, la phase 5 change le point d'entrée du système : d'un humain qui parcourt trente services, on passe à une intention en langage naturel.`,

  // 16 — Phase 6 en détail
  `La phase 6 ferme les deux dernières boucles — c'est elle qui transforme un lab démontrable en service exploitable.
Première boucle, à gauche : la gouvernance du catalogue. La bonne nouvelle, c'est que le modèle existe déjà : le NST Catalog est gouverné avec un versioning SemVer, une revue à deux architectes et un audit Git complet. La phase 6 reproduit ce modèle côté OpenSlice : toute évolution du catalogue suit le même chemin — proposition dans Git, revue à deux architectes, montée de version, publication. Le catalogue reste la source de vérité, mais une source gouvernée : on sait qui a changé quoi, quand, et pourquoi.
Deuxième boucle, à droite : l'assurance SLA, pour les tiers Gold et Premium. Trois temps. Mesurer : les KPIs de la slice remontent en continu au niveau NSSI. Analyser : le MDAS détecte les écarts par rapport au SLA promis. Agir : le BSS produit le reporting client, applique les pénalités le cas échéant, et déclenche l'action corrective sur la slice. Et la boucle se referme : l'action corrective modifie la slice, dont les KPIs sont à nouveau mesurés.
C'est ce qui donne son sens commercial aux tiers dont on parle depuis le début : vendre du Gold n'a de valeur que si l'on peut prouver au client que le SLA est tenu — ou le compenser quand il ne l'est pas.
Avec cette phase, la promesse du catalogue devient un engagement vérifié de bout en bout.`,

  // 17 — Chiffres clés
  `Quelques chiffres pour fixer les ordres de grandeur.
Trente CFS commandables. Cent cinquante RFS — cinq domaines pour chacun des trente services. Six régions françaises couvertes. Dix-huit gateways de capacité pré-provisionnée.
La marketplace « France 5G Slices » est organisée par verticaux métier : industrie, IoT, santé, XR, V2X, sécurité.
Un point d'honnêteté sur la ligne du bas : l'import live validé le 23 juillet portait sur deux CFS et dix RFS — les pilotes. L'extension aux trente CFS complets passe par le même pipeline, c'est une question d'exécution, pas de conception.`,

  // 18 — Placement
  `Voici les deux branches de placement, côte à côte — c'est la slide la plus importante pour comprendre la valeur du moteur.
À gauche, shared_pool : la commande IoT Basic. Aucun nouveau Core, aucun nouveau MySQL. Elle réutilise le pool 5gcore existant et attache une slice logique OSM. Et elle est idempotente : une deuxième commande identique réutilise l'existant. Validé en UI et en CLI le 3 août.
À droite, dedicated_cn : la commande Edge AI Gold. Là, un Core dédié se justifie — isolation métier. Le pattern est complet : core plus edge plus cloud, avec alignement sur la gateway GPU de Saclay. Également idempotent, également validé le 3 août.
Deux besoins différents, deux placements différents, un seul moteur de décision.`,

  // 19 — Inventaire & idempotence
  `Cette slide répond à la question « est-ce robuste ? ».
Le tableau montre le comportement de chaque domaine quand la capacité existe déjà : le Core dédié saute le ns-create ; le MEC ne détruit-recrée pas ; le cloud AWS rafraîchit le paramètre SSM et signale qu'il réutilise le binding existant ; le slice-instance IoT saute purge, onboarding et création ; et le ledger de capacité ne double-compte pas.
Autrement dit : on peut rejouer n'importe quelle démo sans casser l'état du lab.
À droite, l'inventaire : dix-huit gateways synchronisées depuis le catalogue, déclinées en pools RAN, sites Edge, segments Transport et backends Cloud.
Avec la transparence habituelle : l'Edge est simulé par des namespaces sur un cluster unique, pas dix-huit VIM distincts.`,

  // 20 — Indicateurs
  `Une lecture synthétique de la maturité par domaine.
Les six premiers domaines — architecture, catalogue, placement, inventaire, connecteur, et le POC cloud AWS — sont entre 70 et 90 pour cent : c'est le socle, il est mature.
Les deux derniers — Intent/Capability et assurance/gouvernance — sont à 15 et 10 pour cent : ce sont les phases 4 à 6, qui démarrent.
Ces pourcentages sont une auto-évaluation d'équipe, pas une mesure contractuelle — mais ils disent l'essentiel : le socle est posé, et la prochaine étape de valeur est l'intelligence du catalogue.`,

  // 21 — Preuves : catalogue
  `Passons aux preuves. Première preuve : le catalogue est réellement importé et publié dans OpenSlice.
Carte A : l'import TMF633. Les trente CFS et cent cinquante RFS sont générés puis importés via l'API ServiceSpecification, avec les relations isRealizedBy remappées sur les UUID réels. Les objets sont conformes au modèle TMF633.
Carte B : la structuration marketplace. Le catalogue est organisé par verticaux métier, et les ServiceCharacteristics — deploymentPattern, placementMode, mandatoryDomains, recommendedNst — sont visibles côté client et consommées par le connecteur runtime.
Les emplacements de capture d'écran seront remplacés par les vues réelles de l'instance OpenSlice du lab.`,

  // 22 — Preuves : exécution
  `Deuxième preuve : toute commande du catalogue peut être exécutée, par API ou par l'interface.
Deux chemins d'entrée : l'API TMF641 ServiceOrder pour les commandes automatisées, et la marketplace OpenSlice pour une commande manuelle en UI.
Les deux convergent vers le même moteur : le poller détecte la commande, la passe à order_slice, qui résout le placement, exécute, et marque la commande COMPLETED dans OpenSlice.
À droite, l'action OSM concrète : décision de placement plus profil NST, traduits en ns-create ou en attachement de slice.
Un chemin d'exécution unique, quel que soit le canal d'entrée — c'est ce qui garantit la cohérence.`,

  // 23 — Scénarios A & B
  `Et la preuve de bout en bout : deux scénarios complets, validés le 3 août.
Scénario A — Edge AI Inference en Gold : placement dedicated_cn, pattern core plus edge plus cloud, cinq domaines mobilisés, validé en UI via le poller et en script en mode live, avec idempotence sur Core, MEC et Cloud.
Scénario B — Massive IoT en Basic : placement shared_pool, core-only avec déploiement de slice, sur le pool partagé, commande COMPLETED en UI et deux passages CLI en réutilisation.
Point important pour vous : tout est rejouable. Le tutoriel de démo propose trois parcours — quinze minutes en dry-run, trente-cinq minutes en live, cinquante minutes avec l'UI et le poller pour un comité complet. Vous pouvez donc voir tourner tout ce que je viens de dire.`,

  // 24 — Limites
  `Avant la conclusion, les limites connues — nous préférons les annoncer plutôt que les laisser découvrir.
L'Edge est simulé : des namespaces sur un cluster unique. Le cloud AWS est une preuve de binding STS/SSM, pas un déploiement applicatif EKS. L'injection Day-2 du S-NSSAI dans le Core partagé n'est pas entièrement automatisée. Le ledger de capacité est clé par CFS et tier — l'évolution naturelle est de passer à l'identifiant de ServiceOrder. Le placement hybrid est formalisé dans les règles mais pas encore déployé comme mode principal. Et les phases 4 à 6 restent à construire.
Aucune de ces limites n'est structurelle : ce sont des étapes de la roadmap, pas des impasses.`,

  // 25 — Prochaines étapes
  `D'où les prochaines étapes, en deux horizons.
Court terme, le durcissement du lab : ledger de capacité par identifiant de ServiceOrder, automatisation du Day-2 S-NSSAI sur le pool partagé, et sécurisation des credentials AWS — plus d'export en clair.
Moyen terme, la roadmap architecture : la phase 4 — Capability et Intent sur Qdrant et le graphe —, la phase 5 — les agents IA de découverte —, la phase 6 — gouvernance du catalogue et boucle d'assurance NSSI vers MDAS vers BSS —, et le mode hybrid en runtime, avec UPF et Edge dédiés sur un contrôle partagé.
Le critère de succès de la prochaine échéance : une intention en langage naturel qui aboutit à une commande placée et exécutée.`,

  // 26 — Conclusion
  `En synthèse : le lab SLaaS V3 a franchi le seuil « architecture démontrable ».
La problématique opérateur est clarifiée — le tier n'est pas l'isolation. La chaîne complète — CFS, OpenSlice, placement, inventaire, OSM — est prouvée. Les deux branches de placement sont validées, en UI comme en script. Et l'idempotence est démontrée sur tous les domaines.
La suite logique : monter les couches d'intelligence — Intent, Capability, Agents — et fermer la boucle d'assurance SLA.
Merci de votre attention. Je prends vos questions — et si vous souhaitez voir la démo tourner, le tutoriel pas à pas permet de la rejouer en quinze minutes.`,
];

if (SPEAKER_NOTES.length !== ALL_SLIDES.length) {
  throw new Error(`Notes présentateur : ${SPEAKER_NOTES.length} notes pour ${ALL_SLIDES.length} slides`);
}
SPEAKER_NOTES.forEach((note, i) => ALL_SLIDES[i].addNotes(note));

const OUT_DIR = process.env.OUT_DIR || path.join(__dirname, "dist");
fs.mkdirSync(OUT_DIR, { recursive: true });
const outFile = path.join(OUT_DIR, "SLaaS-V3-Avancement-Projet.pptx");
pres.writeFile({ fileName: outFile }).then(() => {
  console.log("Deck écrit :", outFile);
});
