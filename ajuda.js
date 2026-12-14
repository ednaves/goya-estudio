/* GOYA TERRA · Ajuda: guia do perfil e tutorial (botão "?" e link na grade) */
function abrirAjuda(aba = 'perfil') {
  document.querySelectorAll('[data-aba-ajuda]').forEach(b => b.setAttribute('aria-selected', b.dataset.abaAjuda === aba));
  document.querySelectorAll('#janela-ajuda [data-painel]').forEach(p => { p.hidden = p.dataset.painel !== aba; });
  const j = document.querySelector('#janela-ajuda');
  if (!j.open) j.showModal();
  j.querySelector('.ajuda-conteudo').scrollTop = 0;
}
document.querySelectorAll('[data-ajuda]').forEach(b => b.addEventListener('click', () => abrirAjuda(b.dataset.ajuda)));
document.querySelectorAll('[data-aba-ajuda]').forEach(b => b.addEventListener('click', () => abrirAjuda(b.dataset.abaAjuda)));
document.querySelector('#fechar-ajuda').addEventListener('click', () => document.querySelector('#janela-ajuda').close());
document.querySelector('#janela-ajuda').addEventListener('click', e => { if (e.target.id === 'janela-ajuda') e.target.close(); });

/* --------------------------- Guia passo a passo ---------------------------
   Na primeira visita (e pelo botão "?"), escurece a tela e ilumina uma parte
   por vez, com uma explicação curta e "Próximo". */
const PASSOS_TOUR = [
  { alvo: '.modos', titulo: 'Comece por aqui', texto: 'Escolha o formato: post do feed, story ou carrossel.' },
  { alvo: '.area-previa', titulo: 'Coloque a foto', texto: 'Escolha a foto do projeto ou arraste a imagem para cá. Depois, arraste a foto dentro da prévia para enquadrar.' },
  { alvo: '.esquerda', titulo: 'Escolha o modelo', texto: 'Os botões de cima filtram os modelos. Passe o mouse em um modelo para ver para que ele serve. Na dúvida, comece por "Só fotos".' },
  { alvo: '.direita', titulo: 'Personalize', texto: 'Aqui você troca textos, cores e versões do modelo. O texto nunca passa do espaço, então pode escrever sem medo.' },
  { alvo: '.publicar', titulo: 'Baixe ou salve', texto: 'Baixe a imagem pronta para o Instagram, ou salve para continuar depois.' },
  { alvo: '#abrir-historico', titulo: 'Meus posts', texto: 'Tudo o que você salvou ou baixou fica aqui, para abrir de novo.' },
  { alvo: '#rever-tour', titulo: 'Quer ver de novo?', texto: 'É só tocar aqui para rever este guia.', guia: true },
];
let passoTour = 0;

function fecharTour() {
  document.querySelector('.tour')?.remove();
  window.removeEventListener('resize', posicionarTour);
  try { localStorage.setItem('goya-tour-visto', '1'); } catch {}
}

function posicionarTour() {
  const t = document.querySelector('.tour');
  if (!t) return;
  const alvo = document.querySelector(PASSOS_TOUR[passoTour].alvo);
  if (!alvo) return;
  const r = alvo.getBoundingClientRect(), f = 6;
  // recorte iluminado: um quadrado com sombra enorme escurece todo o resto
  Object.assign(t.querySelector('.tour-recorte').style, {
    left: (r.left - f) + 'px', top: (r.top - f) + 'px', width: (r.width + 2 * f) + 'px', height: (r.height + 2 * f) + 'px',
  });
  const c = t.querySelector('.tour-cartao'), cw = c.offsetWidth, ch = c.offsetHeight, m = 14;
  // cartão: embaixo, em cima, ao lado — onde couber
  let x = r.left + r.width / 2 - cw / 2, y = r.bottom + f + m;
  if (y + ch > innerHeight - 12) y = r.top - f - m - ch;
  if (y < 12) {
    y = Math.max(12, Math.min(innerHeight - ch - 12, r.top + r.height / 2 - ch / 2));
    x = r.right + f + m + cw < innerWidth - 12 ? r.right + f + m : r.left - f - m - cw;
  }
  c.style.left = Math.max(12, Math.min(innerWidth - cw - 12, x)) + 'px';
  c.style.top = Math.max(12, Math.min(innerHeight - ch - 12, y)) + 'px';
}

