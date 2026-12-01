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

document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  setupStarsGame();
  setupPolaroidFlips();
  setupTreatGame();
  setupCakeFinale();

  const audioBtn = document.getElementById('audio-toggle-btn');
  const audioLabel = document.getElementById('audio-label');
  if (audioBtn && audioLabel) {
    audioBtn.addEventListener('click', () => {
      const playing = birthdayAudio.toggle();
      audioLabel.textContent = playing ? 'গান চলছে 🎶' : 'জন্মদিনের গান';
    });
  }
});
