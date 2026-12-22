import { batch, effect, signal } from '@preact/signals-core';
import { channelName, readTokens, writeTokens, type ClientName, type Message } from './messages.ts';
import { renew, renewWithLock, type Answer, type Step } from './renew.ts';

export function startClient(root: HTMLElement, client: ClientName, id: string): () => void {
  const channel = new BroadcastChannel(channelName(id));
  const post = (message: Message) => {
    channel.postMessage(message);
  };
  const steps = signal<readonly Step[]>([]);
  const signedIn = signal(true);
  let settle: ((answer: Answer) => void) | null = null;

  const renewal = {
    read: readTokens,
    write: writeTokens,
    send: (token: string) =>
      new Promise<Answer>((resolve) => {
        settle = resolve;
        post({ type: 'refresh', client, token });
      }),
    report: (step: Step) => {
      steps.value = [...steps.value, step];
    },
  };

  const run = async (lock: boolean) => {
    batch(() => {
      steps.value = [];
      signedIn.value = true;
    });
    signedIn.value = lock
      ? await renewWithLock(renewal, (task) => navigator.locks.request(channelName(id), task))
      : await renew(renewal);
    post({ type: 'done', client, signedIn: signedIn.value });
  };

  channel.addEventListener('message', ({ data }: MessageEvent<Message>) => {
    if (data.type === 'expired') void run(data.lock);
    if (data.type === 'answer' && data.client === client) settle?.(data.answer);
  });

  const dispose = effect(() => {
    for (const item of root.querySelectorAll<HTMLElement>('[data-step]')) {
      item.hidden = !steps.value.some((step) => step === item.dataset.step);
    }
    for (const state of root.querySelectorAll<HTMLElement>('[data-state]')) {
      state.hidden = (state.dataset.state === 'in') !== signedIn.value;
    }
  });

  post({ type: 'ready', client });

  return () => {
    dispose();
    channel.close();
  };
}
