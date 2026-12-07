/* Ponte entre a demonstração e o programa (shopee-etiqueta-core.js):
   leitura do arquivo, limite da demonstração, prévia em canvas e pedidos de teste no layout padrão do
   marketplace (modelo-etiqueta.png e modelo-checklist.png só têm as partes fixas; os dados são inventados). */
window.EtqCore = (function () {
  let K = null;
  const carregar = async () => K || (K = await import('./shopee-etiqueta-core.js?v=1'));

  const passar = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  const inflar = (b, f = 'deflate') => passar(b, new DecompressionStream(f));
  const comprimir = (b) => passar(b, new CompressionStream('deflate'));

  async function textoDoZip(z) {
    const dv = new DataView(z.buffer, z.byteOffset, z.byteLength);
    let eocd = -1;
    for (let i = z.length - 22; i >= Math.max(0, z.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('ZIP inválido');
    const total = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
    for (let n = 0; n < total; n++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const metodo = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 20, true);
      const nNome = dv.getUint16(p + 28, true), nExtra = dv.getUint16(p + 30, true), nCom = dv.getUint16(p + 32, true);
      const local = dv.getUint32(p + 42, true);
      const nome = new TextDecoder().decode(z.subarray(p + 46, p + 46 + nNome));
      const ini = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
      if (/\.(txt|zpl)$/i.test(nome)) {
        const bruto = z.subarray(ini, ini + tam);
        return new TextDecoder('latin1').decode(metodo === 8 ? await inflar(bruto, 'deflate-raw') : bruto);
      }
      p += 46 + nNome + nExtra + nCom;
    }
    throw new Error('sem arquivo de etiquetas dentro do ZIP');
  }

  /* arquivo do cliente → lista de pedidos {n, etiqueta, checklists} */
  async function lerPedidos(file) {
    await carregar();
    const bytes = new Uint8Array(await file.arrayBuffer());
    const texto = (bytes[0] === 0x50 && bytes[1] === 0x4b) ? await textoDoZip(bytes) : new TextDecoder('latin1').decode(bytes);
    const imgs = await K.imagensDoZpl(texto, (b) => inflar(b));
    const pedidos = [];
    for (const I of imgs) {
      if (K.tipoDaImagem(I) === 'etiqueta') pedidos.push({ n: pedidos.length + 1, etiqueta: I, checklists: [] });
      else if (pedidos.length) pedidos[pedidos.length - 1].checklists.push(I);
    }
    return { imagens: imgs.length, pedidos };
  }

  /* um pedido pelo programa */
  function montar(p) {
    const { pedidos, avisos } = K.montarTudo([p.etiqueta, ...p.checklists]);
    const { etiquetas, info } = pedidos[0];
    const aviso = avisos.map(a => a.replace(/^pedido \d+/, 'Pedido ' + p.n));
    if (info.degrau === 2 || (info.degrau === 1 && info.escala < 1)) aviso.push('Letra do canhoto um pouco menor (pouco espaço na etiqueta).');
    return {
      n: p.n, orig: [p.etiqueta, ...p.checklists], final: etiquetas, itens: info.itens, aviso,
      tipo: info.degrau === 3 ? 'kit' : info.degrau === 0 ? 'sem-checklist' : 'unica'
    };
  }

  function paraCanvas(I, c = document.createElement('canvas')) {
    c.width = I.w; c.height = I.h;
    const ctx = c.getContext('2d'), img = ctx.createImageData(I.w, I.h);
    for (let i = 0; i < I.a.length; i++) { const v = I.a[i] ? 0 : 255; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
    ctx.putImageData(img, 0, 0); return c;
  }

  async function paraZpl(resultados) {
    await carregar();
    let z = '';
    for (const r of resultados) for (const I of r.final) z += await K.paraZplZ64(I, comprimir);
    return z;
  }

  /* ---------- pedidos de teste (dados inventados) ---------- */
  function folha(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; x.textBaseline = 'top';
    return x;
  }
  function bits(x) {
    const { width: w, height: h } = x.canvas, d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4] < 140 ? 1 : 0;
    return { w, h, a };
  }
  const sorte = (semente) => { let s = semente % 2147483646 + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  function texto(x, t, px, py, tam, peso = '', max) { x.font = peso + ' ' + tam + 'px Arial, Helvetica, sans-serif'; x.fillText(t, px, py, max); }
  const centro = (x, t, px, py, tam, peso = '', max) => { x.textAlign = 'center'; texto(x, t, px, py, tam, peso, max); x.textAlign = 'left'; };
  function quebrar(x, t, larg, tam, porLetra) {
    x.font = ' ' + tam + 'px Arial, Helvetica, sans-serif';
    const partes = porLetra ? [...t] : t.split(' '), junta = porLetra ? '' : ' ', linhas = [''];
    for (const p of partes) { const u = linhas.length - 1, tent = linhas[u] ? linhas[u] + junta + p : p; if (x.measureText(tent).width > larg && linhas[u]) linhas.push(p); else linhas[u] = tent; }
    return linhas;
  }
  let modelos = null;
  const imagem = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('modelo não carregou')); i.src = src; });
  const carregarModelos = () => modelos || (modelos = Promise.all([imagem('modelo-etiqueta.png?v=1'), imagem('modelo-checklist.png?v=1')]));

  /* códigos desenhados ao acaso: não guardam nenhuma informação */
  function barras(x, r, x0, x1, y, alt) { let bx = x0; while (bx < x1 - 8) { const l = 3 + Math.floor(r() * 3) * 3; x.fillRect(bx, y, Math.min(l, x1 - bx), alt); bx += l + 3 + Math.floor(r() * 2) * 3; } }
  function qr(x, r, x0, y0, m) {
    const olho = (i, j) => { const a = i > 20 ? i - 22 : i, b = j > 20 ? j - 22 : j; return a === 0 || a === 6 || b === 0 || b === 6 || (a >= 2 && a <= 4 && b >= 2 && b <= 4); };
    for (let i = 0; i < 29; i++) for (let j = 0; j < 29; j++) {
      const cx = i < 7 || i > 21, cy = j < 7 || j > 21, canto = cx && cy && !(i > 21 && j > 21);
      const margem = (i <= 7 || i >= 21) && (j <= 7 || j >= 21) && !(i >= 21 && j >= 21);
      if (canto ? olho(i > 21 ? i - 1 : i, j > 21 ? j - 1 : j) : !margem && r() > 0.52) x.fillRect(x0 + i * m, y0 + j * m, m, m);
    }
  }
  const digitos = (r, n) => Array.from({ length: n }, () => Math.floor(r() * 10)).join('');

  function etiquetaTeste(modelo, d) {
    const x = folha(816, 1218), r = sorte(d.id * 7919);
    x.drawImage(modelo, 0, 0);
    texto(x, d.nome, 38, 80, 28, 'bold', 540);
    quebrar(x, 'Ponto de Retirada Exemplo - Rua das Flores, ' + (100 + d.id % 800) + ', Centro, ' + d.cidade + ', ' + d.uf + ', ' + d.cep.replace('-', ''), 520, 22)
      .slice(0, 3).forEach((l, i) => texto(x, l, 38, 120 + i * 23, 22));
    texto(x, 'Centro', 128, 200, 22); texto(x, d.cep, 108, 229, 23); texto(x, d.pedido, 139, 256, 23);
    qr(x, r, 593, 100, 6); qr(x, r, 82, 298, 8); qr(x, r, 511, 815, 6);
    centro(x, d.cidade, 197, 555, 28, 'bold', 300);
    x.fillRect(343, 298, 426, 125); x.fillRect(343, 445, 426, 125);
    x.fillStyle = '#fff'; x.textBaseline = 'middle';
    centro(x, d.rota, 556, 364, 84, 'bold', 380); centro(x, 'LTS-0' + (1 + Math.floor(r() * 9)), 556, 511, 84, 'bold', 380);
    x.fillStyle = '#000'; x.textBaseline = 'top';
    barras(x, r, 54, 518, 693, 108);
    centro(x, d.codigo, 285, 808, 22);
    texto(x, 'lojamodelo', 38, 861, 20, 'bold');
    texto(x, 'Rua Exemplo, 100, Galpão A, Cidade', 38, 897, 20); texto(x, 'Modelo, Minas Gerais', 38, 917, 20);
    texto(x, '00000000', 97, 954, 20); texto(x, '07/12/2026', 197, 980, 20);
    texto(x, digitos(r, 5), 180, 1034, 15); texto(x, '1', 394, 1034, 15); texto(x, '05-12-2026 10:00:00', 619, 1034, 15);
    centro(x, '00' + digitos(r, 42), 406, 1055, 15);
    barras(x, r, 85, 728, 1079, 61);
    return bits(x);
  }

  function checklistTeste(modelo, d) {
    const x = folha(1218, 816);                       // posição de leitura
    x.drawImage(modelo, 0, 0);
    texto(x, d.pedido + ' package 1', 212, 175, 20);
    const linha = (y) => x.fillRect(34, y, 1149, 2);
    let y = 264; linha(y);
    d.itens.forEach((it, i) => {
      const nome = quebrar(x, it.produto, 466, 21).slice(0, 3), sku = quebrar(x, it.sku, 168, 21, true).slice(0, 3);
      const n = Math.max(nome.length, sku.length);
      texto(x, String(i + 1), 40, y + 9, 21);
      nome.forEach((l, k) => texto(x, l, 81, y + 9 + k * 31, 21));
      texto(x, it.variacao, 567, y + 9, 21, '', 370);
      texto(x, String(it.qtd), 955, y + 9, 21);
      sku.forEach((l, k) => texto(x, l, 1012, y + 9 + k * 31, 21));
      const alt = n * 31 + 9;
      for (const xv of [75, 561, 949, 1007]) x.fillRect(xv, y, 1, alt + 2);
      y += alt; linha(y);
    });
    const L = bits(x), a = new Uint8Array(816 * 1218);   // deita a folha, como vem no arquivo
    for (let yy = 0; yy < 1218; yy++) for (let px = 0; px < 816; px++) a[yy * 816 + px] = L.a[px * 1218 + (1217 - yy)];
    return { w: 816, h: 1218, a };
  }

  /* d = {id, pedido, codigo, rota, nome, cidade, uf, cep, itens:[{produto, variacao, qtd, sku}]} */
  async function pedidoTeste(d) {
    const [[etq, chk]] = await Promise.all([carregarModelos(), carregar()]);
    return montar({ n: d.id, etiqueta: etiquetaTeste(etq, d), checklists: [checklistTeste(chk, d)] });
  }

  return { lerPedidos, montar, pedidoTeste, paraCanvas, paraZpl };
})();
