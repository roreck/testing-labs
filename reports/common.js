const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, WidthType, ShadingType, BorderStyle, PageBreak,
  LevelFormat, Footer, PageNumber, ExternalHyperlink,
} = require("docx");

const FONT = "Times New Roman";
const STUDENT = "Брунець Владислав";
const GH_URL = process.env.GH_URL || "";

const p = (text, opts = {}) =>
  new Paragraph({
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    indent: opts.noIndent ? undefined : { firstLine: 709 },
    spacing: { after: opts.after ?? 80, line: 360 },
    keepNext: opts.keepNext,
    children: (Array.isArray(text) ? text : [text]).map((t) =>
      typeof t === "string" ? new TextRun({ text: t, font: FONT, size: 28 }) : t),
  });

const b = (t) => new TextRun({ text: t, font: FONT, size: 28, bold: true });
const i = (t) => new TextRun({ text: t, font: FONT, size: 28, italics: true });
const r = (t) => new TextRun({ text: t, font: FONT, size: 28 });
const mono = (t) => new TextRun({ text: t, font: "Consolas", size: 24 });

const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });

const bullet = (parts) =>
  new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 40, line: 340 },
    alignment: AlignmentType.JUSTIFIED,
    children: (Array.isArray(parts) ? parts : [parts]).map((t) => (typeof t === "string" ? r(t) : t)),
  });

const numbered = (parts, ref = "steps") =>
  new Paragraph({
    numbering: { reference: ref, level: 0 },
    spacing: { after: 40, line: 340 },
    alignment: AlignmentType.JUSTIFIED,
    children: (Array.isArray(parts) ? parts : [parts]).map((t) => (typeof t === "string" ? r(t) : t)),
  });

// Лістинг коду: кожен рядок — окремий абзац на сірому фоні
function code(text, caption) {
  const out = [];
  if (caption)
    out.push(new Paragraph({
      spacing: { before: 120, after: 60 }, keepNext: true,
      children: [new TextRun({ text: caption, font: FONT, size: 24, italics: true })],
    }));
  const lines = text.replace(/\r/g, "").replace(/\n+$/, "").split("\n");
  lines.forEach((ln, idx) =>
    out.push(new Paragraph({
      shading: { type: ShadingType.CLEAR, color: "auto", fill: "F4F4F4" },
      spacing: { after: 0, line: 240 },
      keepLines: true,
      keepNext: idx < lines.length - 1 && lines.length < 25,
      children: [new TextRun({ text: ln.replace(/\t/g, "    ") || " ", font: "Consolas", size: 17 })],
    })));
  out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
  return out;
}

let figN = 0, tabN = 0;
function figure(path, widthPx, caption) {
  const buf = fs.readFileSync(path);
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  let height = Math.round((widthPx * h) / w);
  if (height > 820) { widthPx = Math.round((widthPx * 820) / height); height = 820; }
  figN++;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 },
      children: [new ImageRun({ type: "png", data: buf, transformation: { width: widthPx, height } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
      children: [new TextRun({ text: `Рис. ${figN}. ${caption}`, font: FONT, size: 24, italics: true })] }),
  ];
}

const border = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(header, rows, widths, caption) {
  tabN++;
  const total = widths.reduce((a, c) => a + c, 0);
  const cell = (t, w, head) => new TableCell({
    borders, width: { size: w, type: WidthType.DXA },
    shading: head ? { type: ShadingType.CLEAR, color: "auto", fill: "D9E2F3" } : undefined,
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
    children: [new Paragraph({ children: [new TextRun({ text: String(t), font: FONT, size: 22, bold: !!head })] })],
  });
  return [
    new Paragraph({ alignment: AlignmentType.RIGHT, keepNext: true, spacing: { before: 120, after: 60 },
      children: [new TextRun({ text: `Таблиця ${tabN}. ${caption}`, font: FONT, size: 24, italics: true })] }),
    new Table({
      width: { size: total, type: WidthType.DXA }, columnWidths: widths,
      rows: [
        new TableRow({ tableHeader: true, children: header.map((t, k) => cell(t, widths[k], true)) }),
        ...rows.map((row) => new TableRow({ cantSplit: true, children: row.map((t, k) => cell(t, widths[k])) })),
      ],
    }),
    new Paragraph({ spacing: { after: 120 }, children: [] }),
  ];
}

const center = (t, opts = {}) => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: opts.after ?? 0, before: opts.before ?? 0 },
  children: [new TextRun({ text: t, font: FONT, size: opts.size ?? 28, bold: opts.bold, allCaps: opts.caps })],
});
const right = (t, opts = {}) => new Paragraph({
  alignment: AlignmentType.RIGHT, spacing: { after: 0 },
  children: [new TextRun({ text: t, font: FONT, size: 28, bold: opts.bold })],
});

function titlePage(labNo, topic) {
  return [
    center("МІНІСТЕРСТВО ОСВІТИ І НАУКИ УКРАЇНИ"),
    center("НАЦІОНАЛЬНИЙ УНІВЕРСИТЕТ «ЛЬВІВСЬКА ПОЛІТЕХНІКА»", { bold: true, after: 2400 }),
    center("ЗВІТ", { bold: true, size: 40, after: 120 }),
    center(`про виконання лабораторної роботи №${labNo}`, { after: 120 }),
    center("з курсу «Автоматизовані системи тестування програмного продукту»", { after: 120 }),
    center(`на тему: «${topic}»`, { bold: true, after: 2600 }),
    right("Виконав(ла):", { bold: true }),
    right(`студент(ка) групи ________`),
    right(STUDENT),
    right("Прийняв(ла):", { bold: true }),
    right("______________________", {}),
    center("Львів — 2026", { before: 2600 }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function githubPara(subpath) {
  const url = GH_URL ? GH_URL + (subpath || "") : null;
  if (!url) return p([b("Посилання на GitHub: "), new TextRun({ text: "<вставте посилання на репозиторій>", font: FONT, size: 28, highlight: "yellow" })]);
  return p([b("Посилання на GitHub: "),
    new ExternalHyperlink({ link: url, children: [new TextRun({ text: url, font: FONT, size: 28, style: "Hyperlink" })] })]);
}

function build(children) {
  return new Document({
    creator: STUDENT,
    styles: {
      default: { document: { run: { font: FONT, size: 28 } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: FONT, size: 32, bold: true },
          paragraph: { spacing: { before: 300, after: 160 }, keepNext: true, outlineLevel: 0, alignment: AlignmentType.CENTER } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: FONT, size: 28, bold: true },
          paragraph: { spacing: { before: 220, after: 120 }, keepNext: true, outlineLevel: 1 } },
      ],
    },
    numbering: {
      config: [
        { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 1069, hanging: 360 } } } }] },
        { reference: "steps", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 1069, hanging: 360 } } } }] },
        { reference: "concl", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 1069, hanging: 360 } } } }] },
      ],
    },
    sections: [{
      properties: {
        page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 850 } },
        titlePage: true,
      },
      footers: {
        default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
          children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 24 })] })] }),
        first: new Footer({ children: [] }),
      },
      children,
    }],
  });
}

async function save(doc, path) {
  fs.writeFileSync(path, await Packer.toBuffer(doc));
  console.log("written", path);
}

module.exports = { p, b, i, r, mono, h1, h2, bullet, numbered, code, figure, table, titlePage, githubPara, build, save, FONT };
