import { A11Y_KEY, MOTION_EVENT, DEFAULT_PREFS, PREF_KEYS, FONT_SCALES, attrOf, type A11yPrefs } from '../../config/a11y';
import { setTextSize, textScalePercent } from './text-size';
import { setReadingGuide } from './reading-guide';
import { setSpeech, speechSupported, speak } from './speech';
import { initPanelDrag } from './drag';
import { initLibras, openLibras } from './vlibras';

const root = document.documentElement;
let prefs: A11yPrefs = { ...DEFAULT_PREFS };

function load(): A11yPrefs {
  try {
    const saved = JSON.parse(localStorage.getItem(A11Y_KEY) || '{}') || {};
    const p = { ...DEFAULT_PREFS };
    PREF_KEYS.forEach((k) => { if (typeof saved[k] === typeof DEFAULT_PREFS[k]) (p as any)[k] = saved[k]; });
    return p;
  } catch { return { ...DEFAULT_PREFS }; }
}
function save() {
  try {
    const diff: Partial<A11yPrefs> = {};
    PREF_KEYS.forEach((k) => { if (prefs[k] !== DEFAULT_PREFS[k]) (diff as any)[k] = prefs[k]; });
    if (Object.keys(diff).length) localStorage.setItem(A11Y_KEY, JSON.stringify(diff));
    else localStorage.removeItem(A11Y_KEY);
  } catch { /* navegação privada sem armazenamento: vale só para esta página */ }
}

/** Aplica as preferências na página (atributos + recursos com script). */
function apply(prev?: A11yPrefs) {
  PREF_KEYS.forEach((k) => {
    if (k === 'fontSize') return; // controlado por text-size.ts
    const v = prefs[k];
    if (v) root.setAttribute(attrOf(k), v === true ? 'on' : String(v));
    else root.removeAttribute(attrOf(k));
  });
  if (!prev || prev.fontSize !== prefs.fontSize) setTextSize(prefs.fontSize);
  setReadingGuide({ ruler: prefs.ruler, mask: prefs.mask });
  setSpeech(prefs.tts);
  if (prev ? prev.motion !== prefs.motion : prefs.motion) {
    document.dispatchEvent(new CustomEvent(MOTION_EVENT, { detail: { still: prefs.motion } }));
  }
}

