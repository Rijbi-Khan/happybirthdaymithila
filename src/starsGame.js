const MESSAGES = [
  '⭐ ১. তুই পৃথিবীর সেরা ও সবচেয়ে দুষ্টু ছোট বোন! 😜',
  '🦋 ২. তোর হাসিটা যেন সারাজীবন এমনই উজ্জ্বল থাকে! ✨',
  '⭐ ৩. যতই ঝগড়া করি, তুই আমার কলিজার টুকরা বোন! ❤️',
  '🦋 ৪. পড়াশোনা আর জীবনে অনেক বড় হও — এই দোয়া করি! 🎓',
  '⭐ ৫. তোর সব স্বপ্ন যেন পূরণ হয়, ভাইয়া সবসময় তোর পাশে আছে! 💜✨'
];

export function setupStarsGame() {
  const arena = document.getElementById('sky-arena');
  const countEl = document.getElementById('game-count');
  const listEl = document.getElementById('unlocked-messages');
  if (!arena || !countEl || !listEl) return;

  let unlocked = 0;
  const icons = ['⭐', '🦋', '🌟', '🦋', '✨'];
  const movers = [];

  MESSAGES.forEach((msg, idx) => {
    const btn = document.createElement('button');
    const isButterfly = icons[idx] === '🦋';
    btn.className = `sky-target ${isButterfly ? 'sky-butterfly' : 'sky-star'}`;
    btn.textContent = icons[idx];
    btn.setAttribute('aria-label', `তারা বা প্রজাপতি ${idx + 1}`);
    btn.style.animationDelay = `${(Math.random() * 1.5).toFixed(2)}s`;

    const width = Math.max(260, arena.clientWidth || 600);
    const height = Math.max(200, arena.clientHeight || 360);
    const pad = 16;
    const size = 52;

    const mover = {
      btn,
      isButterfly,
      caught: false,
      x: pad + ((idx + 0.5) / MESSAGES.length) * (width - size - pad * 2),
      y: pad + Math.random() * Math.max(40, height - size - pad * 2),
      vx: (Math.random() > 0.5 ? 1 : -1) * (isButterfly ? 1.5 + Math.random() * 1.0 : 0.7 + Math.random() * 0.7),
      vy: (Math.random() > 0.5 ? 1 : -1) * (isButterfly ? 1.1 + Math.random() * 0.9 : 0.5 + Math.random() * 0.6),
      phase: Math.random() * Math.PI * 2
    };

    btn.style.left = `${mover.x}px`;
    btn.style.top = `${mover.y}px`;

    btn.addEventListener('click', () => {
      if (mover.caught) return;
      mover.caught = true;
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
    movers.push(mover);
  });

  let animId = null;
  const animate = (time) => {
    if (unlocked >= MESSAGES.length) {
      if (animId) cancelAnimationFrame(animId);
      return;
    }

    const maxX = Math.max(40, arena.clientWidth - 56);
    const maxY = Math.max(40, arena.clientHeight - 56);
    const minPos = 12;

    for (const m of movers) {
      if (m.caught) continue;

      if (m.isButterfly) {
        // Gentle wandering curve for natural butterfly flight
        m.phase += 0.035;
        m.x += m.vx + Math.cos(m.phase) * 0.45;
        m.y += m.vy + Math.sin(m.phase * 1.3) * 0.55;
      } else {
        m.x += m.vx;
        m.y += m.vy;
      }

      if (m.x <= minPos) {
        m.x = minPos;
        m.vx = Math.abs(m.vx);
      } else if (m.x >= maxX) {
        m.x = maxX;
        m.vx = -Math.abs(m.vx);
      }

      if (m.y <= minPos) {
        m.y = minPos;
        m.vy = Math.abs(m.vy);
      } else if (m.y >= maxY) {
        m.y = maxY;
        m.vy = -Math.abs(m.vy);
      }

      m.btn.style.left = `${m.x.toFixed(1)}px`;
      m.btn.style.top = `${m.y.toFixed(1)}px`;

      if (m.isButterfly) {
        const tilt = m.vx >= 0 ? 12 : -12;
        const wingBeat = Math.sin(time * 0.018 + m.phase) * 0.14;
        m.btn.style.transform = `rotate(${tilt}deg) scaleX(${(1 - Math.abs(wingBeat)).toFixed(2)})`;
      }
    }

    animId = requestAnimationFrame(animate);
  };

  animId = requestAnimationFrame(animate);
}
