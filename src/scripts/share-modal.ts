/**
 * Compartilhar projeto: abre por cima do modal do projeto com copiar link, WhatsApp, Instagram, LinkedIn
 * e a tela de compartilhamento do aparelho (quando existe).
 */
export interface Shared { title: string; url: string; }

const DURATION = 280;
let dialog: HTMLDialogElement | null = null;
let opener: HTMLElement | null = null;
let current: Shared | null = null;
let timer = 0;
let copied = 0;

const q = <T extends HTMLElement>(s: string) => dialog!.querySelector<T>(s)!;

/** Copia o link; onde o navegador bloqueia a área de transferência, usa a seleção de um campo temporário. */
async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* tenta o modo antigo */ }
  const active = document.activeElement as HTMLElement | null;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
  dialog!.append(field); // dentro do modal: o resto da página está inerte
  field.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* sem permissão */ }
  field.remove();
  active?.focus({ preventScroll: true });
  return ok;
}

function resetCopy() {
  window.clearTimeout(copied);
  const label = q('[data-sm-copy-label]');
  label.textContent = label.dataset.idle!;
  q('[data-sm-status]').textContent = '';
}

async function copyLink() {
  if (!current) return;
  const label = q('[data-sm-copy-label]');
  resetCopy();
  // sem permissão para copiar: mostra o próprio link, para a pessoa selecionar
  const text = (await copy(current.url)) ? label.dataset.done! : current.url;
  label.textContent = text;
  q('[data-sm-status]').textContent = text;
  if (text !== current.url) copied = window.setTimeout(resetCopy, 3000);
}

export function openShare(item: Shared, from: HTMLElement) {
  if (!dialog) return;
  window.clearTimeout(timer); // reaberto durante o fechamento: cancela o fechamento
  current = item;
  opener = from;
  const url = encodeURIComponent(item.url);
  q('[data-sm-name]').textContent = item.title;
  q<HTMLAnchorElement>('[data-sm-whatsapp]').href = `https://wa.me/?text=${encodeURIComponent(`${item.title}\n${item.url}`)}`;
  q<HTMLAnchorElement>('[data-sm-linkedin]').href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  resetCopy();
  if (!dialog.open) dialog.showModal();
  q('[data-sm-copy]').focus({ preventScroll: true });
  requestAnimationFrame(() => dialog!.classList.add('is-open'));
}

function close() {
  if (!dialog?.open) return;
  dialog.classList.remove('is-open');
  const reduce = !document.documentElement.classList.contains('motion-on');
  timer = window.setTimeout(() => dialog!.close(), reduce ? 0 : DURATION);
}

export function initShareModal() {
  dialog = document.querySelector<HTMLDialogElement>('[data-sm]');
  if (!dialog) return;
  const label = q('[data-sm-copy-label]');
  label.dataset.idle = label.textContent!.trim();
  q('[data-sm-copy]').addEventListener('click', copyLink);
  q('[data-sm-instagram]').addEventListener('click', copyLink); // o link do próprio botão abre o Instagram
  if (typeof navigator.share === 'function') {
    const native = q('[data-sm-native]');
    native.hidden = false;
    native.addEventListener('click', () => {
      if (current) navigator.share({ title: current.title, url: current.url }).catch(() => { /* a pessoa cancelou */ });
    });
  }
  q('[data-sm-close]').addEventListener('click', close);
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  // qualquer caminho de fechamento (X, ESC, clique fora, "voltar" do Android)
  dialog.addEventListener('close', () => {
    window.clearTimeout(timer);
    dialog!.classList.remove('is-open');
    opener?.focus({ preventScroll: true });
    opener = null;
  });
}
