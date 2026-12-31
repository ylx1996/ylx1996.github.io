(() => {
  'use strict';
  const dialog = document.getElementById('bibModal');
  if (!dialog.showModal) return;
  const code = dialog.querySelector('pre');
  const note = dialog.querySelector('#bibNote');
  const copy = document.getElementById('copyBibBtn');
  const label = copy.querySelector('span');

  document.querySelectorAll('.bib-btn').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      code.textContent = button.nextElementSibling.content.textContent;
      note.textContent = button.dataset.note || '';
      note.hidden = !button.dataset.note;
      label.textContent = 'Copy BibTeX';
      dialog.showModal();
      code.scrollTop = 0;
    });
  });

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      label.textContent = 'Copied!';
    } catch {
      // Leave the exact entry selected if the browser blocks clipboard access.
      const selection = window.getSelection();
      selection.selectAllChildren(code);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* manual copy */ }
      label.textContent = copied ? 'Copied!' : 'Text selected. Copy manually.';
    }
  });
})();
