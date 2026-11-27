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
