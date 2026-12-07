/* Núcleo do conversor: lê o ZPL/ZIP do marketplace e junta etiqueta + checklist em uma só.
   Roda no navegador, sem enviar nada a servidor. Imagens de 1 bit: {w,h,a}, a[y*w+x]=1 é preto. */
(function (root) {
  const W = 816, H = 1200;
  const CFG = { TOPO: 36, BAIXO: 8, ESP: 10, MAXBRANCO: 10, ESC_MIN: 0.8, MARGEM: 4, ESQ: 32, NOME_MAX: 560, LISTA_A_PARTIR_DE: 3 };

  /* ---------- entrada ---------- */
  function b64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  async function inflar(bytes, fmt) {
    const ds = new DecompressionStream(fmt || 'deflate'), w = ds.writable.getWriter();
    w.write(bytes); w.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }
  function deBits(bytes, bpr) {
    const h = Math.floor(bytes.length / bpr), w = bpr * 8, a = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = (bytes[y * bpr + (x >> 3)] >> (7 - (x & 7))) & 1;
    return { w, h, a };
  }
  async function imagensDoZpl(texto) {
    const re = /~DG[^,]*,(\d+),(\d+),:Z64:([^:]+):/g, out = []; let m;
    while ((m = re.exec(texto))) out.push(deBits(await inflar(b64(m[3])), +m[2]));
    return out;
  }
  async function textoDoZip(buf) {
    const d = new DataView(buf), u8 = new Uint8Array(buf);
    let e = -1; for (let i = buf.byteLength - 22; i >= 0; i--) if (d.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('ZIP inválido');
    const n = d.getUint16(e + 10, true); let p = d.getUint32(e + 16, true), partes = [];
    for (let i = 0; i < n; i++) {
      const met = d.getUint16(p + 10, true), csz = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), el = d.getUint16(p + 30, true), cl = d.getUint16(p + 32, true), lo = d.getUint32(p + 42, true);
      const nome = new TextDecoder().decode(u8.slice(p + 46, p + 46 + nl));
      p += 46 + nl + el + cl;
      if (/\.(txt|zpl)$/i.test(nome)) {
        const ln = d.getUint16(lo + 26, true), le = d.getUint16(lo + 28, true), ini = lo + 30 + ln + le;
        const dados = u8.slice(ini, ini + csz);
        partes.push(new TextDecoder('latin1').decode(met === 0 ? dados : await inflar(dados, 'deflate-raw')));
      }
    }
    return partes.join('\n');
  }
  async function lerArquivo(file) {
    const buf = await file.arrayBuffer(), u = new Uint8Array(buf);
    if (u[0] === 0x50 && u[1] === 0x4b) return textoDoZip(buf);
    return new TextDecoder('latin1').decode(u);
  }

  /* ---------- utilidades de imagem ---------- */
  const nova = (w, h) => ({ w, h, a: new Uint8Array(w * h) });
  function girar90(I) { const o = nova(I.h, I.w); for (let y = 0; y < I.h; y++) for (let x = 0; x < I.w; x++) o.a[x * o.w + (I.h - 1 - y)] = I.a[y * I.w + x]; return o; }
  function recorte(I, x0, y0, x1, y1) { const o = nova(x1 - x0, y1 - y0); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) o.a[(y - y0) * o.w + (x - x0)] = I.a[y * I.w + x]; return o; }
  function pretoLinha(I, y) { let c = 0; for (let x = 0; x < I.w; x++) c += I.a[y * I.w + x]; return c; }
  function pretoColuna(I, x, y0, y1) { let c = 0; for (let y = y0; y < y1; y++) c += I.a[y * I.w + x]; return c; }
  function maiorSequencia(I, y) { let best = 0, cur = 0; for (let x = 0; x < I.w; x++) { if (I.a[y * I.w + x]) { cur++; if (cur > best) best = cur; } else cur = 0; } return best; }
  function maiorSeqColuna(I, x) { let best = 0, cur = 0; for (let y = 0; y < I.h; y++) { if (I.a[y * I.w + x]) { cur++; if (cur > best) best = cur; } else cur = 0; } return best; }

  /* ---------- tipo da imagem ---------- */
  function tipoDaImagem(I) {
    let hor = 0, ver = 0;
    for (let y = 0; y < I.h; y += 2) if (maiorSequencia(I, y) > I.w * 0.75) hor++;
    for (let x = 0; x < I.w; x += 2) if (maiorSeqColuna(I, x) > I.h * 0.5) ver++;
    return ver > 2 && hor < 3 ? 'checklist' : hor > 0 ? 'etiqueta' : 'checklist';
  }
  function montarTudo(imgs) {
    const pedidos = [], avisos = []; let atual = null;
    imgs.forEach((I, i) => {
      const t = tipoDaImagem(I);
      if (t === 'etiqueta') { atual = { etiqueta: I, checklists: [], n: pedidos.length + 1 }; pedidos.push(atual); }
      else if (atual) atual.checklists.push(I);
      else avisos.push('Checklist sem etiqueta antes dela (imagem ' + (i + 1) + ').');
    });
    return { pedidos, avisos };
  }
  /* ---------- checklist: lê a tabela e recorta o texto (continua sendo imagem, sem OCR) ---------- */
  function grupos(vals) { const g = []; vals.forEach(v => { const u = g[g.length - 1]; if (u && v === u.b + 1) u.b = v; else g.push({ a: v, b: v }); }); return g; }
  function bandas(I, x0, y0, x1, y1) {
    const rows = []; for (let y = y0; y < y1; y++) { let t = 0; for (let x = x0; x < x1; x++) if (I.a[y * I.w + x]) { t = 1; break; } rows.push(t); }
    const out = []; let ini = -1, br = 0;
    for (let i = 0; i <= rows.length; i++) {
      const ink = i < rows.length && rows[i];
      if (ink) { if (ini < 0) ini = i; br = 0; }
      else if (ini >= 0) { br++; if (br >= 3 || i === rows.length) { const ya = y0 + ini, yb = y0 + i - br + 1; ini = -1; br = 0;
        let xa = x1, xb = x0; for (let y = ya; y < yb; y++) for (let x = x0; x < x1; x++) if (I.a[y * I.w + x]) { if (x < xa) xa = x; if (x >= xb) xb = x + 1; }
        if (xb > xa) out.push(recorte(I, xa, ya, xb, yb)); } }
    }
    return out;
  }
  function lerChecklist(raw) {
    const R = girar90(raw), w = R.w, h = R.h;
    const hl = []; for (let y = 0; y < h; y++) if (maiorSequencia(R, y) > w * 0.7) hl.push(y);
    const g = grupos(hl); if (g.length < 2) return null;
    const ya = Math.max(0, g[0].a - 70), yb = g[g.length - 1].b + 1, alt = yb - g[0].a;
    const vx = []; for (let x = 0; x < w; x++) { let best = 0, cur = 0; for (let y = ya; y < yb; y++) { if (R.a[y * w + x]) { cur++; if (cur > best) best = cur; } else cur = 0; } if (best >= alt + 15) vx.push(x); }
    const d = grupos(vx); if (d.length < 4) return null;
    let dir = 0; for (let x = w - 1; x >= 0; x--) if (R.a[g[0].a * w + x]) { dir = x; break; }
    const cx = [[d[0].b + 2, d[1].a - 1], [d[1].b + 2, d[2].a - 1], [d[2].b + 2, d[3].a - 1], [d[3].b + 2, dir]];
    const itens = [];
    for (let i = 0; i < g.length - 1; i++) {
      const y0 = g[i].b + 2, y1 = g[i + 1].a - 1; if (y1 - y0 < 8) continue;
      const c = cx.map(([a, b]) => bandas(R, a, y0, b, y1));
      itens.push({ nome: c[0], variacao: c[1], qtd: c[2], sku: c[3] });
    }
    return itens.length ? itens : null;
  }

  /* ---------- peças de desenho ---------- */
  function reduzir(I, esc) {
    if (esc >= 0.999) return I;
    const w = Math.max(1, Math.round(I.w * esc)), h = Math.max(1, Math.round(I.h * esc)), o = nova(w, h);
    for (let y = 0; y < h; y++) {
      const sy0 = Math.floor(y / esc), sy1 = Math.min(I.h, Math.max(sy0 + 1, Math.floor((y + 1) / esc)));
      for (let x = 0; x < w; x++) {
        const sx0 = Math.floor(x / esc), sx1 = Math.min(I.w, Math.max(sx0 + 1, Math.floor((x + 1) / esc)));
        let t = 0, n = 0; for (let yy = sy0; yy < sy1; yy++) for (let xx = sx0; xx < sx1; xx++) { t += I.a[yy * I.w + xx]; n++; }
        o.a[y * w + x] = t / n >= 0.38 ? 1 : 0;
      }
    }
    return o;
  }
  function colar(dst, src, dx, dy) {
    for (let y = 0; y < src.h; y++) { const ty = dy + y; if (ty < 0 || ty >= dst.h) continue;
      for (let x = 0; x < src.w; x++) if (src.a[y * src.w + x]) { const tx = dx + x; if (tx >= 0 && tx < dst.w) dst.a[ty * dst.w + tx] = 1; } }
  }
  function glifoX(s) { const I = nova(s, s); for (let i = 0; i < s; i++) for (let k = 0; k < 3; k++) { const a = Math.min(s - 1, i + k); I.a[i * s + Math.min(s - 1, a)] = 1; I.a[i * s + Math.max(0, s - 1 - a)] = 1; } return I; }
  function pontos(n) { const I = nova(n, 6); for (let k = 0; k < 3; k++) for (let y = 3; y < 6; y++) for (let x = 0; x < 4; x++) I.a[y * n + k * 7 + x] = 1; return I; }
  function juntar(partes, gap) {
    if (!partes.length) return nova(1, 1);
    const w = partes.reduce((s, p) => s + p.w, 0) + gap * (partes.length - 1), h = Math.max.apply(null, partes.map(p => p.h)), o = nova(w, h); let x = 0;
    partes.forEach(p => { colar(o, p, x, 0); x += p.w + gap; }); return o;
  }
  function abreviar(I, max) {
    if (I.w <= max) return I;
    const lim = max - 24; let corte = lim;
    for (let x = lim; x > lim * 0.5; x--) { let branco = true; for (let k = 0; k < 6 && branco; k++) if (pretoColuna(I, Math.min(I.w - 1, x + k), 0, I.h)) branco = false; if (branco) { corte = x; break; } }
    return juntar([recorte(I, 0, 0, corte, I.h), pontos(20)], 6);
  }
  function assinatura(I) { let h = 2166136261; for (let i = 0; i < I.a.length; i++) h = Math.imul(h ^ I.a[i], 16777619); return I.w + ':' + I.h + ':' + (h >>> 0); }
  function sobrePontilhado(w) { const I = nova(w, 2); for (let x = 0; x < w; x += 8) for (let k = 0; k < 4 && x + k < w; k++) { I.a[x + k] = 1; I.a[w + x + k] = 1; } return I; }

  /* ---------- canhoto ---------- */
  function planejarCanhoto(itens, comNomes, esc, caixaW) {
    const wu = Math.floor(caixaW / esc), linhas = []; let sigAnt = null;
    itens.forEach((it, idx) => {
      const nomeImg = it.nome.length ? abreviar(juntar(it.nome, 10), CFG.NOME_MAX) : null, sig = nomeImg ? assinatura(nomeImg) : null;
      const novoModelo = sig !== sigAnt; sigAnt = sig;
      if (comNomes && nomeImg && novoModelo) { if (idx > 0) linhas.push({ gap: 12, img: sobrePontilhado(wu) }); linhas.push({ gap: 5, img: nomeImg }); }
      const pecas = [].concat(it.variacao, [glifoX(14)], it.qtd, it.sku), rows = []; let cur = [], cw = 0;
      pecas.forEach(p => { if (cur.length && cw + 14 + p.w > wu) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? 14 : 0) + p.w; cur.push(p); });
      if (cur.length) rows.push(cur);
      rows.forEach(r => linhas.push({ gap: 5, img: juntar(r, 14) }));
    });
    const altura = linhas.reduce((s, l) => s + l.img.h + l.gap, 0) - 5;
    return { linhas, wu, altura };
  }
  function desenharCanhoto(pl) { const I = nova(pl.wu, Math.max(1, pl.altura)); let y = 0; pl.linhas.forEach(l => { colar(I, l.img, 0, y); y += l.img.h + l.gap; }); return I; }

  /* ---------- etiqueta de envio ---------- */
  function linhasDaEtiqueta(I, maxb) {
    let f = -1, l = -1; for (let y = 0; y < I.h; y++) if (pretoLinha(I, y)) { if (f < 0) f = y; l = y; }
    if (f < 0) return [];
    const idx = []; let run = 0;
    for (let y = f; y <= l; y++) { if (pretoLinha(I, y)) { run = 0; idx.push(y); } else { run++; if (run <= maxb) idx.push(y); } }
    return idx;
  }
  function clarear(I) {
    const w = I.w, h = I.h, S = 33, ii = new Int32Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += I.a[y * w + x]; ii[(y + 1) * (w + 1) + x + 1] = ii[y * (w + 1) + x + 1] + r; } }
    const sem = new Uint8Array(w * h), vis = new Uint8Array(w * h), comps = [];
    for (let y = 0; y + S <= h; y += 4) for (let x = 0; x + S <= w; x += 4) {
      const t = ii[(y + S) * (w + 1) + x + S] - ii[y * (w + 1) + x + S] - ii[(y + S) * (w + 1) + x] + ii[y * (w + 1) + x];
      if (t !== S * S || vis[(y + S / 2 | 0) * w + (x + S / 2 | 0)]) continue;
      const pilha = [(y + S / 2 | 0) * w + (x + S / 2 | 0)]; let x0 = w, x1 = 0, y0 = h, y1 = 0, n = 0; vis[pilha[0]] = 1;
      while (pilha.length) { const p = pilha.pop(), py = (p / w) | 0, px = p % w; n++; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        for (const q of [p - 1, p + 1, p - w, p + w]) if (q >= 0 && q < w * h && !vis[q] && I.a[q] && !((q === p - 1 && px === 0) || (q === p + 1 && px === w - 1))) { vis[q] = 1; pilha.push(q); } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      if (bw >= 80 && bh >= 50 && bw < w * 0.8 && n / (bw * bh) > 0.55) comps.push([x0, y0, x1, y1]);
    }
    const O = { w, h, a: I.a.slice() };
    comps.forEach(([x0, y0, x1, y1]) => { for (let y = y0 + 3; y <= y1 - 3; y++) for (let x = x0 + 3; x <= x1 - 3; x++) O.a[y * w + x] = I.a[y * w + x] ? 0 : 1; });
    return { img: O, n: comps.length };
  }
  function pegaAltura(I, alvoH) {
    for (const mb of [10, 6, 3, 1, 0]) { const r = linhasDaEtiqueta(I, mb); if (r.length && r.length <= alvoH) return r; }
    return null;
  }
  function copiarLinhas(I, rows, dst, dy) { rows.forEach((y, i) => { for (let x = 0; x < I.w && x < dst.w; x++) if (I.a[y * I.w + x]) dst.a[(dy + i) * dst.w + x] = 1; }); }
  function caberNaEtiqueta(I) {
    const o = nova(W, H);
    if (I.h <= H) { colar(o, I, 0, 0); return o; }
    const r = I.h - H; let t = 0; while (t < I.h && !pretoLinha(I, t)) t++;
    const cortaTopo = Math.min(r, t); let b = 0; while (b < I.h && !pretoLinha(I, I.h - 1 - b)) b++;
    if (r - cortaTopo <= b) { colar(o, recorte(I, 0, cortaTopo, I.w, I.h - (r - cortaTopo)), 0, 0); return o; }
    const rows = pegaAltura(I, H); if (rows) copiarLinhas(I, rows, o, 0); else colar(o, recorte(I, 0, 0, I.w, H), 0, 0);
    return o;
  }

  /* ---------- montar a etiqueta final de cada pedido ---------- */
  function montarPedido(p, opc) {
    opc = opc || {}; const aviso = [];
    let etq = p.etiqueta, claras = 0;
    if (opc.clarear !== false) { const c = clarear(etq); etq = c.img; claras = c.n; }
    const itens = [];
    p.checklists.forEach(c => { const l = lerChecklist(c); if (l) l.forEach(x => itens.push(x)); });
    if (!p.checklists.length) return { tipo: 'sem-checklist', etiquetas: [caberNaEtiqueta(etq)], itens: 0, claras, aviso: ['Pedido sem checklist: saiu só a etiqueta de envio.'] };
    const kit = () => ({ tipo: 'kit', etiquetas: [caberNaEtiqueta(etq)].concat(p.checklists.map(caberNaEtiqueta)), itens: itens.length, claras, aviso });
    if (!itens.length) { aviso.push('Não consegui ler a checklist: mantive as etiquetas originais.'); return kit(); }
    if (itens.length >= CFG.LISTA_A_PARTIR_DE) return kit();
    let rows = linhasDaEtiqueta(etq, CFG.MAXBRANCO);
    if (rows.length > H - CFG.TOPO - CFG.BAIXO) rows = linhasDaEtiqueta(etq, 3);
    if (!rows.length || rows.length > H - CFG.TOPO - CFG.BAIXO) return kit();
    const topoEtq = H - CFG.BAIXO - rows.length, caixaH = topoEtq - CFG.ESP - CFG.TOPO, caixaW = W - CFG.ESQ - CFG.MARGEM;
    let escolhido = null;
    for (const nomes of [true, false]) {
      for (let esc = 1; esc >= CFG.ESC_MIN - 1e-9 && !escolhido; esc = Math.round((esc - 0.05) * 100) / 100) {
        const pl = planejarCanhoto(itens, nomes, esc, caixaW);
        if (Math.ceil(pl.altura * esc) <= caixaH) escolhido = { pl, esc, nomes };
      }
      if (escolhido) break;
    }
    if (!escolhido) { aviso.push('Não coube o canhoto na etiqueta: mantive as etiquetas originais.'); return kit(); }
    const out = nova(W, H); copiarLinhas(etq, rows, out, topoEtq);
    const can = reduzir(desenharCanhoto(escolhido.pl), escolhido.esc); colar(out, can, CFG.ESQ, CFG.TOPO);
    if (escolhido.esc < 1) aviso.push('Letra do canhoto reduzida a ' + Math.round(escolhido.esc * 100) + '%.');
    if (!escolhido.nomes) aviso.push('Canhoto compacto (sem o nome do produto).');
    return { tipo: 'unica', etiquetas: [out], itens: itens.length, claras, aviso, degrau: escolhido.nomes ? 1 : 2 };
  }

  /* ---------- saída ZPL (mesmo padrão do arquivo do marketplace) ---------- */
  function crc16(s) { let c = 0; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let k = 0; k < 8; k++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c; }
  async function paraZplZ64(I) {
    const bpr = Math.ceil(I.w / 8), by = new Uint8Array(bpr * I.h);
    for (let y = 0; y < I.h; y++) for (let x = 0; x < I.w; x++) if (I.a[y * I.w + x]) by[y * bpr + (x >> 3)] |= 0x80 >> (x & 7);
    const cs = new CompressionStream('deflate'), w = cs.writable.getWriter(); w.write(by); w.close();
    const z = new Uint8Array(await new Response(cs.readable).arrayBuffer()); let b = ''; for (let i = 0; i < z.length; i += 0x8000) b += String.fromCharCode.apply(null, z.subarray(i, i + 0x8000));
    const t = btoa(b), c = crc16(t).toString(16).toUpperCase().padStart(4, '0');
    return '~DGR:DEMO.GRF,' + by.length + ',' + bpr + ',:Z64:' + t + ':' + c + '\n^XA^MMT,Y^PON^MNY^FO0,0^XGR:DEMO.GRF,1,1^FS^PQ1,0,0,N^XZ\n^XA^IDR:DEMO.GRF^FS^XZ\n';
  }
  function paraCanvas(I, canvas) {
    canvas.width = I.w; canvas.height = I.h; const x = canvas.getContext('2d'), d = x.createImageData(I.w, I.h);
    for (let i = 0; i < I.a.length; i++) { const v = I.a[i] ? 0 : 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
    x.putImageData(d, 0, 0); return canvas;
  }
  root.EtqCore = { W, H, CFG, imagensDoZpl, lerArquivo, textoDoZip, tipoDaImagem, montarTudo, montarPedido, lerChecklist, paraZplZ64, paraCanvas, girar90, recorte, nova };
})(typeof window !== 'undefined' ? window : globalThis);
