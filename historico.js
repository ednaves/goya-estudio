/* =====================================================================
   GOYA TERRA · Meus posts
   - "Salvar para continuar depois": guarda o post/carrossel inteiro
     (modelo, textos, enquadramento e as próprias fotos) para reabrir.
   - Histórico: cada download fica registrado com a imagem pronta,
     para baixar de novo ou abrir para editar.
   Tudo fica no navegador do aparelho (IndexedDB). Nada vai para servidor.
   Depende de ferramenta.js.
   ===================================================================== */

const MAX_BAIXADOS = 30;
const MAX_SALVOS = 40;

/* ------------------------------ banco local ------------------------------ */
let _bd = null;
function bd() {
  if (_bd) return _bd;
  _bd = new Promise((ok, erro) => {
    const r = indexedDB.open('goya-estudio', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('itens', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
  return _bd;
}
async function bdFazer(modo, fn) {
  const db = await bd();
  return new Promise((ok, erro) => {
    const tx = db.transaction('itens', modo), req = fn(tx.objectStore('itens'));
    tx.oncomplete = () => ok(req?.result);
    tx.onerror = () => erro(tx.error);
  });
}
const bdTodos = () => bdFazer('readonly', s => s.getAll());
const bdGravar = item => bdFazer('readwrite', s => s.put(item));
const bdApagar = id => bdFazer('readwrite', s => s.delete(id));

/* --------------------------- estado da ferramenta --------------------------- */
const paraBlob = url => (url ? fetch(url).then(r => r.blob()) : null);

async function capturarEstado() {
  if (ehCarrossel()) {
    return {
      modo: 'carrossel', estrutura: E.estrutura, numerar: E.numerar,
      slides: JSON.parse(JSON.stringify(slides())),
      banco: await Promise.all(E.banco.map(paraBlob)),
    };
  }
  const { m, loja } = alvo(), fotos = {};
  for (const [k, url] of Object.entries(E.fotos)) if (url) fotos[k] = await paraBlob(url);
  return { modo: E.modo, modelo: m.id, dados: JSON.parse(JSON.stringify(loja)), fotos };
}

function restaurarEstado(st) {
  if (st.modo === 'carrossel') {
    E.banco.forEach(u => URL.revokeObjectURL(u));
    E.banco = st.banco.filter(Boolean).map(b => URL.createObjectURL(b));
    E.estrutura = st.estrutura; E.numerar = st.numerar !== false;
    E.carrosseis[st.estrutura] = JSON.parse(JSON.stringify(st.slides));
    E.sel = 0;
    $('#numerar').checked = E.numerar;
    trocarModo('carrossel');
    return;
  }
  for (const k of Object.keys(E.fotos)) { if (E.fotos[k]) URL.revokeObjectURL(E.fotos[k]); E.fotos[k] = ''; }
  for (const [k, b] of Object.entries(st.fotos || {})) if (b) E.fotos[k] = URL.createObjectURL(b);
  E.dados[chaveDados(st.modelo)] = JSON.parse(JSON.stringify(st.dados || {}));
  E.modelo[st.modo] = st.modelo;
  E.versaoEscolhida[chaveDados(st.modelo)] = st.modelo;
  trocarModo(st.modo);
}

// Miniatura leve para a lista (JPEG de ~320 px)
async function miniatura(blob) {
  const bmp = await createImageBitmap(blob), s = 320 / bmp.width;
  const c = el('canvas', { width: 320, height: Math.round(bmp.height * s) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
}

function nomeAtual() {
  if (ehCarrossel()) return `Carrossel · ${ESTRUTURAS.find(e => e.id === E.estrutura)?.nome || ''}`;
  const { m } = alvo();
  return `${E.modo === 'story' ? 'Story' : 'Post'} · ${modeloPorId(chaveDados(m.id)).nome.replace('Story · ', '')}`;
}

async function limitar(tipo, max) {
  const itens = (await bdTodos()).filter(i => i.tipo === tipo).sort((a, b) => b.data - a.data);
  for (const velho of itens.slice(max)) await bdApagar(velho.id);
}

/* ------------------------------ registrar ------------------------------ */
// Chamado depois de cada download/envio (ver ferramenta.js)
async function registrarBaixado(arquivos) {
  try {
    await bdGravar({
      id: 'b' + Date.now(), tipo: 'baixado', data: Date.now(), nome: nomeAtual(),
      quantidade: arquivos.length, arquivos, thumb: await miniatura(arquivos[0]),
      estado: await capturarEstado(),
    });
    await limitar('baixado', MAX_BAIXADOS);
  } catch (e) { console.warn('Histórico indisponível', e); }
}

async function salvarAtual() {
  if (!conferirAntesDeBaixar()) return;
  const botao = $('#salvar'), txt = botao.textContent;
  botao.disabled = true; botao.textContent = 'Salvando…';
  try {
    const { m, d } = alvo();
    const fmt = ehCarrossel() ? 'feed' : m.formato;
    const png = await gerarPng(ehCarrossel() ? modeloPorId(slides()[0].tipo) : m,
      ehCarrossel() ? { ...dadosDoSlide(slides()[0], E.banco, 0, slides().length), numerar: E.numerar } : d);
    await bdGravar({
      id: 's' + Date.now(), tipo: 'salvo', data: Date.now(), nome: nomeAtual(),
      quantidade: ehCarrossel() ? slides().length : 1, formato: fmt,
      thumb: await miniatura(png), estado: await capturarEstado(),
    });
    await limitar('salvo', MAX_SALVOS);
    avisar('Salvo em Meus posts. Dá para reabrir e continuar de onde parou.');
  } catch (e) {
    console.error(e);
    avisar(e?.name === 'QuotaExceededError' ? 'Sem espaço no navegador. Apague alguns posts em Meus posts.' : 'Não consegui salvar. Tente de novo.');
  } finally { botao.disabled = false; botao.textContent = txt; }
}

/* ------------------------------ janela ------------------------------ */
let abaHistorico = 'salvo';
const dataCurta = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

async function desenharHistorico() {
  const box = $('#historico-conteudo');
  document.querySelectorAll('.abas-historico [data-aba]').forEach(b => b.setAttribute('aria-selected', b.dataset.aba === abaHistorico));
  box.innerHTML = '<p class="nada">Carregando…</p>';
  let itens = [];
  try { itens = (await bdTodos()).filter(i => i.tipo === abaHistorico).sort((a, b) => b.data - a.data); }
  catch { box.innerHTML = '<p class="nada">Este navegador não permite guardar posts (modo anônimo?).</p>'; return; }
  if (!itens.length) {
    box.innerHTML = abaHistorico === 'salvo'
      ? '<p class="nada">Nenhum post salvo ainda. Use <b>Salvar para continuar depois</b>, embaixo da prévia.</p>'
      : '<p class="nada">Nenhuma imagem baixada ainda. Tudo o que você baixar aparece aqui.</p>';
    return;
  }
  const g = el('div', { className: 'grade-historico' });
  for (const it of itens) {
    const card = el('div', { className: 'item-historico' });
    const url = URL.createObjectURL(it.thumb);
    card.innerHTML = `<div class="capa"><img src="${url}" alt="">${it.quantidade > 1 ? `<span>${it.quantidade} imagens</span>` : ''}</div>
      <b>${it.nome}</b><small>${dataCurta(it.data)}</small>
      <div class="acoes-item">
        <button type="button" class="secundario" data-a="abrir">Abrir e editar</button>
        ${it.arquivos ? '<button type="button" class="secundario" data-a="baixar">Baixar de novo</button>' : ''}
        <button type="button" class="link" data-a="apagar">Excluir</button>
      </div>`;
    card.querySelector('[data-a=abrir]').onclick = () => { restaurarEstado(it.estado); $('#janela-historico').close(); avisar('Post reaberto. Pode continuar editando.'); };
    card.querySelector('[data-a=baixar]')?.addEventListener('click', async () => {
      for (const f of it.arquivos) {
        const a = el('a', { href: URL.createObjectURL(f), download: f.name || 'goya.png' });
        document.body.appendChild(a); a.click(); a.remove();
        await new Promise(r => setTimeout(r, 250));
      }
    });
    card.querySelector('[data-a=apagar]').onclick = async () => { await bdApagar(it.id); desenharHistorico(); };
    g.appendChild(card);
  }
  box.innerHTML = '';
  box.appendChild(g);
}

function montarHistorico() {
  $('#abrir-historico').onclick = () => { $('#janela-historico').showModal(); desenharHistorico(); };
  $('#fechar-historico').onclick = () => $('#janela-historico').close();
  $('#janela-historico').addEventListener('click', e => { if (e.target.id === 'janela-historico') e.target.close(); });
  document.querySelectorAll('.abas-historico [data-aba]').forEach(b => b.onclick = () => { abaHistorico = b.dataset.aba; desenharHistorico(); });
  $('#salvar').onclick = salvarAtual;
}
montarHistorico();
