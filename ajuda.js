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

/* ------------------------------ Tour de boas-vindas ------------------------------
   Abre sozinho na primeira visita (fica guardado no navegador) e pelo botão
   "Fazer o tour" na Ajuda. Destaca cada parte da tela com uma explicação curta. */
const PASSOS_TOUR = [
  { alvo: '.modos', titulo: 'O que você quer criar?', texto: 'Escolha aqui: post do feed, story ou carrossel.' },
  { alvo: '.area-previa', titulo: 'Comece pela foto', texto: 'Escolha a foto do projeto ou arraste a imagem para cá. Depois, arraste a foto dentro da prévia para enquadrar.' },
  { alvo: '.esquerda', titulo: 'Escolha o modelo', texto: 'Use os filtros para achar mais rápido. Passe o mouse em um modelo para ver para que ele serve. Na dúvida, comece por "Só fotos".' },
  { alvo: '.direita', titulo: 'Personalize', texto: 'Troque textos, cores e versões. A ferramenta não deixa o texto passar do espaço, então pode escrever sem medo.' },
  { alvo: '.publicar', titulo: 'Baixe ou salve', texto: 'Baixe a imagem pronta para o Instagram ou salve para continuar depois. Tudo fica em "Meus posts".' },
  { alvo: '.ajuda-btn', titulo: 'Ficou com dúvida?', texto: 'Aqui tem o guia de como deixar o perfil bonito e este tour de novo.' },
];
let passoTour = 0;
function fecharTour() {
  document.querySelector('.tour')?.remove();
  document.querySelectorAll('.tour-destaque').forEach(e => e.classList.remove('tour-destaque'));
  try { localStorage.setItem('goya-tour-visto', '1'); } catch {}
}
function mostrarPasso() {
  document.querySelectorAll('.tour-destaque').forEach(e => e.classList.remove('tour-destaque'));
  const p = PASSOS_TOUR[passoTour], alvo = document.querySelector(p.alvo);
  if (!alvo) { passoTour++; return passoTour < PASSOS_TOUR.length ? mostrarPasso() : fecharTour(); }
  alvo.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  alvo.classList.add('tour-destaque');
  let t = document.querySelector('.tour');
  if (!t) { t = document.createElement('div'); t.className = 'tour'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
  const ultimo = passoTour === PASSOS_TOUR.length - 1;
  t.innerHTML = `<div class="tour-cartao">
      <small>${passoTour + 1} de ${PASSOS_TOUR.length}</small>
      <b>${p.titulo}</b><p>${p.texto}</p>
      <div class="tour-acoes">
        <button type="button" class="link" data-t="pular">${ultimo ? '' : 'Pular o tour'}</button>
        ${passoTour > 0 ? '<button type="button" class="secundario" data-t="voltar">Voltar</button>' : ''}
        <button type="button" class="principal" data-t="seguir">${ultimo ? 'Começar' : 'Próximo'}</button>
      </div></div>`;
  // posiciona o cartão perto do que está destacado, sem sair da tela
  requestAnimationFrame(() => {
    const r = alvo.getBoundingClientRect(), c = t.firstElementChild, cw = c.offsetWidth, chh = c.offsetHeight;
    let x = r.left + r.width / 2 - cw / 2, y = r.bottom + 14;
    if (y + chh > innerHeight - 12) y = r.top - chh - 14;
    if (y < 12) y = Math.min(innerHeight - chh - 12, r.top + 20);
    c.style.left = Math.max(12, Math.min(innerWidth - cw - 12, x)) + 'px';
    c.style.top = Math.max(12, y) + 'px';
  });
  t.querySelector('[data-t=pular]').onclick = fecharTour;
  t.querySelector('[data-t=voltar]')?.addEventListener('click', () => { passoTour--; mostrarPasso(); });
  t.querySelector('[data-t=seguir]').onclick = () => { if (ultimo) return fecharTour(); passoTour++; mostrarPasso(); };
  t.querySelector('[data-t=seguir]').focus();
}
function iniciarTour() { document.querySelector('#janela-ajuda').close?.(); passoTour = 0; mostrarPasso(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('.tour')) fecharTour(); });
document.querySelector('#fazer-tour')?.addEventListener('click', iniciarTour);
window.addEventListener('load', () => {
  let visto = false;
  try { visto = localStorage.getItem('goya-tour-visto') === '1'; } catch {}
  if (!visto && !location.hash) setTimeout(iniciarTour, 600);
});
