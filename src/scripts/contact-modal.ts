/**
 * Modal de contato: qualquer link de e-mail (mailto) do site abre a escolha Gmail / Outlook / outro aplicativo,
 * em vez de abrir o aplicativo direto (que em muitos navegadores só abria uma aba em branco).
 * Sem JavaScript, os links continuam funcionando como mailto comum.
 */
const DURATION = 280;
let dialog: HTMLDialogElement | null = null;
let opener: HTMLElement | null = null;
let timer = 0;

function open(from: HTMLElement | null) {
  if (!dialog) return;
  window.clearTimeout(timer); // reaberto durante o fechamento: cancela o fechamento
  opener = from;
  if (!dialog.open) dialog.showModal();
  requestAnimationFrame(() => dialog!.classList.add('is-open'));
}

function close(returnFocus = true) {
  if (!dialog?.open) return;
  dialog.classList.remove('is-open');
  const reduce = !document.documentElement.classList.contains('motion-on');
  timer = window.setTimeout(() => {
    dialog!.close();
    if (returnFocus) opener?.focus({ preventScroll: true });
    opener = null;
  }, reduce ? 0 : DURATION);
}

export function initContactModal() {
  dialog = document.querySelector<HTMLDialogElement>('[data-cm]');
  if (!dialog) return;
  // captura: funciona também nos links criados depois (ex.: botão do modal de Privacidade)
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href^="mailto:"]') as HTMLAnchorElement | null;
    if (!a || a.closest('[data-cm]') || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    open(a);
  }, true);
  dialog.querySelector('[data-cm-close]')?.addEventListener('click', () => close());
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  // clique fora da caixa fecha
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  // depois de escolher uma opção, o modal fecha
  dialog.querySelectorAll('[data-cm-option]').forEach((o) => o.addEventListener('click', () => close(false)));
}
