export function setupCakeFinale() {
  const candles = document.querySelectorAll('.candle');
  const celebration = document.getElementById('finale-celebration');
  const instruction = document.getElementById('cake-instruction');
  const restartBtn = document.getElementById('restart-btn');

  let remaining = candles.length;

  candles.forEach((candle) => {
    candle.addEventListener('click', () => {
      if (candle.classList.contains('out')) return;
      candle.classList.add('out');
      remaining--;

      if (remaining === 0) {
        if (instruction) instruction.textContent = 'সব মোমবাতি নিভে গেছে! 🎉';
        if (celebration) celebration.classList.remove('hidden');
      }
    });
  });

  if (restartBtn) {
    restartBtn.addEventListener('click', () => window.location.reload());
  }
}
