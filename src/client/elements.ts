import './copy-code.ts';
import './slide-show.ts';
import './token-race/elements.ts';
import { startServiceWorkerAfterLoad } from './service-worker.ts';
import { addSpeculationRules } from './speculation-rules.ts';

addSpeculationRules(document);
startServiceWorkerAfterLoad(window);
