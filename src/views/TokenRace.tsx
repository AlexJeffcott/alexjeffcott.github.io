import type { HTMLAttributes } from 'preact';
import type { Protection, Step } from '../client/token-race/renew.ts';
import type { Strings } from '../strings/types.ts';
import type { Direction } from '../types.ts';

declare module 'preact' {
  namespace JSX {
    interface IntrinsicElements {
      'token-race': HTMLAttributes<HTMLElement> & Record<`data-${string}`, string>;
      'token-race-frame': HTMLAttributes<HTMLElement>;
    }
  }
}

type RaceStrings = Strings['tokenRace'];

const STEPS: Step[] = ['asks', 'holds', 'sends', 'granted', 'repeated', 'refused', 'fresh'];
const PROTECTIONS: Protection[] = ['none', 'lock', 'server'];

function Client({ name, strings }: { name: string; strings: RaceStrings }) {
  return (
    <>
      <p>
        <strong>{name}</strong>
        <span data-state="in">{strings.signedIn}</span>
        <span data-state="out" hidden>
          {strings.signedOut}
        </span>
      </p>
      <ol>
        {STEPS.map((step) => (
          <li key={step} data-step={step} hidden>
            {strings.steps[step]}
          </li>
        ))}
      </ol>
    </>
  );
}

export function TokenRace({ strings, frameHref }: { strings: RaceStrings; frameHref: string }) {
  return (
    <token-race
      hidden
      class="supplemental"
      role="group"
      aria-label={strings.label}
      data-frame={frameHref}
      data-page-out={strings.pageOut}
      data-frame-out={strings.frameOut}
      data-both-in={strings.bothIn}
      data-both-repeated={strings.bothRepeated}
    >
      <p>{strings.intro}</p>
      <div class="controls">
        <fieldset>
          <legend>{strings.protection}</legend>
          {PROTECTIONS.map((protection) => (
            <label key={protection}>
              <input
                type="radio"
                name="token-race-protection"
                value={protection}
                autocomplete="off"
                checked={protection === 'none'}
              />
              {strings.protections[protection]}
            </label>
          ))}
        </fieldset>
        <button type="button">{strings.expire}</button>
      </div>
      <div class="clients">
        <div class="token-client" data-client="page">
          <Client name={strings.page} strings={strings} />
        </div>
        <iframe title={strings.frame}></iframe>
      </div>
      <p role="status"></p>
    </token-race>
  );
}

type FrameProps = {
  lang: string;
  dir: Direction;
  stylesheetHref: string;
  scriptHref: string;
  strings: RaceStrings;
};

export function TokenRaceFramePage(props: FrameProps) {
  return (
    <html lang={props.lang} dir={props.dir}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>{props.strings.frame}</title>
        <link rel="stylesheet" href={props.stylesheetHref} />
        <script type="module" src={props.scriptHref}></script>
      </head>
      <body class="frame-page">
        <token-race-frame>
          <div class="token-client">
            <Client name={props.strings.frame} strings={props.strings} />
          </div>
        </token-race-frame>
      </body>
    </html>
  );
}
