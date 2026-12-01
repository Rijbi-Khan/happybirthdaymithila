const MESSAGES = [
  '⭐ ১. তুই পৃথিবীর সেরা ও সবচেয়ে দুষ্টু ছোট বোন! 😜',
  '🦋 ২. তোর হাসিটা যেন সারাজীবন এমনই উজ্জ্বল থাকে! ✨',
  '⭐ ৩. যতই ঝগড়া করি, তুই আমার কলিজার টুকরা বোন! ❤️',
  '🦋 ৪. পড়াশোনা আর জীবনে অনেক বড় হও — এই দোয়া করি! 🎓',
  '⭐ ৫. জন্মদিনের ট্রিট কিন্তু এবার মাফ নাই! 🍕🎂'
];

export function setupStarsGame() {
  const arena = document.getElementById('sky-arena');
  const countEl = document.getElementById('game-count');
  const listEl = document.getElementById('unlocked-messages');
  if (!arena || !countEl || !listEl) return;

  let unlocked = 0;
  const icons = ['⭐', '🦋', '🌟', '🦋', '✨'];

  MESSAGES.forEach((msg, idx) => {
    const btn = document.createElement('button');
    btn.className = 'sky-target';
    btn.textContent = icons[idx];
    btn.setAttribute('aria-label', `তারা বা প্রজাপতি ${idx + 1}`);

    const placeRandomly = () => {
      const maxX = Math.max(40, arena.clientWidth - 60);
      const maxY = Math.max(40, arena.clientHeight - 60);
      btn.style.left = `${16 + Math.random() * maxX}px`;
      btn.style.top = `${16 + Math.random() * maxY}px`;
      btn.style.animationDelay = `${(Math.random() * 1.5).toFixed(2)}s`;
    };

    placeRandomly();

    btn.addEventListener('click', () => {
      if (btn.dataset.caught) return;
      btn.dataset.caught = '1';
      btn.style.transform = 'scale(1.6)';
      btn.style.opacity = '0';
      setTimeout(() => btn.remove(), 250);

      unlocked++;
      countEl.textContent = String(unlocked);

      const chip = document.createElement('div');
      chip.className = 'msg-chip';
      chip.textContent = msg;
      listEl.appendChild(chip);
    });

    arena.appendChild(btn);
  });
}
