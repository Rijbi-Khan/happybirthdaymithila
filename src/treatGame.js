export function setupTreatGame() {
  const yesBtn = document.getElementById('treat-yes-btn');
  const noBtn = document.getElementById('treat-no-btn');
  const card = document.getElementById('treat-card');
  const step1 = document.getElementById('treat-step-1');
  const step2 = document.getElementById('treat-step-2');

  if (!yesBtn || !noBtn || !card || !step1 || !step2) return;

  let escaped = false;

  const escapeNo = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!escaped) {
      const cardRect = card.getBoundingClientRect();
      const btnRect = noBtn.getBoundingClientRect();
      card.appendChild(noBtn);
      noBtn.style.position = 'absolute';
      noBtn.style.margin = '0';
      noBtn.style.left = `${btnRect.left - cardRect.left}px`;
      noBtn.style.top = `${btnRect.top - cardRect.top}px`;
      noBtn.style.zIndex = '20';
      escaped = true;
    }

    const pad = 16;
    const maxL = Math.max(pad, card.offsetWidth - (noBtn.offsetWidth || 120) - pad);
    const maxT = Math.max(pad, card.offsetHeight - (noBtn.offsetHeight || 44) - pad);

    noBtn.style.transition = 'left 0.14s ease, top 0.14s ease';
    noBtn.style.left = `${pad + Math.random() * (maxL - pad)}px`;
    noBtn.style.top = `${pad + Math.random() * (maxT - pad)}px`;
  };

  ['mouseenter', 'pointerenter', 'touchstart', 'mousedown', 'click'].forEach((evt) => {
    noBtn.addEventListener(evt, escapeNo, { passive: false });
  });

  yesBtn.addEventListener('click', () => {
    step1.classList.add('hidden');
    noBtn.classList.add('hidden');
    step2.classList.remove('hidden');
  });
}
