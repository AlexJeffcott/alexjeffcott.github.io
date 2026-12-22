import { effect, signal } from '@preact/signals-core';

const SETTLED_AFTER_MS = 100;

export class SlideShow extends HTMLElement {
  readonly #current = signal(0);
  #track: HTMLElement | null = null;
  #controls: HTMLElement | null = null;
  #settling: ReturnType<typeof setTimeout> | undefined;
  #dispose: (() => void) | null = null;

  connectedCallback(): void {
    if (this.#dispose !== null) return;
    const track = this.querySelector<HTMLElement>('.slides');
    const controls = this.querySelector<HTMLElement>('.slide-controls');
    const status = this.querySelector('[role="status"]');
    if (track === null || controls === null || status === null) return;
    this.#track = track;
    this.#controls = controls;
    this.#current.value = this.#nearest();
    this.#dispose = effect(() => {
      const current = this.#current.value;
      status.textContent =
        track.children[current]?.querySelector('figcaption')?.textContent?.trim() ?? '';
      for (const button of controls.querySelectorAll('button')) {
        const target = current + Number(button.dataset.step);
        button.setAttribute('aria-disabled', String(track.children[target] === undefined));
      }
    });
    controls.addEventListener('click', this.#move);
    track.addEventListener('scroll', this.#settle, { passive: true });
    controls.hidden = false;
  }

  disconnectedCallback(): void {
    clearTimeout(this.#settling);
    this.#dispose?.();
    this.#dispose = null;
    this.#controls?.removeEventListener('click', this.#move);
    this.#track?.removeEventListener('scroll', this.#settle);
    if (this.#controls !== null) this.#controls.hidden = true;
    this.#controls = null;
    this.#track = null;
  }

  readonly #move = (event: Event): void => {
    const button = event.target instanceof Element ? event.target.closest('button') : null;
    if (button === null) return;
    const target = this.#current.value + Number(button.dataset.step);
    const track = this.#track;
    const slide = track?.children[target];
    if (track === null || slide === undefined) return;
    this.#current.value = target;
    track.scrollTo({ left: track.scrollLeft + this.#distance(slide) });
  };

  readonly #settle = (): void => {
    clearTimeout(this.#settling);
    this.#settling = setTimeout(() => {
      this.#current.value = this.#nearest();
    }, SETTLED_AFTER_MS);
  };

  #distance(slide: Element): number {
    const start = this.#track?.getBoundingClientRect().left ?? 0;
    return slide.getBoundingClientRect().left - start;
  }

  #nearest(): number {
    const distances = [...(this.#track?.children ?? [])].map((slide) =>
      Math.abs(this.#distance(slide)),
    );
    return Math.max(0, distances.indexOf(Math.min(...distances)));
  }
}

if (!customElements.get('slide-show')) customElements.define('slide-show', SlideShow);
