/* ═══ MYO — MICROSOFT 365 FILES: your data out to Excel, Word, PowerPoint and Outlook, and results, appointments and contacts back in ═══
   Export · Excel workbook (.xlsx): lab results with every date, vitals, training, sleep, meals, health history, appointments, care team
          · Word document (.docx): an editable health summary to take to a clinician
          · PowerPoint (.pptx): the same summary as six slides
          · Outlook: what's coming up as a calendar file (.ics); the care team as contacts (.vcf, plus Outlook's own .csv)
   Import · Excel (.xlsx) or CSV: lab results and vital signs, one row per result (date, test, value, unit) or one column per measure
          · Word (.docx): results typed or pasted into a document or its tables
          · Outlook calendar (.ics) → appointments in Care; contacts (.vcf or Outlook .csv) → the care team
   Every file is built and read on this device; nothing is uploaded. Office files are zip archives of XML: Myo writes them itself
   (stored entries, no outside library) and reads them with the browser's DecompressionStream. Results go through the same
   matching, unit and plausibility checks as the Health record import. Mind data, genetic data and brain recordings are never
   exported. Direct OneDrive and Outlook sync (Microsoft Graph) needs Myo registered in Microsoft Entra first and isn't built. */
(function () {
  'use strict';
  const { esc, icon, dayKey } = OS;
  const KEY = 'myo-office';
  const O = { tab: 'export', imp: null, busy: '' };
  const read = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
  const log = (k, n) => { const d = read(); d.log = (Array.isArray(d.log) ? d.log : []).concat([{ at: new Date().toISOString(), k, n }]).slice(-60); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };
  const rerender = () => { if (OS.current === 'office') OS.render(); };
  const dash = (x) => (x == null || x === '' ? '—' : String(x));

  /* ── zip: write (stored) and read (stored or deflated) ── */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    const now = new Date(), tm = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff, dt = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
    files.forEach(([name, data]) => {
      const nb = enc.encode(name), db = typeof data === 'string' ? enc.encode(data) : data, c = crc32(db);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
      h.setUint32(14, c, true); h.setUint32(18, db.length, true); h.setUint32(22, db.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, db);
      const e = new DataView(new ArrayBuffer(46));
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(12, tm, true); e.setUint16(14, dt, true);
      e.setUint32(16, c, true); e.setUint32(20, db.length, true); e.setUint32(24, db.length, true); e.setUint16(28, nb.length, true); e.setUint32(42, off, true);
      cen.push(new Uint8Array(e.buffer), nb);
      off += 30 + nb.length + db.length;
    });
    const cl = cen.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cl, true); end.setUint32(16, off, true);
    const all = [...parts, ...cen, new Uint8Array(end.buffer)], out = new Uint8Array(all.reduce((a, b) => a + b.length, 0));
    let p = 0; all.forEach((b) => { out.set(b, p); p += b.length; });
    return out;
  }
  function unzip(b) {
    if (b[0] === 0xd0 && b[1] === 0xcf) throw new Error('That file is password-protected or in the old Office format (.xls or .doc). Save it as .xlsx or .docx without a password, then try again.');
    if (b[0] !== 0x50 || b[1] !== 0x4b) throw new Error('That isn’t an Office file Myo can read.');
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength); let e = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 65558); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('That file looks damaged.');
    const n = dv.getUint16(e + 10, true), ent = {}; let p = dv.getUint32(e + 16, true);
    for (let k = 0; k < n && p + 46 <= b.length && dv.getUint32(p, true) === 0x02014b50; k++) {
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
      ent[new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl))] = { flag: dv.getUint16(p + 8, true), method: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), at: dv.getUint32(p + 42, true) };
      p += 46 + nl + xl + cl;
    }
    async function text(name) {
      const f = ent[name]; if (!f) return null;
      if (f.flag & 1) throw new Error('That file is password-protected. Save a copy without a password, then try again.');
      if (dv.getUint32(f.at, true) !== 0x04034b50) throw new Error('That file looks damaged.');
      const s0 = f.at + 30 + dv.getUint16(f.at + 26, true) + dv.getUint16(f.at + 28, true), data = b.subarray(s0, s0 + f.size);
      if (f.method === 0) return new TextDecoder().decode(data);
      if (f.method !== 8) throw new Error('That file uses a compression Myo can’t read.');
      if (typeof DecompressionStream === 'undefined') throw new Error('This browser can’t open Office files. Save the file as CSV, or update the browser.');
      return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    return { names: Object.keys(ent), text };
  }

  /* ── Office Open XML: shared parts ── */
  const X = (v) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n';
  const NR = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const NA = 'http://schemas.openxmlformats.org/drawingml/2006/main', NP = 'http://schemas.openxmlformats.org/presentationml/2006/main';
  const CTP = 'application/vnd.openxmlformats-officedocument.';
  const rels = (L) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${L.map(([id, t, target]) => `<Relationship Id="${id}" Type="${t.includes('/') ? t : `${NR}/${t}`}" Target="${target}"/>`).join('')}</Relationships>`;
  const CORE_REL = 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties';
  const types = (over) => `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${over.map(([p, t]) => `<Override PartName="${p}" ContentType="${CTP}${t}"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
  function core(title) {
    const t = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    return `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(title)}</dc:title><dc:creator>Myo</dc:creator><cp:lastModifiedBy>Myo</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${t}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${t}</dcterms:modified></cp:coreProperties>`;
  }

  /* ── Excel ── sheets: [{ name, cols: [{ h, w, t: 's'|'n'|'d'|'dt'|'w' }], rows: [[…]] }] */
  const colName = (i) => { let s = ''; i += 1; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const serial = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(String(iso || '')); return m ? (Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) - Date.UTC(1899, 11, 30)) / 864e5 : null; };
  function xlsx(sheets, title) {
    const used = new Set();
    const S = sheets.map((sh) => { const b = String(sh.name).replace(/[[\]:*?/\\]/g, ' ').slice(0, 31).trim() || 'Sheet'; let nm = b, i = 2; while (used.has(nm.toLowerCase())) nm = `${b.slice(0, 27)} ${i++}`; used.add(nm.toLowerCase()); return { ...sh, name: nm }; });
    const str = (ref, v, s) => `<c r="${ref}" t="inlineStr"${s ? ` s="${s}"` : ''}><is><t xml:space="preserve">${X(v)}</t></is></c>`;
    const cell = (ref, v, t) => {
      if (v == null || v === '') return '';
      if (t === 'n') { const n = Number(v); return Number.isFinite(n) && v !== true && v !== false ? `<c r="${ref}"><v>${n}</v></c>` : str(ref, v); }
      if (t === 'd' || t === 'dt') { const n = serial(v); return n == null ? str(ref, v) : `<c r="${ref}" s="${t === 'd' || !/[T ]\d{2}:\d{2}/.test(String(v)) ? 2 : 3}"><v>${n}</v></c>`; }
      return str(ref, v, t === 'w' ? 4 : 0);
    };
    const sheetXml = (sh, k) => {
      const last = colName(sh.cols.length - 1), n = sh.rows.length + 1;
      const head = `<row r="1">${sh.cols.map((c, i) => str(`${colName(i)}1`, c.h, 1)).join('')}</row>`;
      const body = sh.rows.map((r, j) => `<row r="${j + 2}">${sh.cols.map((c, i) => cell(colName(i) + (j + 2), r[i], c.t)).join('')}</row>`).join('');
      return `${HEAD}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${NR}"><dimension ref="A1:${last}${n}"/><sheetViews><sheetView workbookViewId="0"${k === 0 ? ' tabSelected="1"' : ''}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${sh.cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.w || 14}" customWidth="1"/>`).join('')}</cols><sheetData>${head}${body}</sheetData>${sh.rows.length ? `<autoFilter ref="A1:${last}${n}"/>` : ''}<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;
    };
    const names = S.map((sh, i) => (sh.rows.length ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${X(sh.name.replace(/'/g, "''"))}'!$A$1:$${colName(sh.cols.length - 1)}$${sh.rows.length + 1}</definedName>` : '')).join('');
    const styles = `${HEAD}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/><numFmt numFmtId="165" formatCode="yyyy-mm-dd hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF04102E"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    return zip([
      ['[Content_Types].xml', types([['/xl/workbook.xml', 'spreadsheetml.sheet.main+xml'], ['/xl/styles.xml', 'spreadsheetml.styles+xml'], ...S.map((_, i) => [`/xl/worksheets/sheet${i + 1}.xml`, 'spreadsheetml.worksheet+xml'])])],
      ['_rels/.rels', rels([['rId1', 'officeDocument', 'xl/workbook.xml'], ['rId2', CORE_REL, 'docProps/core.xml']])],
      ['docProps/core.xml', core(title)],
      ['xl/workbook.xml', `${HEAD}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${NR}"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${S.map((sh, i) => `<sheet name="${X(sh.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${names ? `<definedNames>${names}</definedNames>` : ''}</workbook>`],
      ['xl/_rels/workbook.xml.rels', rels([...S.map((_, i) => [`rId${i + 1}`, 'worksheet', `worksheets/sheet${i + 1}.xml`]), [`rId${S.length + 1}`, 'styles', 'styles.xml']])],
      ['xl/styles.xml', styles],
      ...S.map((sh, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(sh, i)])
    ]);
  }

  /* ── Word ── blocks: { title } { h1 } { h2 } { p } { small } { bullet, bold } { table: { cols: [{ h, w }], rows } } { line } */
  function docx(blocks, title) {
    const run = (t, o = {}) => `<w:r>${o.b || o.c || o.sz ? `<w:rPr>${o.b ? '<w:b/>' : ''}${o.c ? `<w:color w:val="${o.c}"/>` : ''}${o.sz ? `<w:sz w:val="${o.sz}"/>` : ''}</w:rPr>` : ''}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
    const para = (t, style, o, ppr = '') => `<w:p>${style || ppr ? `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${ppr}</w:pPr>` : ''}${t === '' ? '' : run(t, o)}</w:p>`;
    const W = 9360;
    const table = ({ cols, rows }) => {
      const tot = cols.reduce((a, c) => a + (c.w || 1), 0), ws = cols.map((c) => Math.round((W * (c.w || 1)) / tot));
      const tc = (v, w, head) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="04102E"/>' : ''}</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>${run(v == null || v === '' ? '—' : v, head ? { b: 1, c: 'FFFFFF' } : {})}</w:p></w:tc>`;
      return `<w:tbl><w:tblPr><w:tblStyle w:val="MyoTable"/><w:tblW w:w="${W}" w:type="dxa"/></w:tblPr><w:tblGrid>${ws.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:tblHeader/></w:trPr>${cols.map((c, i) => tc(c.h, ws[i], true)).join('')}</w:tr>${rows.map((r) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cols.map((_, i) => tc(r[i], ws[i])).join('')}</w:tr>`).join('')}</w:tbl><w:p/>`;
    };
    const body = blocks.map((b) => (b.title != null ? para(b.title, 'Title') : b.h1 != null ? para(b.h1, 'Heading1') : b.h2 != null ? para(b.h2, 'Heading2') : b.small != null ? para(b.small, 'Small')
      : b.bullet != null ? para(`•  ${b.bullet}`, null, b.bold ? { b: 1 } : {}, '<w:ind w:left="360" w:hanging="240"/><w:spacing w:after="60"/>') : b.table ? table(b.table) : b.line ? para('______________________________________________________________________', null, { c: 'A6B5D9' }) : para(b.p == null ? '' : b.p))).join('');
    const bd = (n) => `<w:${n} w:val="single" w:sz="4" w:space="0" w:color="C9D3E3"/>`;
    const styles = `${HEAD}<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
      + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/></w:pPr><w:rPr><w:b/><w:color w:val="04102E"/><w:sz w:val="48"/><w:szCs w:val="48"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="04102E"/><w:sz w:val="30"/><w:szCs w:val="30"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="203366"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:customStyle="1" w:styleId="Small"><w:name w:val="Small"/><w:basedOn w:val="Normal"/><w:qFormat/><w:rPr><w:color w:val="555F73"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>'
      + '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>'
      + `<w:style w:type="table" w:customStyle="1" w:styleId="MyoTable"><w:name w:val="Myo Table"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(bd).join('')}</w:tblBorders><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
    const doc = `${HEAD}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${NR}"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    return zip([
      ['[Content_Types].xml', types([['/word/document.xml', 'wordprocessingml.document.main+xml'], ['/word/styles.xml', 'wordprocessingml.styles+xml']])],
      ['_rels/.rels', rels([['rId1', 'officeDocument', 'word/document.xml'], ['rId2', CORE_REL, 'docProps/core.xml']])],
      ['docProps/core.xml', core(title)],
      ['word/document.xml', doc],
      ['word/_rels/document.xml.rels', rels([['rId1', 'styles', 'styles.xml']])],
      ['word/styles.xml', styles]
    ]);
  }

  /* ── PowerPoint ── slides: [{ dark, title, sub, bullets, table: { cols, rows }, bars: [[label, 0-100]], tiles: [[label, value]], foot }] */
  const EMU = 914400, SW = 12192000, SH = 6858000;
  function pptx(slides, title) {
    const NS = `xmlns:a="${NA}" xmlns:r="${NR}" xmlns:p="${NP}"`;
    const grp = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
    const xf = (x, y, w, h) => `<a:xfrm><a:off x="${Math.round(x)}" y="${Math.round(y)}"/><a:ext cx="${Math.round(w)}" cy="${Math.round(h)}"/></a:xfrm>`;
    const rp = (o) => `<a:rPr lang="en-US" sz="${o.sz || 1800}"${o.b ? ' b="1"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${o.c || '04102E'}"/></a:solidFill><a:latin typeface="Segoe UI"/></a:rPr>`;
    const pr = (t, o = {}) => `<a:p><a:pPr${o.bullet ? ' marL="285750" indent="-285750"' : ''}${o.algn ? ` algn="${o.algn}"` : ''}><a:spcAft><a:spcPts val="${o.after == null ? 600 : o.after}"/></a:spcAft>${o.bullet ? `<a:buClr><a:srgbClr val="2F6FEB"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="•"/>` : '<a:buNone/>'}</a:pPr><a:r>${rp(o)}<a:t>${X(t)}</a:t></a:r></a:p>`;
    function slideXml(sl) {
      let id = 1; const sp = [];
      const text = (x, y, w, h, paras, anchor = 't') => sp.push(`<p:sp><p:nvSpPr><p:cNvPr id="${++id}" name="Text ${id}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${xf(x, y, w, h)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${anchor}"/><a:lstStyle/>${paras.join('')}</p:txBody></p:sp>`);
      const box = (x, y, w, h, fill, round) => sp.push(`<p:sp><p:nvSpPr><p:cNvPr id="${++id}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xf(x, y, w, h)}<a:prstGeom prst="${round ? 'roundRect' : 'rect'}"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${fill}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`);
      const M = 0.6 * EMU, fg = sl.dark ? 'FFFFFF' : '04102E', soft = sl.dark ? 'A6B5D9' : '555F73';
      if (!sl.dark) box(0, 0, SW, 0.12 * EMU, '2F6FEB');
      if (sl.dark) {
        text(M, 2.1 * EMU, SW - 2 * M, 1.2 * EMU, [pr(sl.title, { sz: 4400, b: 1, c: fg, after: 0 })], 'b');
        if (sl.sub) text(M, 3.45 * EMU, SW - 2 * M, 1.4 * EMU, sl.sub.map((t, i) => pr(t, { sz: i ? 1600 : 2000, c: i ? soft : '8FC3FF' })));
      } else text(M, 0.45 * EMU, SW - 2 * M, 0.8 * EMU, [pr(sl.title, { sz: 3000, b: 1, c: fg, after: 0 })], 'b');
      const top = 1.55 * EMU, W = SW - 2 * M;
      if (sl.bullets) text(M, top, W, 4.6 * EMU, sl.bullets.length ? sl.bullets.map((t) => pr(t, { bullet: 1, sz: 2000 })) : [pr('Nothing here yet.', { sz: 2000, c: soft })]);
      if (sl.bars) sl.bars.forEach(([l, v], i) => {
        const y = top + i * 0.66 * EMU, lw = 2.6 * EMU, bw = W - lw - 1.1 * EMU, n = v == null ? null : Math.max(0, Math.min(100, Math.round(v)));
        text(M, y, lw - 0.15 * EMU, 0.5 * EMU, [pr(l, { sz: 1800, c: fg, algn: 'r', after: 0 })], 'ctr');
        box(M + lw, y + 0.1 * EMU, bw, 0.3 * EMU, 'E8EEFF', 1);
        if (n) box(M + lw, y + 0.1 * EMU, Math.max(0.12 * EMU, (bw * n) / 100), 0.3 * EMU, i ? '2F6FEB' : '04102E', 1);
        text(M + lw + bw + 0.15 * EMU, y, 0.95 * EMU, 0.5 * EMU, [pr(n == null ? '—' : String(n), { sz: 1800, b: 1, c: fg, after: 0 })], 'ctr');
      });
      if (sl.tiles) sl.tiles.forEach(([l, v], i) => {
        const cols = 3, tw = (W - 0.3 * EMU * (cols - 1)) / cols, th = 1.9 * EMU, x = M + (i % cols) * (tw + 0.3 * EMU), y = top + Math.floor(i / cols) * (th + 0.3 * EMU);
        box(x, y, tw, th, 'EEF2F8', 1);
        text(x + 0.25 * EMU, y + 0.25 * EMU, tw - 0.5 * EMU, th - 0.5 * EMU, [pr(l, { sz: 1400, c: '555F73', after: 300 }), pr(v, { sz: 3200, b: 1, c: '04102E', after: 0 })]);
      });
      if (sl.table) {
        const { cols, rows } = sl.table, tot = cols.reduce((a, c) => a + (c.w || 1), 0), ws = cols.map((c) => Math.round((W * (c.w || 1)) / tot)), rh = 0.42 * EMU;
        const ln = '<a:lnB w="6350"><a:solidFill><a:srgbClr val="C9D3E3"/></a:solidFill></a:lnB>';
        const tc = (v, head) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r>${rp({ sz: 1400, b: head, c: head ? 'FFFFFF' : '04102E' })}<a:t>${X(v == null || v === '' ? '—' : v)}</a:t></a:r></a:p></a:txBody><a:tcPr marL="91440" marR="91440" marT="45720" marB="45720" anchor="ctr">${ln}${head ? '<a:solidFill><a:srgbClr val="04102E"/></a:solidFill>' : '<a:noFill/>'}</a:tcPr></a:tc>`;
        sp.push(`<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${++id}" name="Table ${id}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${Math.round(M)}" y="${Math.round(top)}"/><a:ext cx="${ws.reduce((a, b) => a + b, 0)}" cy="${Math.round(rh * (rows.length + 1))}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"/><a:tblGrid>${ws.map((w) => `<a:gridCol w="${w}"/>`).join('')}</a:tblGrid><a:tr h="${Math.round(rh)}">${cols.map((c) => tc(c.h, 1)).join('')}</a:tr>${rows.map((r) => `<a:tr h="${Math.round(rh)}">${cols.map((_, i) => tc(r[i], 0)).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`);
      }
      if (sl.note) text(M, SH - 1.15 * EMU, W, 0.45 * EMU, [pr(sl.note, { sz: 1400, c: soft, after: 0 })], 'b');
      text(M, SH - 0.55 * EMU, W, 0.3 * EMU, [pr(sl.foot || 'Myo · Your own data · Not a diagnosis', { sz: 1000, c: soft, after: 0 })], 'ctr');
      return `${HEAD}<p:sld ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${sl.dark ? '04102E' : 'FFFFFF'}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${grp}${sp.join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
    }
    const clr = (n, v) => `<a:${n}><a:srgbClr val="${v}"/></a:${n}>`;
    const three = (x) => x + x + x;
    const theme = `${HEAD}<a:theme xmlns:a="${NA}" name="Myo"><a:themeElements><a:clrScheme name="Myo">${clr('dk1', '04102E')}${clr('lt1', 'FFFFFF')}${clr('dk2', '203366')}${clr('lt2', 'EEF2F8')}${clr('accent1', '2F6FEB')}${clr('accent2', '8FC3FF')}${clr('accent3', '1E9E6A')}${clr('accent4', 'C77700')}${clr('accent5', '7A5AF8')}${clr('accent6', 'C0392B')}${clr('hlink', '2F6FEB')}${clr('folHlink', '7A5AF8')}</a:clrScheme><a:fontScheme name="Myo"><a:majorFont><a:latin typeface="Segoe UI Semibold"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Segoe UI"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Myo"><a:fillStyleLst>${three('<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>')}</a:fillStyleLst><a:lnStyleLst>${[6350, 12700, 19050].map((w) => `<a:ln w="${w}"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>`).join('')}</a:lnStyleLst><a:effectStyleLst>${three('<a:effectStyle><a:effectLst/></a:effectStyle>')}</a:effectStyleLst><a:bgFillStyleLst>${three('<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>')}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;
    const lvl = (sz) => `<a:lvl1pPr><a:defRPr sz="${sz}"/></a:lvl1pPr>`;
    const master = `${HEAD}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${grp}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle>${lvl(3200)}</p:titleStyle><p:bodyStyle>${lvl(1800)}</p:bodyStyle><p:otherStyle>${lvl(1800)}</p:otherStyle></p:txStyles></p:sldMaster>`;
    const layout = `${HEAD}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>${grp}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
    const n = slides.length;
    const pres = `${HEAD}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${SW}" cy="${SH}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr></p:defaultTextStyle></p:presentation>`;
    return zip([
      ['[Content_Types].xml', types([['/ppt/presentation.xml', 'presentationml.presentation.main+xml'], ['/ppt/slideMasters/slideMaster1.xml', 'presentationml.slideMaster+xml'], ['/ppt/slideLayouts/slideLayout1.xml', 'presentationml.slideLayout+xml'], ['/ppt/theme/theme1.xml', 'theme+xml'], ['/ppt/presProps.xml', 'presentationml.presProps+xml'], ['/ppt/viewProps.xml', 'presentationml.viewProps+xml'], ['/ppt/tableStyles.xml', 'presentationml.tableStyles+xml'], ...slides.map((_, i) => [`/ppt/slides/slide${i + 1}.xml`, 'presentationml.slide+xml'])])],
      ['_rels/.rels', rels([['rId1', 'officeDocument', 'ppt/presentation.xml'], ['rId2', CORE_REL, 'docProps/core.xml']])],
      ['docProps/core.xml', core(title)],
      ['ppt/presentation.xml', pres],
      ['ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ...slides.map((_, i) => [`rId${i + 2}`, 'slide', `slides/slide${i + 1}.xml`]), [`rId${n + 2}`, 'presProps', 'presProps.xml'], [`rId${n + 3}`, 'viewProps', 'viewProps.xml'], [`rId${n + 4}`, 'theme', 'theme/theme1.xml'], [`rId${n + 5}`, 'tableStyles', 'tableStyles.xml']])],
      ['ppt/presProps.xml', `${HEAD}<p:presentationPr ${NS}/>`],
      ['ppt/viewProps.xml', `${HEAD}<p:viewPr ${NS}><p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="94660"/></p:normalViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>`],
      ['ppt/tableStyles.xml', `${HEAD}<a:tblStyleLst xmlns:a="${NA}" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`],
      ['ppt/theme/theme1.xml', theme],
      ['ppt/slideMasters/slideMaster1.xml', master],
      ['ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']])],
      ['ppt/slideLayouts/slideLayout1.xml', layout],
      ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']])],
      ...slides.flatMap((sl, i) => [[`ppt/slides/slide${i + 1}.xml`, slideXml(sl)], [`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']])]])
    ]);
  }

  /* ── what's in the member's record (never Mind, genetic data or brain recordings) ── */
  const inR = (v, r) => !!r && (r[0] == null || v >= r[0]) && (r[1] == null || v <= r[1]);
  const status = (v, normal, optimal) => (optimal && inR(v, optimal) ? 'Optimal' : normal ? (inR(v, normal) ? 'Normal' : 'Out of range') : optimal ? 'Outside optimal' : '');
  const fr = (r) => (r && OS.ui && OS.ui.fmtR ? OS.ui.fmtR(r) : '');
  const local = (at) => { const s = String(at || ''); if (s.length <= 10) return s; const d = new Date(s); return Number.isNaN(+d) ? s.slice(0, 16) : `${dayKey(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const HIST = [['meds', 'Medicine', (x) => x.name, (x) => [x.dose, x.why && `for ${x.why}`, x.stopped && `stopped ${x.stopped}`].filter(Boolean).join(' · ')],
    ['conditions', 'Condition', (x) => x.name, (x) => [x.since && `since ${x.since}`, x.status].filter(Boolean).join(' · ')],
    ['allergies', 'Allergy', (x) => x.what, (x) => x.reaction || ''], ['procedures', 'Surgery or procedure', (x) => x.what, (x) => x.year || ''],
    ['vaccines', 'Vaccine', (x) => x.what, (x) => x.d || ''], ['family', 'Family history', (x) => `${x.rel || ''}: ${x.cond || ''}`, (x) => (x.age ? `found at ${x.age}` : '')]];
  function collect(s) {
    const rec = s.record || {}, H = rec.hist || {}, XX = (OS.record && OS.record.X) || {}, VN = (OS.connect && OS.connect.VITALS) || {};
    const labs = [];
    (s.markers || []).forEach((m) => { const h = m.history && m.history.length ? m.history : m.value != null && m.value !== '' ? [[s.labsDate || dayKey(), m.value]] : []; h.forEach(([d, v]) => labs.push({ d, name: m.name, v, u: m.unit, range: fr(m.normal), opt: fr(m.optimal), st: status(+v, m.normal, m.optimal) })); });
    Object.entries(rec.labs || {}).forEach(([id, L]) => { const x = XX[id]; if (x && Array.isArray(L)) L.forEach(([d, v]) => labs.push({ d, name: x[0], v, u: x[1], range: fr(x[2]), opt: '', st: status(+v, x[2]) })); });
    labs.sort((a, b) => String(b.d).localeCompare(String(a.d)) || a.name.localeCompare(b.name));
    const seen = new Set(), latest = labs.filter((l) => (seen.has(l.name) ? false : seen.add(l.name)));
    const vit = [];
    (rec.vitals || []).forEach((v) => [['sbp', 'Systolic pressure', 'mmHg'], ['dbp', 'Diastolic pressure', 'mmHg'], ['hr', 'Pulse', 'bpm'], ['spo2', 'Oxygen saturation', '%'], ['temp', 'Temperature', '°C'], ['rr', 'Breathing rate', '/min'], ['waist', 'Waist', 'cm'], ['w', 'Weight', 'kg']]
      .forEach(([k, n, u]) => { if (v && v[k] != null) vit.push({ at: v.d, name: n, v: v[k], u, src: 'Health record' }); }));
    ((s.medtech && s.medtech.readings) || []).forEach((r) => vit.push({ at: local(r.at), name: (VN[r.k] || [r.k])[0], v: r.v, u: r.u || (VN[r.k] || [])[1] || '', src: r.src || 'Integrations' }));
    vit.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    const meals = [];
    Object.entries((s.nutrition && s.nutrition.meals) || {}).forEach(([d, L]) => (Array.isArray(L) ? L : []).forEach((m) => meals.push([d, m.name, m.kcal, m.p, m.c, m.f])));
    meals.sort((a, b) => b[0].localeCompare(a[0]));
    const hist = []; HIST.forEach(([k, t, name, det]) => (H[k] || []).forEach((x) => hist.push([t, name(x) || '', det(x) || ''])));
    const C = s.care || {};
    return {
      labs, latest, vit,
      training: ((s.training && s.training.log) || []).map((l) => [l.date, l.name, l.sets, l.volume]).sort((a, b) => String(b[0]).localeCompare(String(a[0]))),
      sleep: ((s.sleep && s.sleep.diary) || []).map((n) => [n.d, n.bed, n.wake, n.tst != null ? Math.round((n.tst / 60) * 10) / 10 : null, n.q]).sort((a, b) => String(b[0]).localeCompare(String(a[0]))),
      meals, hist,
      appts: (C.appts || []).map((a) => [a.d, a.time, a.why, a.who, a.where, a.after]).sort((a, b) => String(b[0]).localeCompare(String(a[0]))),
      team: (C.team || []).map((t) => [t.name, t.role, t.org, t.phone, t.email, t.url]),
      questions: (C.questions || []).slice(0, 12)
    };
  }

  function workbook(s) {
    const C = collect(s), v = OS.VERSION || '';
    const about = [['Made by', `Myo ${v}`], ['Created', new Date().toLocaleString()], ['Data', s.sample ? 'Sample data, not yours' : 'Your data from this device'],
      ['Lab results', C.labs.length], ['Vital-sign readings', C.vit.length], ['Training sessions', C.training.length], ['Sleep nights', C.sleep.length], ['Meals', C.meals.length], ['Health history items', C.hist.length], ['Appointments', C.appts.length], ['Care team', C.team.length],
      ['Not included', 'Mind and mental-health entries, genetic data and brain recordings stay on this device.'],
      ['Import back', 'Myo can read the Lab results and Vitals sheets back in from Microsoft 365 files.'],
      ['Note', 'This file lists your own data. It is not a diagnosis.']];
    const sheets = [
      { name: 'About', cols: [{ h: 'Field', w: 24 }, { h: 'Value', w: 80, t: 'w' }], rows: about },
      { name: 'Lab results', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Test', w: 30 }, { h: 'Result', w: 10, t: 'n' }, { h: 'Unit', w: 12 }, { h: 'Normal range', w: 15 }, { h: 'Optimal range', w: 15 }, { h: 'Status', w: 14 }], rows: C.labs.map((l) => [l.d, l.name, l.v, l.u, l.range, l.opt, l.st]) },
      { name: 'Vitals', cols: [{ h: 'Date and time', w: 17, t: 'dt' }, { h: 'Measure', w: 22 }, { h: 'Value', w: 10, t: 'n' }, { h: 'Unit', w: 10 }, { h: 'Source', w: 20 }], rows: C.vit.map((x) => [x.at, x.name, x.v, x.u, x.src]) },
      { name: 'Training', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Session', w: 30 }, { h: 'Sets', w: 8, t: 'n' }, { h: 'Volume (kg)', w: 12, t: 'n' }], rows: C.training },
      { name: 'Sleep', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Bedtime', w: 10 }, { h: 'Wake', w: 10 }, { h: 'Sleep (hours)', w: 13, t: 'n' }, { h: 'Quality (1-5)', w: 13, t: 'n' }], rows: C.sleep },
      { name: 'Meals', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Meal', w: 32 }, { h: 'Calories', w: 10, t: 'n' }, { h: 'Protein (g)', w: 11, t: 'n' }, { h: 'Carbs (g)', w: 10, t: 'n' }, { h: 'Fat (g)', w: 9, t: 'n' }], rows: C.meals },
      { name: 'Health history', cols: [{ h: 'Type', w: 22 }, { h: 'Item', w: 32 }, { h: 'Details', w: 40, t: 'w' }], rows: C.hist },
      { name: 'Appointments', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Time', w: 8 }, { h: 'Reason', w: 28 }, { h: 'With', w: 20 }, { h: 'Where', w: 22 }, { h: 'Notes', w: 40, t: 'w' }], rows: C.appts },
      { name: 'Care team', cols: [{ h: 'Name', w: 24 }, { h: 'Role', w: 18 }, { h: 'Practice', w: 24 }, { h: 'Phone', w: 16 }, { h: 'Email', w: 26 }, { h: 'Patient portal', w: 28 }], rows: C.team }
    ].filter((sh, i) => i < 2 || sh.rows.length);
    return { bytes: xlsx(sheets, 'Myo health data'), n: C.labs.length + C.vit.length + C.training.length + C.sleep.length + C.meals.length + C.hist.length + C.appts.length + C.team.length };
  }

  const PARTS = [['biology', 'Biology'], ['recovery', 'Recovery'], ['training', 'Training'], ['nutrition', 'Fuel'], ['life', 'Life']];
  function facts(s) {
    let sc = null; try { sc = OS.scores(s); } catch { /* scores never block a file */ }
    let plan = []; try { plan = OS.protocol ? OS.protocol(s, sc).map((i) => i.title) : []; } catch { /* same */ }
    const vt = s.vitals || {}, C = collect(s), up = OS.care && OS.care.nextAppts ? OS.care.nextAppts(s, 5) : [];
    const lastV = (n) => C.vit.find((x) => x.name === n);
    const bp = lastV('Systolic pressure'), bd = lastV('Diastolic pressure'), wt = lastV('Weight');
    const vitals = [['Resting heart rate', vt.rhr != null ? `${vt.rhr} bpm` : ''], ['HRV', vt.hrv != null ? `${vt.hrv} ms` : ''], ['Sleep last night', vt.sleepH != null ? `${vt.sleepH} h` : ''], ['Steps today', vt.steps != null ? Number(vt.steps).toLocaleString() : ''],
      ['Blood pressure', bp ? `${bp.v}/${bd ? bd.v : '–'} mmHg` : ''], ['Weight', wt ? `${wt.v} kg` : s.profile && s.profile.weightKg ? `${s.profile.weightKg} kg` : '']];
    return { sc, plan, C, up, vitals, day: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }), flags: (sc && sc.redFlags) || [] };
  }
  function summaryBlocks(s) {
    const F = facts(s), { C, sc } = F, B = [{ title: 'Health summary' }, { small: `Made with Myo ${OS.VERSION || ''} on ${F.day}. ${s.sample ? 'This file shows sample data, not yours. ' : ''}It lists your own data and Myo’s plan. It is not a diagnosis.` }];
    if (F.flags.length) { B.push({ h1: 'Plans paused for these results' }, { small: 'Outside the range Myo plans around. A healthcare professional can help you understand them. In an emergency, call 911 or your local emergency number.' }); F.flags.forEach((f) => B.push({ bullet: `${f.name} ${f.value} ${f.unit}: ${f.why}.`, bold: true })); }
    if (sc) B.push({ h1: 'Scores' }, { table: { cols: [{ h: 'Score', w: 3 }, { h: 'Out of 100', w: 1 }], rows: [['Myo Score', dash(sc.mk)], ['Readiness', dash(sc.readiness)], ...PARTS.map(([k, l]) => [l, sc.parts && sc.parts[k] != null ? Math.round(sc.parts[k]) : '—'])] } });
    B.push({ h1: 'Lab results' }, C.latest.length ? { table: { cols: [{ h: 'Test', w: 3 }, { h: 'Result', w: 1.2 }, { h: 'Unit', w: 1.2 }, { h: 'Normal range', w: 1.6 }, { h: 'Date', w: 1.4 }, { h: 'Status', w: 1.6 }], rows: C.latest.map((l) => [l.name, l.v, l.u, l.range, l.d, l.st]) } } : { p: 'No lab results yet.' });
    B.push({ h1: 'Vital signs' }, { table: { cols: [{ h: 'Measure', w: 2 }, { h: 'Latest', w: 2 }], rows: F.vitals.map(([l, v]) => [l, v || '—']) } });
    B.push({ h1: 'Health history' });
    HIST.forEach(([k, t, name, det]) => { const L = ((s.record && s.record.hist && s.record.hist[k]) || []); if (!L.length) return; B.push({ h2: { meds: 'Medicines', conditions: 'Conditions', allergies: 'Allergies', procedures: 'Surgery and procedures', vaccines: 'Vaccines', family: 'Family history' }[k] }); L.forEach((x) => B.push({ bullet: [name(x), det(x)].filter(Boolean).join(' · ') })); });
    if (!C.hist.length) B.push({ p: 'No medicines, conditions or allergies recorded in Myo.' });
    if (F.plan.length) { B.push({ h1: 'Today’s plan' }); F.plan.slice(0, 10).forEach((t) => B.push({ bullet: t })); }
    if (F.up.length) B.push({ h1: 'Coming up' }, { table: { cols: [{ h: 'Date', w: 1.3 }, { h: 'Time', w: 1 }, { h: 'What', w: 4 }], rows: F.up.map((a) => [a.d, a.time || '', a.title || a.why || 'Appointment']) } });
    B.push({ h1: 'Questions for my clinician' });
    (C.questions.length ? C.questions : []).forEach((q, i) => B.push({ p: `${i + 1}. ${q}` }));
    B.push({ line: 1 }, { line: 1 }, { line: 1 });
    B.push({ h1: 'Notes from the visit' }, { line: 1 }, { line: 1 }, { line: 1 }, { line: 1 });
    B.push({ small: OS.TERMS || '' });
    return B;
  }
  function deckSlides(s) {
    const F = facts(s), { C, sc } = F, foot = `Myo · ${F.day} · ${s.sample ? 'Sample data · ' : ''}Not a diagnosis`;
    const watch = C.latest.filter((l) => l.st === 'Out of range' || l.st === 'Outside optimal').slice(0, 8);
    const asks = [...F.flags.map((f) => `${f.name} ${f.value} ${f.unit}: plans paused, ask about it`), ...C.questions, ...F.up.map((a) => `${a.d}${a.time ? ` ${a.time}` : ''}: ${a.title || 'Appointment'}`)].slice(0, 7);
    return [
      { dark: 1, title: 'Health summary', sub: [F.day, `Made with Myo ${OS.VERSION || ''}${s.sample ? ' · sample data' : ''}`], foot },
      { title: 'Scores', bars: sc ? [['Myo Score', sc.mk], ...PARTS.map(([k, l]) => [l, sc.parts && sc.parts[k]])] : [], note: 'Scores run from 0 to 100 and come from your own labs, wearables and logs.', foot },
      { title: watch.length ? 'Results to talk about' : 'Lab results', table: watch.length ? { cols: [{ h: 'Test', w: 3 }, { h: 'Result', w: 1.2 }, { h: 'Unit', w: 1.2 }, { h: 'Normal range', w: 1.8 }, { h: 'Date', w: 1.5 }], rows: watch.map((l) => [l.name, l.v, l.u, l.range, l.d]) } : null, bullets: watch.length ? null : [C.latest.length ? `All ${C.latest.length} recorded results are in their normal range.` : 'No lab results yet.'], foot },
      { title: 'Vital signs', tiles: F.vitals.map(([l, v]) => [l, v || '—']), foot },
      { title: 'Today’s plan', bullets: F.plan.slice(0, 6), foot },
      { title: 'Questions and next steps', bullets: asks.length ? asks : ['Add your questions in Care › Visit prep, then export again.'], foot }
    ];
  }

  /* ── Outlook: calendar and contacts ── */
  function calendar(s) {
    const L = OS.care && OS.care.upcoming ? OS.care.upcoming(s, 365) : [];
    const ev = L.map((e) => ({ d: e.d, time: e.time || '', dur: 30, title: e.title, where: e.where || '', desc: `${e.cat || 'Myo'} · from Myo`, uid: `${e.cat || 'x'}-${e.id || e.d}-${String(e.title).replace(/[^a-z0-9]/gi, '').slice(0, 20)}` }));
    return { text: OS.care && OS.care.ics ? OS.care.ics(ev) : '', n: ev.length };
  }
  const vEsc = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  function vcards(s) {
    const T = (s.care && s.care.team) || [];
    return { n: T.length, text: T.map((t) => { const parts = String(t.name || '').trim().split(/\s+/), last = parts.length > 1 ? parts.pop() : '', first = parts.join(' ');
      return ['BEGIN:VCARD', 'VERSION:3.0', `N:${vEsc(last)};${vEsc(first)};;;`, `FN:${vEsc(t.name)}`, t.org && `ORG:${vEsc(t.org)}`, t.role && `TITLE:${vEsc(t.role)}`, t.phone && `TEL;TYPE=WORK,VOICE:${vEsc(t.phone)}`, t.email && `EMAIL;TYPE=INTERNET:${vEsc(t.email)}`, t.url && `URL:${vEsc(/^https?:/i.test(t.url) ? t.url : `https://${t.url}`)}`, 'NOTE:Care team (from Myo)', 'END:VCARD'].filter(Boolean).join('\r\n'); }).join('\r\n') + (T.length ? '\r\n' : '') };
  }
  const csvCell = (v) => { const t = String(v == null ? '' : v); return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  function outlookCsv(s) {
    const T = (s.care && s.care.team) || [], H = ['First Name', 'Last Name', 'Company', 'Job Title', 'Business Phone', 'E-mail Address', 'Web Page', 'Notes'];
    const rows = T.map((t) => { const p = String(t.name || '').trim().split(/\s+/), last = p.length > 1 ? p.pop() : ''; return [p.join(' '), last, t.org, t.role, t.phone, t.email, t.url, 'Care team (from Myo)']; });
    return { n: T.length, text: `\ufeff${[H, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')}\r\n` };
  }

  /* ── reading files ── */
  function csvRows(text) {
    const t = String(text || '').replace(/^\ufeff/, ''), first = t.split(/\r?\n/, 1)[0] || '';
    const sep = first.includes('\t') && !first.includes(',') ? '\t' : (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
      if (ch === '"') q = true; else if (ch === sep) { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += ch;
      if (rows.length > 20000) break;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ''));
  }
  const parseXml = (t) => { const d = new DOMParser().parseFromString(t, 'application/xml'); if (d.getElementsByTagName('parsererror').length) throw new Error('Part of that file isn’t valid XML.'); return d; };
  const DATE_FMT = new Set([14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 30, 36, 45, 46, 47, 50, 57]);
  const fromSerial = (n) => { const ms = Math.round((n - 25569) * 864e5), d = new Date(ms), iso = d.toISOString(); return n % 1 ? `${iso.slice(0, 10)}T${iso.slice(11, 16)}` : iso.slice(0, 10); };
  async function readXlsx(Z) {
    const wbT = await Z.text('xl/workbook.xml'); if (!wbT) throw new Error('No workbook was found inside that file.');
    const wb = parseXml(wbT), relT = await Z.text('xl/_rels/workbook.xml.rels'), tgt = {};
    if (relT) [...parseXml(relT).getElementsByTagName('Relationship')].forEach((r) => { tgt[r.getAttribute('Id')] = r.getAttribute('Target'); });
    const ssT = await Z.text('xl/sharedStrings.xml'), shared = ssT ? [...parseXml(ssT).getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].filter((t) => !t.parentNode || t.parentNode.nodeName !== 'rPh').map((t) => t.textContent).join('')) : [];
    const stT = await Z.text('xl/styles.xml'), isDate = [];
    if (stT) {
      const st = parseXml(stT), custom = {};
      [...st.getElementsByTagName('numFmt')].forEach((f) => { custom[f.getAttribute('numFmtId')] = f.getAttribute('formatCode') || ''; });
      const xfs = st.getElementsByTagName('cellXfs')[0];
      if (xfs) [...xfs.getElementsByTagName('xf')].forEach((x, i) => { const id = +x.getAttribute('numFmtId'), code = (custom[id] || '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''); isDate[i] = DATE_FMT.has(id) || (id >= 164 && /[dy]/i.test(code)) || (id >= 164 && /m/i.test(code) && /[dhs]/i.test(code)); });
    }
    const out = [];
    for (const sh of [...wb.getElementsByTagName('sheet')]) {
      const rid = sh.getAttribute('r:id') || sh.getAttributeNS(NR, 'id'), t = tgt[rid]; if (!t) continue;
      const path = t.startsWith('/') ? t.slice(1) : `xl/${t.replace(/^\.\//, '')}`, x = await Z.text(path); if (!x) continue;
      const rows = [];
      [...parseXml(x).getElementsByTagName('row')].slice(0, 5000).forEach((r) => {
        const row = [];
        [...r.getElementsByTagName('c')].forEach((c, k) => {
          const ref = c.getAttribute('r') || '', m = /^([A-Z]+)/.exec(ref); let col = k;
          if (m) { col = 0; for (const ch of m[1]) col = col * 26 + (ch.charCodeAt(0) - 64); col -= 1; }
          const typ = c.getAttribute('t'), vEl = c.getElementsByTagName('v')[0], raw = vEl ? vEl.textContent : '';
          let v = '';
          if (typ === 's') v = shared[+raw] || ''; else if (typ === 'inlineStr') v = [...c.getElementsByTagName('t')].map((n) => n.textContent).join(''); else if (typ === 'b') v = raw === '1' ? 'TRUE' : 'FALSE'; else if (typ === 'str' || typ === 'e') v = raw;
          else if (raw !== '') { const n = Number(raw); v = Number.isFinite(n) && isDate[+(c.getAttribute('s') || 0)] && n > 0 && n < 2958466 ? fromSerial(n) : Number.isFinite(n) ? n : raw; }
          row[col] = v;
        });
        if (row.some((v) => v !== '' && v != null)) rows.push(Array.from(row, (v) => (v == null ? '' : v)));
      });
      out.push({ name: sh.getAttribute('name') || `Sheet ${out.length + 1}`, rows });
    }
    return out;
  }
  async function readDocx(Z) {
    const t = await Z.text('word/document.xml'); if (!t) throw new Error('No document was found inside that file.');
    const body = parseXml(t).getElementsByTagName('w:body')[0], lines = [];
    const txt = (el) => { let s = ''; const walk = (n) => { n.childNodes.forEach((c) => { if (c.nodeName === 'w:t') s += c.textContent; else if (c.nodeName === 'w:tab') s += '\t'; else if (c.nodeName === 'w:br') s += ' '; else if (c.childNodes && c.childNodes.length) walk(c); }); }; walk(el); return s; };
    const each = (el) => el.childNodes.forEach((n) => {
      if (n.nodeName === 'w:p') lines.push(txt(n));
      else if (n.nodeName === 'w:tbl') [...n.getElementsByTagName('w:tr')].forEach((tr) => lines.push([...tr.childNodes].filter((c) => c.nodeName === 'w:tc').map((tc) => txt(tc).trim()).join('\t')));
      else if (n.nodeName === 'w:sdt' || n.nodeName === 'w:sdtContent') each(n);
    });
    if (body) each(body);
    return lines.map((l) => l.replace(/\u00a0/g, ' ').trim()).filter(Boolean).slice(0, 4000);
  }
  function unfold(text) { return String(text || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/); }
  const icsUn = (v) => String(v || '').replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  function parseIcs(text) {
    const out = []; let ev = null, depth = 0;
    unfold(text).forEach((l) => {
      if (/^BEGIN:VEVENT/i.test(l)) { ev = {}; depth = 0; return; }
      if (/^END:VEVENT/i.test(l)) { if (ev) out.push(ev); ev = null; return; }
      if (!ev) return;
      if (/^BEGIN:/i.test(l)) { depth++; return; } if (/^END:/i.test(l)) { depth = Math.max(0, depth - 1); return; }
      if (depth) return;   // alarms inside the event
      const i = l.indexOf(':'); if (i < 0) return; const key = l.slice(0, i), name = key.split(';')[0].toUpperCase(); if (!(name in ev)) ev[name] = { key, val: l.slice(i + 1) };
    });
    return out.map((e) => {
      const st = e.DTSTART; if (!st) return null;
      const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(st.val.trim()); if (!m) return null;
      let d = `${m[1]}-${m[2]}-${m[3]}`, time = '';
      if (m[4] && !/VALUE=DATE(?!-)/i.test(st.key)) {
        if (m[7]) { const dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])); d = dayKey(dt); time = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`; } else time = `${m[4]}:${m[5]}`;
      }
      return { d, time, why: icsUn(e.SUMMARY && e.SUMMARY.val).slice(0, 80) || 'Appointment', where: icsUn(e.LOCATION && e.LOCATION.val).slice(0, 80), rec: !!e.RRULE, cancelled: /CANCELLED/i.test((e.STATUS && e.STATUS.val) || '') };
    }).filter((e) => e && !e.cancelled).sort((a, b) => (a.d + a.time).localeCompare(b.d + b.time));
  }
  function parseVcf(text) {
    const out = []; let c = null;
    unfold(text).forEach((l) => {
      if (/^BEGIN:VCARD/i.test(l)) { c = {}; return; }
      if (/^END:VCARD/i.test(l)) { if (c) out.push(c); c = null; return; }
      if (!c) return; const i = l.indexOf(':'); if (i < 0) return;
      const name = l.slice(0, i).split(';')[0].replace(/^item\d+\./i, '').toUpperCase(), val = l.slice(i + 1);
      if (!(name in c)) c[name] = val;
    });
    return out.map((x) => { const n = (x.N || '').split(';'), fn = icsUn(x.FN) || icsUn([n[1], n[0]].filter(Boolean).join(' '));
      return { name: fn.slice(0, 60), role: icsUn(x.TITLE || x.ROLE).slice(0, 40), org: icsUn((x.ORG || '').split(';')[0]).slice(0, 60), phone: icsUn(x.TEL).slice(0, 24), email: icsUn(x.EMAIL).slice(0, 80), url: icsUn(x.URL).slice(0, 120) }; }).filter((x) => x.name);
  }
  function peopleFromCsv(rows) {
    const h = rows[0].map((x) => x.toLowerCase()), col = (re) => h.findIndex((x) => re.test(x)), g = (r, i) => (i >= 0 ? r[i] || '' : '');
    const F = col(/^first name$/), L = col(/^last name$/), N = col(/^(name|display name|full name)$/), O = col(/^company$/), T = col(/^job title$/), P = [col(/^business phone$/), col(/^mobile phone$/), col(/^primary phone$/), col(/^home phone$/)], E = col(/^e-?mail( address)?$/), W = col(/^web ?page$/);
    return rows.slice(1).map((r) => ({ name: (g(r, N) || [g(r, F), g(r, L)].filter(Boolean).join(' ')).slice(0, 60), role: g(r, T).slice(0, 40), org: g(r, O).slice(0, 60), phone: (P.map((i) => g(r, i)).find(Boolean) || '').slice(0, 24), email: g(r, E).slice(0, 80), url: g(r, W).slice(0, 120) })).filter((x) => x.name);
  }

  /* ── turning rows into results ── */
  const nk = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const num = (x) => {
    if (typeof x === 'number') return x;
    let t = String(x || '').trim().replace(/^[<>≤≥]=?\s*/, '').replace(/\s*[HLhl*!]+$/, '').trim();
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else if (/^\d+,\d{1,2}$/.test(t)) t = t.replace(',', '.');
    const m = /^-?\d+(\.\d+)?/.exec(t); return m ? parseFloat(m[0]) : NaN;
  };
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
  const pad = (n) => String(n).padStart(2, '0');
  function parseDate(x) {
    if (typeof x === 'number') return x > 20000 && x < 80000 ? fromSerial(x) : null;
    const t = String(x || '').trim(); let m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2}))?/.exec(t))) return `${m[1]}-${pad(m[2])}-${pad(m[3])}${m[4] ? `T${pad(m[4])}:${m[5]}` : ''}`;
    if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:,?\s+(\d{1,2}):(\d{2})\s*([ap]m)?)?/i.exec(t))) {
      let a = +m[1], b = +m[2], y = +m[3]; if (y < 100) y += 2000; let mo = a, dd = b; if (a > 12) { mo = b; dd = a; }
      let h = m[4] != null ? +m[4] : null; if (h != null && m[6]) h = (h % 12) + (/p/i.test(m[6]) ? 12 : 0);
      return mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31 ? `${y}-${pad(mo)}-${pad(dd)}${h != null ? `T${pad(h)}:${m[5]}` : ''}` : null;
    }
    if ((m = /^(\d{1,2})\s+([a-z]{3,9})\.?,?\s+(\d{4})/i.exec(t)) && MON[m[2].slice(0, 3).toLowerCase()]) return `${m[3]}-${pad(MON[m[2].slice(0, 3).toLowerCase()])}-${pad(m[1])}`;
    if ((m = /^([a-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})/i.exec(t)) && MON[m[1].slice(0, 3).toLowerCase()]) return `${m[3]}-${pad(MON[m[1].slice(0, 3).toLowerCase()])}-${pad(m[2])}`;
    return null;
  }
  const VMAP = [[/^(body)?weight|^bodymass$|^mass$/, 'weight'], [/resting(heartrate|hr|pulse)|^rhr$/, 'rhr'], [/heartratevariability|^hrv|rmssd/, 'hrv'], [/^(heartrate|pulse|hr|pulserate)$/, 'hr'], [/systolic|^sbp$|^sys$/, 'sys'], [/diastolic|^dbp$|^dia$/, 'dia'], [/bodyfat|fatpercent/, 'bodyfat'], [/^spo2?$|sp02|oxygensat|o2sat|bloodoxygen/, 'spo2'], [/^(body)?temp(erature)?$/, 'temp'], [/respiratory|breathingrate|^resp(rate)?$/, 'resp'], [/^steps?$|stepcount|^dailysteps$/, 'steps'], [/^sleep(minutes|min)?$/, 'sleep_min']];
  const clean = (n) => String(n || '').replace(/\s+\(([^)]*)\)\s*$/, '').trim();
  const unitIn = (n) => { const m = /\s\(([^)]{1,14})\)\s*$/.exec(String(n || '')); return m ? m[1] : ''; };
  function resolve(s, c) {
    const r = { ...c };
    if (!Number.isFinite(r.v)) return { ...r, ok: false, to: 'Not a number' };
    if (r.d && r.d.slice(0, 10) > dayKey(OS.addDays ? OS.addDays(new Date(), 1) : new Date())) return { ...r, ok: false, to: 'Date is in the future' };
    const key = nk(clean(r.name)); if (!key) return { ...r, ok: false, to: 'No name' };
    const unitOk = (m) => !r.unit || nk(r.unit) === nk(m.unit) || nk(r.unit).replace('u', 'µ') === nk(m.unit);
    const coreHit = (m) => {
      if (!unitOk(m)) return { ...r, ok: false, to: `${m.name}: unit ${r.unit} differs from Myo’s ${m.unit}` };
      if (OS.plausible && !OS.plausible(m.id, r.v)) return { ...r, ok: false, to: `${m.name} ${r.v} isn’t possible` };
      return { ...r, ok: true, via: 'core', id: m.id, to: `Labs › ${m.name}` };
    };
    const viaVital = (vk) => { const it = OS.connect.parseInput(JSON.stringify({ type: 'observation', code: { code: vk, display: r.name }, value: r.v, unit: r.unit || '', at: r.d || dayKey() }), 'json', 'Microsoft 365 file')[0]; if (!it || it.err) return null; const t = OS.connect.target(it, s); return t.ok ? { ...r, ok: true, via: 'connect', it, to: t.to } : { ...r, ok: false, to: t.to }; };
    if (r.vital && OS.connect && OS.connect.VITALS) { const vk = Object.keys(OS.connect.VITALS).find((k) => nk(OS.connect.VITALS[k][0]) === key) || (VMAP.find(([re]) => re.test(key)) || [])[1]; const hit = vk && viaVital(vk); if (hit) return hit; }
    const exact = (s.markers || []).find((m) => nk(m.name) === key || nk(m.id) === key || (m.aliases || []).some((a) => nk(a) === key));
    if (exact) return coreHit(exact);
    const alts = new Set([nk(clean(r.name).replace(/\b(high[- ]?sensitivity|highly sensitive|hs|serum|plasma|blood|total|level)\b/gi, ' '))]); const sw = /^([^,]+),\s*([^,]+)$/.exec(clean(r.name)); if (sw) alts.add(nk(`${sw[2]} ${sw[1]}`)); alts.delete(key); alts.delete('');
    for (const k2 of alts) { const m2 = (s.markers || []).find((m) => nk(m.name) === k2 || nk(m.id) === k2 || (m.aliases || []).some((a) => nk(a) === k2)); if (m2) return coreHit(m2); }
    const recId = OS.record && OS.record.match(clean(r.name), true);
    const recHit = (id) => { const x = OS.record.X[id], p = x[4]; if (r.unit && nk(r.unit) !== nk(x[1])) return { ...r, ok: false, to: `${x[0]}: unit ${r.unit} differs from Myo’s ${x[1]}` }; return p && (r.v < p[0] || r.v > p[1]) ? { ...r, ok: false, to: `${x[0]} ${r.v} isn’t possible` } : { ...r, ok: true, via: 'record', to: `Health record › ${x[0]}` }; };
    if (recId) return recHit(recId);
    const vk = (VMAP.find(([re]) => re.test(key)) || [])[1];
    if (vk && OS.connect && OS.connect.parseInput) { const hit = viaVital(vk); if (hit) return hit; }
    if (key.length > 3) {
      let best = null, len = 0;
      (s.markers || []).forEach((m) => [m.name, ...(m.aliases || [])].forEach((a) => { const n = nk(a); if (n.length > 3 && key.includes(n) && n.length > len) { best = m; len = n.length; } }));
      if (best) return coreHit(best);
    }
    const loose = OS.record && OS.record.match(clean(r.name));
    if (loose) return recHit(loose);
    return { ...r, ok: false, to: 'Not matched' };
  }
  const HDR = { name: /^(test|tests|marker|analyte|component|measure|measurement|metric|name|item|parameter|lab|result name|test name)$/, val: /^(value|result|results|reading|amount|level|your result|result value)$/, unit: /^(unit|units|uom)$/, date: /^(date|date and time|datetime|time|timestamp|collected|collection date|drawn|day|when|measured|date measured|specimen date)$/ };
  function cand(out, d, name, raw, unit, o = {}) {
    const nm = String(name || '').trim(); if (!nm) return;
    const bp = /(\d{2,3})\s*\/\s*(\d{2,3})/.exec(String(raw));
    if (bp && /bloodpressure|^bp$/.test(nk(clean(nm)))) { out.push({ d, name: 'Systolic pressure', v: +bp[1], unit: 'mmHg' }, { d, name: 'Diastolic pressure', v: +bp[2], unit: 'mmHg' }); return; }
    const v = num(raw); if (o.skipText && !Number.isFinite(v)) return;
    out.push({ d, name: nm, v, unit: String(unit || unitIn(nm) || '').trim(), vital: !!o.vital });
  }
  function rowsToCands(rows, def) {
    if (!rows.length) return [];
    const hi = rows.slice(0, 10).findIndex((r) => r.filter((c) => typeof c === 'string' && c && !Number.isFinite(num(c))).length >= 2);
    const out = [], push = (d, name, raw, unit, o) => cand(out, d, name, raw, unit, o);
    if (hi >= 0) {
      const h = rows[hi].map((x) => String(x || '').trim().toLowerCase()), f = (re) => h.findIndex((x) => re.test(x.replace(/\s*\(.*\)$/, '')));
      const cN = f(HDR.name), cV = f(HDR.val), cU = f(HDR.unit), cD = f(HDR.date);
      if (cN >= 0 && cV >= 0) { const vital = /^(measure|measurement|metric)$/.test(h[cN]); rows.slice(hi + 1).forEach((r) => push(cD >= 0 ? parseDate(r[cD]) || def : def, r[cN], r[cV], cU >= 0 ? r[cU] : '', { vital })); return out; }
      if (cD >= 0) {
        const measures = rows[hi].map((x, i) => [i, String(x || '').trim()]).filter(([i, x]) => i !== cD && x);
        rows.slice(hi + 1).forEach((r) => { const d = parseDate(r[cD]); if (!d) return; measures.forEach(([i, x]) => { if (r[i] !== '' && r[i] != null) push(d, x, r[i], '', { skipText: 1 }); }); });
        return out;
      }
    }
    rows.forEach((r) => { const cells = r.filter((c) => c !== '' && c != null); if (cells.length >= 2 && typeof cells[0] === 'string' && Number.isFinite(num(cells[1]))) push(def, cells[0], cells[1], typeof cells[2] === 'string' && cells[2].length <= 12 && !Number.isFinite(num(cells[2])) ? cells[2] : ''); });
    return out;
  }
  function linesToCands(lines, def) {
    const out = [];
    lines.forEach((l) => {
      const cells = l.split('\t').map((x) => x.trim()).filter(Boolean);
      if (cells.length >= 2) { const vi = cells.findIndex((x, i) => i > 0 && /^[<>≤≥]?\s*\d/.test(x) && Number.isFinite(num(x))); if (vi > 0) { const u = cells[vi + 1]; cand(out, def, cells[0], cells[vi], u && u.length <= 12 && !/^[<>≤≥]?\s*\d/.test(u) ? u : ''); return; } }
      const m = l.match(/^([A-Za-z][A-Za-z0-9 ()\-/,.%+]*?[A-Za-z)])\s*[:,]?\s+([<>]?\s*\d{1,6}(?:[.,]\d+)?(?:\s*\/\s*\d{2,3})?)(?:\s*([A-Za-zµμ%/][^\s]{0,11}))?/);
      if (!m || /^(page|phone|fax|tel|dob|date|age|id|mrn|account|order|zip|suite|room|patient|name|collected|drawn|reported|received|specimen|printed|ordered|born|visit|time)\b/i.test(m[1])) return;
      if (/^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(l.slice(m.index + m[0].indexOf(m[2])).replace(/\s+/g, ''))) return;
      cand(out, def, m[1].replace(/,\s*$/, ''), m[2], m[3] || '');
    });
    return out;
  }
  const docDate = (lines) => { for (const l of lines.slice(0, 80)) { const m = /(collected|drawn|specimen|reported|date)[^0-9a-z]{0,6}[: ]*([0-9]{4}-[0-9]{1,2}-[0-9]{1,2}|[0-9]{1,2}\/[0-9]{1,2}\/[0-9]{2,4}|[A-Z][a-z]{2,8}\.? [0-9]{1,2},? [0-9]{4}|[0-9]{1,2} [A-Z][a-z]{2,8} [0-9]{4})/i.exec(l); if (m) { const d = parseDate(m[2]); if (d) return d.slice(0, 10); } } return null; };

  /* ── apply ── */
  function applyResults(list) {
    const core = list.filter((r) => r.ok && r.via === 'core'), rec = list.filter((r) => r.ok && r.via === 'record'), con = list.filter((r) => r.ok && r.via === 'connect');
    let n = 0;
    if (core.length || rec.length) OS.update((s) => {
      core.forEach((r) => { const m = s.markers.find((x) => x.id === r.id), d = (r.d || dayKey()).slice(0, 10); if (!m) return; m.history = (m.history || []).filter((h) => h[0] !== d); m.history.push([d, r.v]); m.history.sort((a, b) => a[0].localeCompare(b[0])); m.value = m.history[m.history.length - 1][1]; if (!s.labsDate || d > s.labsDate) s.labsDate = d; n++; });
      rec.forEach((r) => { const x = OS.record.importRow(s, clean(r.name), r.v, (r.d || dayKey()).slice(0, 10)); if (x && x.hit) n++; });
      s.fresh = false; s.sample = false;
    });
    if (con.length) { OS.connect.applyItems(con.map((r) => ({ ...r.it, d: (r.d || dayKey()).slice(0, 10), at: r.d && r.d.length > 10 ? new Date(r.d).toISOString() : r.it.at })), 'Microsoft 365 file'); n += con.length; }
    return n;
  }
  const HEALTH_RE = /\b(dr|doctor|clinic|dent|dental|dentist|physio|physical therapy|therap|appointment|appt|lab|labs|blood|scan|mri|ct|x-?ray|ultrasound|check-?up|physical|vaccin|shot|pharmacy|hospital|surgery|cardio|derm|eye|optom|ophthal|gp|nurse|health|medical|coach|trainer|massage|chiro|counsel|psych|ob|gyn|pediatric|follow-?up|screening|colonoscopy|mammogram|biopsy|infusion)\b/i;

  /* ── file intake ── */
  async function intake(file) {
    const name = file.name || 'file', ext = (/\.([a-z0-9]+)$/i.exec(name) || [])[1] || '', lower = ext.toLowerCase();
    if (file.size > 25 * 1024 * 1024) throw new Error('That file is larger than 25 MB. Export a smaller range and try again.');
    const today = dayKey();
    if (['xlsx', 'xlsm', 'docx', 'pptx'].includes(lower)) {
      const Z = unzip(new Uint8Array(await file.arrayBuffer()));
      if (lower === 'pptx') throw new Error('PowerPoint files hold slides, not data. Export from Excel or Word instead, or use Myo’s own PowerPoint export.');
      if (lower === 'docx') { const lines = await readDocx(Z), d = docDate(lines) || today; return { kind: 'results', file: name, src: 'Word', date: d, dateFound: d !== today, cands: (def) => linesToCands(lines, def) }; }
      const sheets = (await readXlsx(Z)).filter((sh) => sh.rows.length);
      if (!sheets.length) throw new Error('That workbook has no data in it.');
      const pick = Math.max(0, sheets.findIndex((sh) => /lab|result|vital|blood|health|weight|pressure/i.test(sh.name)));
      return { kind: 'results', file: name, src: 'Excel', date: today, sheets: sheets.map((sh) => ({ name: sh.name, n: sh.rows.length })), sheet: pick, rowsOf: (i) => sheets[i].rows, cands(def) { return rowsToCands(this.rowsOf(this.sheet), def); } };
    }
    const text = (await file.text()).slice(0, 8 * 1024 * 1024);
    if (lower === 'ics' || /BEGIN:VCALENDAR/i.test(text.slice(0, 2000))) { const ev = parseIcs(text); return { kind: 'events', file: name, list: ev, pick: new Set(ev.map((e, i) => (HEALTH_RE.test(`${e.why} ${e.where}`) && e.d >= dayKey(OS.addDays ? OS.addDays(new Date(), -30) : new Date()) ? i : -1)).filter((i) => i >= 0)) }; }
    if (lower === 'vcf' || /BEGIN:VCARD/i.test(text.slice(0, 2000))) { const pp = parseVcf(text); return { kind: 'people', file: name, list: pp, pick: new Set(pp.map((p, i) => (HEALTH_RE.test(`${p.role} ${p.org} ${p.name}`) ? i : -1)).filter((i) => i >= 0)) }; }
    const rows = csvRows(text);
    if (rows.length && rows[0].some((h) => /^first name$/i.test(h)) && rows[0].some((h) => /^(last name|e-?mail address)$/i.test(h))) { const pp = peopleFromCsv(rows); return { kind: 'people', file: name, list: pp, pick: new Set(pp.map((p, i) => (HEALTH_RE.test(`${p.role} ${p.org} ${p.name}`) ? i : -1)).filter((i) => i >= 0)) }; }
    return { kind: 'results', file: name, src: 'CSV', date: today, cands: (def) => rowsToCands(rows, def) };
  }

  /* ── saving files ── */
  const MIME = { xlsx: `${CTP}spreadsheetml.sheet`, docx: `${CTP}wordprocessingml.document`, pptx: `${CTP}presentationml.presentation`, ics: 'text/calendar', vcf: 'text/vcard', csv: 'text/csv' };
  async function save(name, data) {
    const ext = name.split('.').pop(), blob = data instanceof Blob ? data : new Blob([data], { type: MIME[ext] || 'application/octet-stream' }), dl = OS.caps && OS.caps.downloads;
    if (dl) { try { await dl.save({ filename: name, data: blob }); OS.toast(`Saved ${name}`); return true; } catch (e) { if (/declin|cancel|denied|abort/i.test(String((e && (e.code || e.message)) || e))) return false; } }
    const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast(`Downloaded ${name}`); return true;
  }
  const stamp = () => dayKey();
  const EXPORTS = {
    xlsx: (s) => { const w = workbook(s); return [`myo-health-data-${stamp()}.xlsx`, w.bytes, w.n]; },
    docx: (s) => [`myo-health-summary-${stamp()}.docx`, docx(summaryBlocks(s), 'Myo health summary'), 1],
    pptx: (s) => [`myo-health-summary-${stamp()}.pptx`, pptx(deckSlides(s), 'Myo health summary'), 6],
    ics: (s) => { const c = calendar(s); return c.n ? [`myo-calendar-${stamp()}.ics`, c.text, c.n] : null; },
    vcf: (s) => { const c = vcards(s); return c.n ? [`myo-care-team-${stamp()}.vcf`, c.text, c.n] : null; },
    csv: (s) => { const c = outlookCsv(s); return c.n ? [`myo-care-team-outlook-${stamp()}.csv`, c.text, c.n] : null; }
  };

  /* ── page ── */
  function counts(s) {
    const C = collect(s), cal = OS.care && OS.care.upcoming ? OS.care.upcoming(s, 365).length : 0;
    return { labs: C.labs.length, vit: C.vit.length, other: C.training.length + C.sleep.length + C.meals.length + C.hist.length, appts: C.appts.length, team: C.team.length, cal, latest: C.latest.length };
  }
  function exportTab(s) {
    const n = counts(s), card = (k, ic, title, what, btns) => `<section class="card of-card"><div class="of-badge of-${k}" aria-hidden="true">${ic}</div><div><h3>${title}</h3><p class="small">${what}</p><div class="row">${btns}</div></div></section>`;
    const btn = (k, label, off) => `<button class="btn sm${off ? ' ghost' : ''}" data-act="of-export" data-k="${k}"${off ? ' disabled' : ''}>${icon('download', 14)} ${label}</button>`;
    return `${s.sample ? '<div class="banner">You’re looking at sample data, so these files will hold sample data. Add your own labs and logs first.</div>' : ''}
      <div class="grid g-2 of-grid">
        ${card('x', 'XLSX', 'Excel workbook', `Every lab result with its date, normal and optimal range (${n.labs}), vital signs (${n.vit}), training, sleep, meals and health history (${n.other} rows), appointments (${n.appts}) and your care team (${n.team}), one sheet each, with filters on.`, btn('xlsx', 'Download .xlsx'))}
        ${card('w', 'DOCX', 'Word health summary', `An editable summary for a clinician: scores, your latest ${n.latest} results with normal ranges, vital signs, medicines and history, today’s plan, what’s coming up, your questions, and space for notes.`, btn('docx', 'Download .docx'))}
        ${card('p', 'PPTX', 'PowerPoint deck', 'Six slides: title, scores, results to talk about, vital signs, today’s plan, and questions and next steps. Good for a coach, a care team meeting or a family talk.', btn('pptx', 'Download .pptx'))}
        ${card('o', 'ICS', 'Outlook calendar and contacts', `${n.cal} things coming up in the next year (appointments, screenings, follow-ups) as a calendar file, and your ${n.team} care-team contacts for Outlook, phones and other apps.`, `${btn('ics', 'Calendar .ics', !n.cal)}${btn('vcf', 'Contacts .vcf', !n.team)}${btn('csv', 'Outlook .csv', !n.team)}`)}
      </div>
      <p class="fine">Files are made on this device and go wherever you save them, such as OneDrive, Teams or email. Mind entries, genetic data and brain recordings are never included. Anyone you give a file to can read it.</p>`;
  }
  function importTab(s) {
    const I = O.imp;
    const pickCard = `<section class="card"><div class="card-h"><h2>Bring a file into Myo</h2></div>
        <ul class="nr-list small">
          <li><b>Excel (.xlsx) or CSV</b>: lab results and vital signs. One row per result (date, test, value, unit), or one column per measure such as Date, Weight (kg), Resting HR. Sheets Myo exported read straight back in.</li>
          <li><b>Word (.docx)</b>: results typed or pasted into a document or a table, such as a letter from your clinic.</li>
          <li><b>Outlook calendar (.ics)</b>: health appointments into Care. Myo ticks the ones that look medical; you choose.</li>
          <li><b>Contacts (.vcf, or Outlook’s .csv export)</b>: doctors and coaches into your care team.</li></ul>
        <label class="btn of-file">${icon('upload', 14)} Choose a file<input type="file" class="sr" accept=".xlsx,.xlsm,.csv,.tsv,.txt,.docx,.ics,.vcf" data-change="of-file"></label>
        ${O.busy ? `<p class="small muted" role="status">${esc(O.busy)}</p>` : ''}
        <p class="fine">The file is read on this device and isn’t kept. Results pass the same name, unit and plausibility checks as the Health record import, and nothing is saved until you press Import.</p></section>`;
    if (!I) return pickCard;
    if (I.kind === 'results') {
      const list = I.cands(I.date).slice(0, 3000).map((c) => resolve(s, c)), ok = list.filter((r) => r.ok), miss = list.length - ok.length;
      const noDate = list.some((r) => !r.d || r.d === I.date);
      return `<section class="card" aria-label="Import preview"><div class="card-h"><h2>${esc(I.file)}</h2><button class="btn ghost sm" data-act="of-cancel">Cancel</button></div>
        ${I.sheets && I.sheets.length > 1 ? `<label class="small">Sheet <select data-change="of-sheet">${I.sheets.map((sh, i) => `<option value="${i}"${i === I.sheet ? ' selected' : ''}>${esc(sh.name)} (${sh.n} rows)</option>`).join('')}</select></label>` : ''}
        ${noDate ? `<label class="small of-date">Date for rows without one <input type="date" value="${esc(I.date)}" max="${dayKey()}" data-change="of-date"></label>${I.dateFound ? ' <span class="pill pill-muted">Found in the document</span>' : ''}` : ''}
        <p class="small"><b>${ok.length}</b> of ${list.length} rows can be imported${miss ? `; ${miss} can’t (the reason is in the last column)` : ''}.</p>
        ${list.length ? `<div class="tbl-wrap"><table class="tbl of-tbl"><thead><tr><th scope="col">Date</th><th scope="col">Name in file</th><th scope="col">Value</th><th scope="col">Goes to</th></tr></thead><tbody>
          ${list.slice(0, 80).map((r) => `<tr class="${r.ok ? '' : 'of-no'}"><td>${esc((r.d || '').replace('T', ' '))}</td><td>${esc(r.name)}</td><td class="num">${Number.isFinite(r.v) ? esc(r.v) : '—'} ${esc(r.unit || '')}</td><td>${r.ok ? `${icon('check', 12)} ${esc(r.to)}` : esc(r.to)}</td></tr>`).join('')}
        </tbody></table></div>${list.length > 80 ? `<p class="fine">Showing the first 80 of ${list.length} rows.</p>` : ''}` : '<p class="small muted">No results were found. Myo looks for a test or measure name with a number next to it.</p>'}
        <div class="row"><button class="btn" data-act="of-import"${ok.length ? '' : ' disabled'}>Import ${ok.length} result${ok.length === 1 ? '' : 's'}</button></div></section>`;
    }
    const isEv = I.kind === 'events', L = I.list;
    return `<section class="card" aria-label="Import preview"><div class="card-h"><h2>${esc(I.file)}</h2><button class="btn ghost sm" data-act="of-cancel">Cancel</button></div>
      <p class="small">${L.length} ${isEv ? 'events' : 'contacts'} found. ${isEv ? 'Myo ticked the ones from the last 30 days onward that look like health appointments.' : 'Myo ticked the ones that look like health or fitness contacts.'} Change the ticks, then import.</p>
      <div class="row"><button class="chip-btn" data-act="of-all" data-v="1">Tick all</button><button class="chip-btn" data-act="of-all" data-v="0">Clear</button></div>
      <ul class="of-pick">${L.slice(0, 300).map((x, i) => `<li><label><input type="checkbox" data-change="of-tick" data-i="${i}"${I.pick.has(i) ? ' checked' : ''}> ${isEv ? `<b>${esc(x.d)}${x.time ? ` ${esc(x.time)}` : ''}</b> ${esc(x.why)}${x.where ? ` <span class="muted small">· ${esc(x.where)}</span>` : ''}${x.rec ? ' <span class="pill pill-muted">repeats: first date only</span>' : ''}` : `<b>${esc(x.name)}</b> <span class="muted small">${esc([x.role, x.org].filter(Boolean).join(' · '))}</span>`}</label></li>`).join('')}</ul>
      ${L.length > 300 ? `<p class="fine">Showing the first 300 of ${L.length}.</p>` : ''}
      <div class="row"><button class="btn" data-act="of-import"${I.pick.size ? '' : ' disabled'}>Import ${I.pick.size} ${isEv ? 'appointment' : 'contact'}${I.pick.size === 1 ? '' : 's'}</button></div></section>`;
  }
  function howTab() {
    const L = read().log || [], ex = L.filter((x) => /^export/.test(x.k)).length, im = L.filter((x) => /^import/.test(x.k)).length;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>How it works</h2></div>
        <ul class="nr-list small"><li>Myo writes Excel, Word and PowerPoint files itself, in the open Office format (Office Open XML) that Microsoft 365, the Office apps, Google Docs, LibreOffice and Apple’s apps all open.</li>
          <li>Files are made and read on this device. Nothing is uploaded, and an imported file isn’t kept after you leave this page.</li>
          <li>Calendar files use the iCalendar standard and contacts use vCard, which Outlook, Google and Apple read.</li>
          <li>Mind entries, genetic data and brain recordings are never put in a file.</li></ul>
        <p class="small muted">On this device: ${ex} export${ex === 1 ? '' : 's'} and ${im} import${im === 1 ? '' : 's'} (counts only).</p></section>
      <section class="card"><div class="card-h"><h2>Not built yet</h2></div>
        <ul class="nr-list small"><li><b>OneDrive and Outlook sync.</b> Saving straight to OneDrive or reading your Outlook calendar needs Myo registered as an app in Microsoft Entra, then your sign-in with Microsoft. Until then, save files to OneDrive yourself.</li>
          <li><b>Teams and SharePoint.</b> Workplace sharing would follow the organizations pilot.</li>
          <li><b>Old Office formats.</b> .xls and .doc files need saving as .xlsx or .docx first.</li></ul>
        <div class="row"><a class="btn ghost sm" href="#report">Report page</a>${OS.views.adopt ? '<a class="btn ghost sm" href="#adopt">FHIR export</a>' : ''}</div></section></div>`;
  }

  OS.register('office', {
    title: 'Microsoft 365 files', icon: 'office',
    render(s) {
      const TABS = [['export', 'Export'], ['import', 'Import'], ['how', 'How it works']];
      const body = { export: exportTab, import: importTab, how: howTab }[O.tab](s);
      return `${OS.ui.head('Excel · Word · PowerPoint · Outlook', 'Microsoft 365 files', 'Take your data out as Excel, Word, PowerPoint and Outlook files, and bring results, appointments and contacts in from them. Everything happens on this device.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Microsoft 365 files">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${O.tab === k}" data-act="of-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('of-tab', (el) => { O.tab = el.dataset.t; OS.render(); });
  OS.act('of-export', async (el) => {
    const k = el.dataset.k; let out = null;
    try { out = EXPORTS[k] && EXPORTS[k](OS.state); } catch (e) { if (OS.logError) OS.logError('error', String((e && e.message) || e), 'office export'); OS.toast('Couldn’t make that file. Please try again.'); return; }
    if (!out) { OS.toast('Nothing to put in that file yet'); return; }
    if (await save(out[0], out[1])) log(`export-${k}`, out[2]);
  });
  OS.change('of-file', async (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    O.busy = `Reading ${f.name}…`; O.imp = null; rerender();
    try { O.imp = await intake(f); O.busy = ''; } catch (e) { O.busy = ''; O.imp = null; OS.toast(e.message || 'Couldn’t read that file.'); }
    rerender();
  });
  OS.change('of-sheet', (el) => { if (O.imp) { O.imp.sheet = +el.value; OS.render(); } });
  OS.change('of-date', (el) => { if (O.imp && /^\d{4}-\d{2}-\d{2}$/.test(el.value)) { O.imp.date = el.value; OS.render(); } });
  OS.change('of-tick', (el) => { if (!O.imp || !O.imp.pick) return; const i = +el.dataset.i; if (el.checked) O.imp.pick.add(i); else O.imp.pick.delete(i); OS.render(); });
  OS.act('of-all', (el) => { if (!O.imp || !O.imp.pick) return; O.imp.pick = el.dataset.v === '1' ? new Set(O.imp.list.slice(0, 300).map((_, i) => i)) : new Set(); OS.render(); });
  OS.act('of-cancel', () => { O.imp = null; OS.render(); });
  OS.act('of-import', () => {
    const I = O.imp; if (!I) return; let n = 0;
    if (I.kind === 'results') {
      n = applyResults(I.cands(I.date).slice(0, 3000).map((c) => resolve(OS.state, c)));
      if (n && OS.logEvent) OS.logEvent('labs', `${n} result${n === 1 ? '' : 's'} imported`, `From ${I.src}: ${I.file}`.slice(0, 200), { route: 'record' });
    } else {
      const picked = [...I.pick].map((i) => I.list[i]).filter(Boolean);
      OS.update((s) => {
        s.care = s.care || {}; ['appts', 'team', 'routines', 'questions'].forEach((k) => { s.care[k] = s.care[k] || []; });
        if (I.kind === 'events') picked.forEach((e) => { if (s.care.appts.some((a) => a.d === e.d && (a.time || '') === (e.time || '') && (a.why || '') === e.why)) return; s.care.appts.push({ id: OS.uid(), d: e.d, time: e.time || '', who: '', where: e.where || '', why: e.why }); n++; });
        else picked.forEach((p) => { if (s.care.team.some((t) => nk(t.name) === nk(p.name))) return; s.care.team.push({ id: OS.uid(), name: p.name, role: p.role, org: p.org, phone: p.phone, email: p.email, url: p.url }); n++; });
      }, { keepSample: true });
    }
    log(`import-${I.kind}`, n);
    O.imp = null; OS.render();
    OS.toast(n ? `Imported ${n} ${I.kind === 'results' ? 'result' : I.kind === 'events' ? 'appointment' : 'contact'}${n === 1 ? '' : 's'}` : 'Nothing new to import: everything was already in Myo');
  });

  OS.office = {
    KEY, read, zip, unzip, xlsx, docx, pptx, save, collect, workbook, summaryBlocks, deckSlides, calendar, vcards, outlookCsv,
    csvRows, readXlsx, readDocx, parseIcs, parseVcf, parseDate, rowsToCands, linesToCands, resolve, applyResults, intake, state: O,
    summary() { const L = read().log || []; const last = L.filter((x) => /^export/.test(x.k)).slice(-1)[0]; return { filesExported: L.filter((x) => /^export/.test(x.k)).length, filesImported: L.filter((x) => /^import/.test(x.k)).length, lastExport: last ? dayKey(new Date(last.at)) : null }; },
    status() { const n = (read().log || []).length; return n ? [`${n} file${n === 1 ? '' : 's'} in or out`, 'good'] : ['Excel, Word, PowerPoint, Outlook', 'muted']; }
  };
})();
