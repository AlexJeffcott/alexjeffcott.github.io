import { effect, signal } from '@preact/signals-core';

type CopyState = 'idle' | 'copied' | 'failed';

export class CopyCode extends HTMLElement {
  readonly #state = signal<CopyState>('idle');
  #button: HTMLButtonElement | null = null;
  #dispose: (() => void) | null = null;

  connectedCallback(): void {
    if (this.#dispose !== null || !navigator.clipboard?.writeText) return;
    const button = this.querySelector('button');
    const status = this.querySelector('[role="status"]');
    if (button === null || status === null) return;
    button.hidden = false;
    button.addEventListener('click', this.#copy);
    this.#button = button;
    this.#dispose = effect(() => {
      const state = this.#state.value;
      status.textContent =
        state === 'copied'
          ? (this.dataset.copied ?? '')
          : state === 'failed'
            ? (this.dataset.failed ?? '')
            : '';
    });
  }

  disconnectedCallback(): void {
    this.#dispose?.();
    this.#dispose = null;
    this.#button?.removeEventListener('click', this.#copy);
    if (this.#button !== null) this.#button.hidden = true;
    this.#button = null;
  }

  readonly #copy = (): void => {
    void this.#write();
  };

  async #write(): Promise<void> {
    this.#state.value = 'idle';
    const text = this.querySelector('code')?.textContent ?? '';
    try {
      await navigator.clipboard.writeText(text);
      this.#state.value = 'copied';
    } catch {
      this.#state.value = 'failed';
    }
  }
}

if (!customElements.get('copy-code')) customElements.define('copy-code', CopyCode);
