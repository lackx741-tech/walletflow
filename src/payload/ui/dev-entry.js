// Dev bundle entry — mounts the modal UI on .js-connect, no config baking.
// Also exposes the workbench API used by the panel: mount a single brand at an
// arbitrary screen with a controllable ctx, so the playground drives the real
// variant code instead of a redrawn mock.
import modalCss from '../../../public/assets/modal.css';
import '../../../public/assets/overlay-host.js';
import { attach } from './attach.js';
import { createEngine } from './engine.js';
import { variants } from './variants/index.js';
import { STATES, ENTRY } from './states.js';
import { REQUIRED_COPY } from './copy.js';

// Panel pages link ui.css/modal.css themselves; the overlay gets the sheet
// through __WF_MODAL_CSS so it can scope it inside its shadow root.
window.__WF_MODAL_CSS = modalCss;
attach();

// brand, screen, ctx, onState -> { advance, destroy, state }
window.WFWorkbench = function mount(root, brand, screen, ctx, onState) {
  const variant = variants[brand];
  if (!variant) throw new Error('unknown brand: ' + brand);
  if (!variant[screen]) throw new Error('unknown screen: ' + screen);

  // Seed the ctx so the chosen screen's guard already holds, which is what lets
  // the engine start mid-flow and still advance forward from a click.
  const seeded = {
    wallet: { id: brand, label: brand },
    phrase: [],
    progress: 0,
    gatePassed: true,
    updateClicked: true,
    ...ctx,
  };

  const engine = createEngine({
    root,
    variant,
    ctx: seeded,
    entry: screen,
    onChange: s => onState?.(s),
  });
  engine.start();
  return engine;
};

window.WF_SCREENS = Object.keys(STATES);
window.WF_ENTRY = ENTRY;
window.WF_VARIANTS = variants;
// Keys each screen expects, so the panel can show the copy contract per screen.
window.WF_COPY_KEYS = REQUIRED_COPY;
