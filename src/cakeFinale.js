export function setupCakeFinale() {
  const candles = Array.from(document.querySelectorAll('.candle'));
  const celebration = document.getElementById('finale-celebration');
  const instruction = document.getElementById('cake-instruction');
  const restartBtn = document.getElementById('restart-btn');
  const micBtn = document.getElementById('mic-blow-btn');

  let remaining = candles.length;
  let micActive = false;
  let audioCtx = null;
  let micStream = null;

  const extinguishCandle = (candle) => {
    if (!candle || candle.classList.contains('out')) return;
    candle.classList.add('out');
    remaining--;

    if (remaining === 0) {
      if (instruction) instruction.textContent = 'সব মোমবাতি নিভে গেছে! 🎉';
      if (celebration) celebration.classList.remove('hidden');
      if (micBtn) micBtn.classList.add('hidden');
      if (micStream) {
        micStream.getTracks().forEach((t) => t.stop());
      }
    }
  };

  candles.forEach((candle) => {
    candle.addEventListener('click', () => extinguishCandle(candle));
  });

  if (micBtn) {
    micBtn.addEventListener('click', async () => {
      if (micActive) return;
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioCtx();
        const source = audioCtx.createMediaStreamSource(micStream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        micActive = true;
        micBtn.textContent = '💨 এবার মাইকের দিকে ফুঁ দাও!';

        const detectBlow = () => {
          if (remaining === 0) return;
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length;

          // Threshold for blow sound
          if (avg > 45) {
            const litCandle = candles.find((c) => !c.classList.contains('out'));
            if (litCandle) {
              extinguishCandle(litCandle);
              setTimeout(() => {
                if (remaining > 0) requestAnimationFrame(detectBlow);
              }, 350);
              return;
            }
          }
          requestAnimationFrame(detectBlow);
        };

        detectBlow();
      } catch (err) {
        micBtn.textContent = '❌ মাইক পারমিশন পাওয়া যায়নি — ট্যাপ করে নেভাও!';
      }
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => window.location.reload());
  }
}
