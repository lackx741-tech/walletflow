export function createModal(): HTMLElement {
  const root = document.createElement('div');
  root.id = 'wc-drain';
  root.innerHTML = `
    <div class="scrim"></div>
    <div class="modal">
      <div class="screen active" id="wc-main">
        <div class="header">
          <span class="title">Connect wallet</span>
          <button class="btn" onclick="window.__wcd.close()">×</button>
        </div>
        <div id="wc-main-list"></div>
        <div class="footer">WalletConnect-style interface</div>
      </div>
    </div>
  `;
  document.body.appendChild(root);
  return root;
}

export function openModal() {
  const root = document.getElementById('wc-drain');
  if (root) root.classList.add('on');
}

export function closeModal() {
  const root = document.getElementById('wc-drain');
  if (root) root.classList.remove('on');
}
