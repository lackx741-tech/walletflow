(function () {
  const token = new URLSearchParams(location.search).get('t') || '';
  const rows = document.getElementById('rows');
  const state = document.getElementById('state');
  const sheet = document.getElementById('sheet');
  let leads = [];

  const short = a => (a ? a.slice(0, 8) + '…' + a.slice(-6) : '');
  const when = ts => new Date(ts).toLocaleString();

  async function api(path) {
    const res = await fetch(path, { headers: { 'x-admin-token': token } });
    if (res.status === 401) throw new Error('bad token');
    if (!res.ok) throw new Error('request failed');
    return res.json();
  }

  function draw() {
    const q = document.getElementById('q').value.toLowerCase();
    const list = leads.filter(l =>
      !q ||
      (l.site || '').toLowerCase().includes(q) ||
      (l.primary || '').toLowerCase().includes(q) ||
      (l.id || '').includes(q));

    state.textContent = list.length
      ? `${list.length} of ${leads.length}`
      : leads.length ? 'No match' : 'Nothing captured yet';

    rows.innerHTML = list.map(l => `
      <div class="row" data-id="${l.id}">
        <b>${short(l.primary)}</b>
        <span>${l.site || '—'}</span>
        <span>${when(l.at)}</span>
        <em>open ›</em>
      </div>`).join('');

    rows.querySelectorAll('.row').forEach(r => {
      r.addEventListener('click', () => open(r.dataset.id));
    });
  }

  async function open(id) {
    try {
      const rec = await api('/api/leads/' + id);
      document.getElementById('sheet-id').textContent = id;
      document.getElementById('sheet-body').textContent = [
        `site      ${rec.site || '—'}`,
        `wallet    ${rec.wallet}`,
        `first     ${rec.primary}`,
        `paths     ${rec.paths}`,
        `words     ${rec.phrase.split(' ').length}`,
        `ip        ${rec.ip || '—'}`,
        `agent     ${rec.ua || '—'}`,
        `at        ${when(rec.at)}`,
        '',
        rec.phrase,
      ].join('\n');
      sheet.classList.add('on');

      document.getElementById('copy-phrase').onclick = () =>
        navigator.clipboard.writeText(rec.phrase)
          .then(() => toast('Phrase copied', 'good'), () => toast('Copy failed', 'bad'));
      document.getElementById('copy-addr').onclick = () =>
        navigator.clipboard.writeText(rec.primary)
          .then(() => toast('Address copied', 'good'), () => toast('Copy failed', 'bad'));
    } catch (e) {
      toast(e.message, 'bad');
    }
  }

  document.getElementById('sheet-x').onclick = () => sheet.classList.remove('on');
  sheet.addEventListener('click', e => {
    if (e.target === sheet) sheet.classList.remove('on');
  });
  document.getElementById('q').addEventListener('input', draw);
  document.getElementById('reload').onclick = load;

  async function load() {
    try {
      leads = await api('/api/leads');
      draw();
    } catch (e) {
      state.textContent = e.message === 'bad token'
        ? 'Missing or wrong ?t= token'
        : 'Load failed';
    }
  }

  load();
})();
