import { birthdayAudio } from './audio.js';
import { setupStarsGame } from './starsGame.js';
import { setupTreatGame } from './treatGame.js';
import { setupCakeFinale } from './cakeFinale.js';

function initStarfield() {
  const canvas = document.getElementById('starfield-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const stars = Array.from({ length: 90 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.8 + 0.4,
    a: Math.random(),
    da: (Math.random() - 0.5) * 0.02
  }));

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      s.a = Math.max(0.15, Math.min(1, s.a + s.da));
      if (s.a <= 0.15 || s.a >= 1) s.da *= -1;
      ctx.fillStyle = `rgba(255, 235, 190, ${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  draw();
}

function setupPolaroidFlips() {
  document.querySelectorAll('.polaroid-card').forEach((card) => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });
}

function setupPresentReveal() {
  const card = document.getElementById('present-reveal-card');
  const mystery = document.getElementById('present-mystery');
  const unlocked = document.getElementById('present-unlocked');
  if (!card || !mystery || !unlocked) return;

  const reveal = () => {
    if (card.dataset.revealed) return;
    card.dataset.revealed = '1';
    card.classList.add('revealed');
    mystery.classList.add('hidden');
    unlocked.classList.remove('hidden');

    const sparkles = ['✨', '👑', '💜', '🎉', '🌟'];
    for (let i = 0; i < 12; i++) {
      const sp = document.createElement('span');
      sp.className = 'reveal-sparkle';
      sp.textContent = sparkles[i % sparkles.length];
      sp.style.left = `${10 + Math.random() * 80}%`;
      sp.style.top = `${15 + Math.random() * 70}%`;
      sp.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
      card.appendChild(sp);
      setTimeout(() => sp.remove(), 1200);
    }
  };

  card.addEventListener('click', reveal);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      reveal();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  setupStarsGame();
  setupPolaroidFlips();
  setupPresentReveal();
  setupTreatGame();
  setupCakeFinale();

  const audioBtn = document.getElementById('audio-toggle-btn');
  const audioLabel = document.getElementById('audio-label');
  if (audioBtn && audioLabel) {
    let userToggled = false;
    audioBtn.addEventListener('click', () => {
      userToggled = true;
      const playing = birthdayAudio.toggle();
      audioLabel.textContent = playing ? 'গান চলছে 🎶' : 'জন্মদিনের গান';
    });

    // Try playing immediately on page load; fallback to first interaction if browser blocks autoplay
    birthdayAudio.start();
    if (birthdayAudio.isPlaying) {
      audioLabel.textContent = 'গান চলছে 🎶';
    }

    // Auto-start music on first user interaction anywhere on the page
    const autoStartOnInteraction = () => {
      if (!userToggled && !birthdayAudio.isPlaying) {
        birthdayAudio.start();
        audioLabel.textContent = 'গান চলছে 🎶';
      }
      document.removeEventListener('click', autoStartOnInteraction);
      document.removeEventListener('touchstart', autoStartOnInteraction);
    };
    document.addEventListener('click', autoStartOnInteraction, { once: true });
    document.addEventListener('touchstart', autoStartOnInteraction, { once: true });
  }
});