function mostrarPasso() {
  const p = PASSOS_TOUR[passoTour], alvo = document.querySelector(p.alvo);
  if (!alvo || !alvo.offsetParent && getComputedStyle(alvo).position !== 'fixed') {
    passoTour++;
    return passoTour < PASSOS_TOUR.length ? mostrarPasso() : fecharTour();
  }
  let t = document.querySelector('.tour');
  if (!t) {
    t = document.createElement('div');
    t.className = 'tour';
    t.innerHTML = '<div class="tour-bloqueio"></div><div class="tour-recorte"></div><div class="tour-cartao" role="dialog" aria-modal="true" aria-live="polite"></div>';
    document.body.appendChild(t);
    window.addEventListener('resize', posicionarTour);
  }
  const ultimo = passoTour === PASSOS_TOUR.length - 1;
  t.querySelector('.tour-cartao').innerHTML = `
    <small>Passo ${passoTour + 1} de ${PASSOS_TOUR.length}</small>
    <b>${p.titulo}</b><p>${p.texto}</p>
    ${p.guia ? '<button type="button" class="link guia-link" data-t="guia">Ler o guia de como deixar o perfil bonito</button>' : ''}
    <div class="tour-acoes">
      ${ultimo ? '' : '<button type="button" class="link" data-t="pular">Pular</button>'}
      ${passoTour > 0 ? '<button type="button" class="secundario" data-t="voltar">Voltar</button>' : ''}
      <button type="button" class="principal" data-t="seguir">${ultimo ? 'Começar' : 'Próximo'}</button>
    </div>
    <div class="tour-pontos">${PASSOS_TOUR.map((_, i) => `<i class="${i === passoTour ? 'ativo' : ''}"></i>`).join('')}</div>`;
  const c = t.querySelector('.tour-cartao');
  c.querySelector('[data-t=pular]')?.addEventListener('click', fecharTour);
  c.querySelector('[data-t=voltar]')?.addEventListener('click', () => { passoTour--; mostrarPasso(); });
  c.querySelector('[data-t=seguir]').addEventListener('click', () => { if (ultimo) return fecharTour(); passoTour++; mostrarPasso(); });
  c.querySelector('[data-t=guia]')?.addEventListener('click', () => { fecharTour(); abrirAjuda('perfil'); });
  alvo.scrollIntoView({ block: 'nearest' });
  requestAnimationFrame(() => { posicionarTour(); c.querySelector('[data-t=seguir]').focus(); });
}

function iniciarTour() {
  const j = document.querySelector('#janela-ajuda');
  if (j.open) j.close();
  passoTour = 0;
  mostrarPasso();
}
document.addEventListener('keydown', e => {
  if (!document.querySelector('.tour')) return;
  if (e.key === 'Escape') fecharTour();
  if (e.key === 'ArrowRight' && passoTour < PASSOS_TOUR.length - 1) { passoTour++; mostrarPasso(); }
  if (e.key === 'ArrowLeft' && passoTour > 0) { passoTour--; mostrarPasso(); }
});
document.querySelector('#rever-tour')?.addEventListener('click', iniciarTour);
document.querySelector('#fazer-tour')?.addEventListener('click', iniciarTour);
window.addEventListener('load', () => {
  let visto = false;
  try { visto = localStorage.getItem('goya-tour-visto') === '1'; } catch {}
  if (!visto && !location.hash) setTimeout(iniciarTour, 500);
});