export function initA11y() {
  const wrap = document.querySelector<HTMLElement>('[data-a11y]');
  const fab = wrap?.querySelector<HTMLButtonElement>('[data-a11y-open]');
  const panel = wrap?.querySelector<HTMLElement>('[data-a11y-panel]');
  if (!wrap || !fab || !panel) return;
  const title = panel.querySelector<HTMLElement>('#a11y-title');
  const live = wrap.querySelector<HTMLElement>('[data-a11y-live]');
  const sizeCard = panel.querySelector<HTMLElement>('[data-a11y-size]');
  const sizeValue = panel.querySelector<HTMLElement>('[data-a11y-size-value]');
  const steps = [...panel.querySelectorAll<HTMLButtonElement>('[data-a11y-step]')];

  prefs = load();
  // atributos já vieram do <head>; aqui entram tamanho do texto, régua/máscara e voz
  apply();

  // ---------- Avisos para leitores de tela ----------
  let liveTimer = 0;
  const announce = (msg: string) => {
    if (!live) return;
    live.textContent = '';
    clearTimeout(liveTimer);
    liveTimer = window.setTimeout(() => { live.textContent = msg; }, 60);
  };

  // ---------- Estado visual dos controles ----------
  const labelOf = (b: HTMLElement) => b.querySelector('.a11y-card__label')?.textContent?.trim() ?? '';
  const dots = (box: Element | null, n: number) => box?.querySelectorAll('.a11y-dots i').forEach((d, i) => d.classList.toggle('is-on', i < n));
  function sync() {
    panel!.querySelectorAll<HTMLButtonElement>('[data-a11y-toggle]').forEach((b) => {
      b.setAttribute('aria-pressed', String(!!prefs[b.dataset.a11yToggle as keyof A11yPrefs]));
    });
    panel!.querySelectorAll<HTMLButtonElement>('[data-a11y-choice]').forEach((b) => {
      b.setAttribute('aria-pressed', String(prefs[b.dataset.a11yChoice as 'contrast' | 'color'] === b.dataset.value));
    });
    panel!.querySelectorAll<HTMLButtonElement>('[data-a11y-level]').forEach((b) => {
      const n = prefs[b.dataset.a11yLevel as 'letter' | 'line'];
      const max = Number(b.dataset.levels);
      b.setAttribute('aria-pressed', String(n > 0));
      dots(b, n);
      const st = b.querySelector('[data-a11y-state]');
      if (st) st.textContent = n ? `: nível ${n} de ${max}` : ': desativado';
    });
    const l = prefs.fontSize;
    if (sizeValue) sizeValue.textContent = `${textScalePercent(l)}%`;
    sizeCard?.classList.toggle('is-active', l > 0);
    dots(sizeCard, l);
    steps.forEach((s) => { s.disabled = s.dataset.a11yStep === '-1' ? l <= 0 : l >= FONT_SCALES.length - 1; });
  }

  const update = (patch: Partial<A11yPrefs>, msg: string) => {
    const prev = prefs;
    prefs = { ...prefs, ...patch };
    apply(prev);
    save();
    sync();
    announce(msg);
  };

  // leitura em voz alta indisponível neste navegador: o card avisa e fica desativado
  if (!speechSupported()) {
    const b = panel.querySelector<HTMLButtonElement>('[data-a11y-toggle="tts"]');
    const hint = b?.querySelector<HTMLElement>('[data-a11y-hint]');
    if (b) { b.disabled = true; b.setAttribute('aria-disabled', 'true'); }
    if (hint) hint.textContent = 'Indisponível neste navegador.';
    if (prefs.tts) update({ tts: false }, '');
  }

  // ---------- Controles ----------
  panel.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || b.disabled) return;
    if (b.dataset.a11yToggle) {
      const k = b.dataset.a11yToggle as keyof A11yPrefs;
      const on = !prefs[k];
      update({ [k]: on } as Partial<A11yPrefs>, `${labelOf(b)} ${on ? 'ativado' : 'desativado'}.`);
      if (k === 'tts' && on) speak('Leitura em voz alta ativada. Clique ou toque em um texto para ouvir.');
    } else if (b.dataset.a11yChoice) {
      const k = b.dataset.a11yChoice as 'contrast' | 'color';
      const v = prefs[k] === b.dataset.value ? '' : b.dataset.value!;
      update({ [k]: v } as Partial<A11yPrefs>, `${labelOf(b)} ${v ? 'ativado' : 'desativado'}.`);
    } else if (b.dataset.a11yLevel) {
      const k = b.dataset.a11yLevel as 'letter' | 'line';
      const n = (prefs[k] + 1) % (Number(b.dataset.levels) + 1);
      update({ [k]: n } as Partial<A11yPrefs>, n ? `${labelOf(b)}: nível ${n} de ${b.dataset.levels}.` : `${labelOf(b)} desativado.`);
    } else if (b.dataset.a11yStep) {
      const n = Math.max(0, Math.min(FONT_SCALES.length - 1, prefs.fontSize + Number(b.dataset.a11yStep)));
      update({ fontSize: n }, `Tamanho do texto: ${textScalePercent(n)}%.`);
      // o botão pode ficar desativado no limite: o foco vai para o outro, sem se perder
      if (b.disabled) steps.find((s) => s !== b)?.focus();
    } else if (b.dataset.a11yAction === 'libras') {
      // fecha o painel para as duas janelas não ficarem uma sobre a outra; ao fechar o VLibras, o foco volta ao botão de recursos
      close(false);
      startLibras(fab!);
    } else if (b.hasAttribute('data-a11y-reset')) {
      update({ ...DEFAULT_PREFS }, 'Configurações originais restauradas.');
    } else if (b.hasAttribute('data-a11y-close')) {
      close(true);
    }
  });

  // ---------- Abrir / fechar ----------
  let hideTimer = 0;
  const isOpen = () => fab.getAttribute('aria-expanded') === 'true';
  function open() {
    clearTimeout(hideTimer);
    panel!.hidden = false;
    fab!.setAttribute('aria-expanded', 'true');
    void panel!.offsetWidth; // aplica o estado inicial antes da transição
    panel!.classList.add('is-open');
    title?.focus({ preventScroll: true });
  }
  function close(returnFocus: boolean) {
    if (!isOpen()) return;
    fab!.setAttribute('aria-expanded', 'false');
    panel!.classList.remove('is-open');
    const still = !!prefs.motion;
    hideTimer = window.setTimeout(() => { panel!.hidden = true; }, still ? 0 : 380);
    if (returnFocus) fab!.focus({ preventScroll: true });
  }
  fab.addEventListener('click', () => (isOpen() ? close(true) : open()));
  initPanelDrag(panel);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !isOpen() || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    close(panel.contains(document.activeElement) || document.activeElement === fab);
  });

  // ---------- Tradução para Libras (VLibras) ----------
  const librasBtn = wrap.querySelector<HTMLButtonElement>('[data-libras-open]');
  async function startLibras(from: HTMLElement) {
    announce('Abrindo a tradução para Libras.');
    const ok = await openLibras(from);
    if (!ok) announce('Não foi possível carregar o VLibras agora. Verifique a conexão e tente novamente.');
  }
  librasBtn?.addEventListener('click', () => {
    if (isOpen()) close(false);
    startLibras(librasBtn);
  });
  initLibras(librasBtn ? [librasBtn] : [], (on) => { if (!on) announce('Tradução para Libras fechada.'); });

  // outra aba mudou as preferências: acompanha
  window.addEventListener('storage', (e) => {
    if (e.key !== A11Y_KEY) return;
    const prev = prefs;
    prefs = load();
    apply(prev);
    sync();
  });

  sync();
}
