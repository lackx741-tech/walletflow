// Dev bundle entry — mounts the modal UI on .js-connect, no config baking.
import css from '../../../public/assets/ui.css';
import modalCss from '../../../public/assets/modal.css';
import { attach } from './attach.js';

const style = document.createElement('style');
style.textContent = css + '\n' + modalCss;
document.head.append(style);

attach();
