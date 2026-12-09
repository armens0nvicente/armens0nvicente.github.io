/** Mede o bloco de texto do Sobre mim para a foto ter a mesma altura (de "Meu nome é" à última linha). */
export function initAbout() {
  const section = document.querySelector<HTMLElement>('.about');
  const intro = section?.querySelector<HTMLElement>('.about__intro');
  const bio = section?.querySelector<HTMLElement>('.about__bio');
  if (!section || !intro || !bio) return;
  const measure = () => {
    const s = section.getBoundingClientRect();
    const i = intro.getBoundingClientRect();
    const b = bio.getBoundingClientRect();
    const capOffset = parseFloat(getComputedStyle(intro).fontSize) * 0.108; // topo da maiúscula
    const lastLine = parseFloat(getComputedStyle(bio.lastElementChild as Element).lineHeight) || 0;
    const descentTrim = lastLine * 0.12; // remove o respiro abaixo da última linha
    section.style.setProperty('--text-top', `${i.top - s.top + capOffset}px`);
    section.style.setProperty('--text-h', `${b.bottom - i.top - capOffset - descentTrim}px`);
  };
  new ResizeObserver(measure).observe(section);
  document.fonts?.ready.then(measure);
  measure();
}
