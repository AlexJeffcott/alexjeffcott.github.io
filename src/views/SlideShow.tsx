import type { ComponentChildren, HTMLAttributes } from 'preact';
import type { Strings } from '../strings/types.ts';

declare module 'preact' {
  namespace JSX {
    interface IntrinsicElements {
      'slide-show': HTMLAttributes<HTMLElement>;
    }
  }
}

type Props = { label: string; strings: Strings['slideShow']; children?: ComponentChildren };

function Arrow({ points }: { points: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <polyline points={points} fill="none" stroke="currentColor" stroke-width="2" />
    </svg>
  );
}

export function SlideShow({ label, strings, children }: Props) {
  return (
    <slide-show>
      <div class="slide-controls" hidden>
        <button type="button" data-step="-1" aria-label={strings.previous}>
          <Arrow points="15 5 8 12 15 19" />
        </button>
        <span role="status"></span>
        <button type="button" data-step="1" aria-label={strings.next}>
          <Arrow points="9 5 16 12 9 19" />
        </button>
      </div>
      <div class="slides" role="region" aria-label={label} tabindex={0}>
        {children}
      </div>
    </slide-show>
  );
}
