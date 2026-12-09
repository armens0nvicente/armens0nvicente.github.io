import { openInfo } from './project-modal';
import { initContactModal } from './contact-modal';

/**
 * Rodapé: ano atual, "Início"/voltar ao topo (rolagem suave sem reiniciar a abertura)
 * e os botões de Política de Privacidade / Acessibilidade (abrem no mesmo modal dos projetos).
 */
export function initFooter() {
  initContactModal();
  const year = document.querySelector<HTMLElement>('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  document.querySelectorAll<HTMLAnchorElement>('[data-to-top]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // o foco volta para o começo da página (leitores de tela e teclado), sem pular a rolagem
      document.getElementById('conteudo')?.focus({ preventScroll: true });
      history.replaceState(null, '', location.pathname + location.search);
    }));

  document.querySelectorAll<HTMLButtonElement>('[data-info]').forEach((b) =>
    b.addEventListener('click', () => openInfo(b.dataset.info!, b)));
}
