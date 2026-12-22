import { effect, signal } from '@preact/signals-core';
import { startClient } from './client.ts';
import { channelName, writeTokens, type ClientName, type Message } from './messages.ts';
import { TokenServer, type Protection } from './renew.ts';

const SHORTEST_TRIP_MS = 500;
const LONGEST_TRIP_MS = 1200;

const travel = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, SHORTEST_TRIP_MS + Math.random() * (LONGEST_TRIP_MS - SHORTEST_TRIP_MS));
  });

type Results = Partial<Record<ClientName, boolean>>;

export class TokenRace extends HTMLElement {
  #stop: (() => void) | null = null;

  connectedCallback(): void {
    if (this.#stop !== null || !('locks' in navigator)) return;
    const panel = this.querySelector<HTMLElement>('[data-client="page"]');
    const frame = this.querySelector('iframe');
    const button = this.querySelector('button');
    const choices = this.querySelector('fieldset');
    const status = this.querySelector('[role="status"]');
    if (!panel || !frame || !button || !choices || !status) return;

    const id = crypto.randomUUID();
    const server = new TokenServer(() => crypto.randomUUID(), travel);
    const channel = new BroadcastChannel(channelName(id));
    const running = signal(false);
    const protection = signal<Protection>('none');
    const results = signal<Results>({});
    const post = (message: Message) => {
      channel.postMessage(message);
    };

    channel.addEventListener('message', ({ data }: MessageEvent<Message>) => {
      if (data.type === 'ready' && data.client === 'frame') this.hidden = false;
      if (data.type === 'refresh') {
        const { client } = data;
        void server.refresh(data.token, protection.value === 'server').then((answer) => {
          post({ type: 'answer', client, answer });
        });
      }
      if (data.type === 'done') {
        results.value = { ...results.value, [data.client]: data.signedIn };
        running.value = Object.keys(results.value).length < 2;
      }
    });

    const expire = () => {
      if (running.value) return;
      running.value = true;
      results.value = {};
      protection.value = this.#chosen(choices);
      writeTokens({ refresh: server.issue(), expired: true });
      post({ type: 'expired', lock: protection.value === 'lock' });
    };
    button.addEventListener('click', expire);

    const stopClient = startClient(panel, 'page', id);
    const dispose = effect(() => {
      button.setAttribute('aria-disabled', String(running.value));
      status.textContent = this.#outcome(results.value, protection.value);
    });

    frame.src = `${this.dataset.frame ?? ''}#${id}`;

    this.#stop = () => {
      stopClient();
      dispose();
      button.removeEventListener('click', expire);
      channel.close();
      this.hidden = true;
    };
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = null;
  }

  #chosen(choices: HTMLFieldSetElement): Protection {
    const value = choices.querySelector<HTMLInputElement>('input:checked')?.value;
    return value === 'lock' || value === 'server' ? value : 'none';
  }

  #outcome({ page, frame }: Results, protection: Protection): string {
    if (page === undefined || frame === undefined) return '';
    if (!page) return this.dataset.pageOut ?? '';
    if (!frame) return this.dataset.frameOut ?? '';
    return (protection === 'server' ? this.dataset.bothRepeated : this.dataset.bothIn) ?? '';
  }
}

export class TokenRaceFrame extends HTMLElement {
  #stop: (() => void) | null = null;

  connectedCallback(): void {
    const id = location.hash.slice(1);
    if (this.#stop !== null || id === '') return;
    const frame = window.frameElement as HTMLElement | null;
    const observer = new ResizeObserver(() => {
      if (frame !== null) frame.style.blockSize = `${Math.ceil(this.offsetHeight)}px`;
    });
    observer.observe(this);
    const stopClient = startClient(this, 'frame', id);
    this.#stop = () => {
      observer.disconnect();
      stopClient();
    };
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = null;
  }
}

if (!customElements.get('token-race')) customElements.define('token-race', TokenRace);
if (!customElements.get('token-race-frame')) {
  customElements.define('token-race-frame', TokenRaceFrame);
}
