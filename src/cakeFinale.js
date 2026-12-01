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
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }
        const source = audioCtx.createMediaStreamSource(micStream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.4;
        source.connect(analyser);

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const timeData = new Uint8Array(analyser.fftSize);
        micActive = true;
        micBtn.textContent = '💨 এবার মাইকের দিকে ফুঁ দাও!';

        const detectBlow = () => {
          if (remaining === 0) return;
          analyser.getByteFrequencyData(freqData);
          analyser.getByteTimeDomainData(timeData);

          // Blowing creates strong low-frequency wind noise (first ~24 bins)
          const lowBins = Math.min(24, freqData.length);
          let lowSum = 0;
          for (let i = 0; i < lowBins; i++) lowSum += freqData[i];
          const lowAvg = lowSum / lowBins;

          // Also check peak amplitude in time domain
          let maxDev = 0;
          for (let i = 0; i < timeData.length; i++) {
            const dev = Math.abs(timeData[i] - 128);
            if (dev > maxDev) maxDev = dev;
          }

          if (lowAvg > 32 || maxDev > 28) {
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
