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
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
    }
  };

  candles.forEach((candle) => {
    candle.addEventListener('click', () => extinguishCandle(candle));
  });

  if (micBtn) {
    micBtn.addEventListener('click', async () => {
      if (micActive) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        micBtn.textContent = '❌ এই ব্রাউজারে মাইক সাপোর্ট নেই — ট্যাপ করে নেভাও!';
        return;
      }

      try {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false
            }
          });
        } catch {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        }

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }

        const source = audioCtx.createMediaStreamSource(micStream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.3;
        source.connect(analyser);

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const timeData = new Uint8Array(analyser.fftSize);
        micActive = true;

        let frameCount = 0;
        let baselineLowSum = 0;
        let baselineRmsSum = 0;
        let baselineLow = 10;
        let baselineRms = 0.015;
        let lastBlowTime = 0;

        const detectBlow = () => {
          if (remaining === 0) return;

          analyser.getByteFrequencyData(freqData);
          analyser.getByteTimeDomainData(timeData);

          const lowBins = Math.min(32, freqData.length);
          let lowSum = 0;
          for (let i = 0; i < lowBins; i++) lowSum += freqData[i];
          const lowAvg = lowSum / lowBins;

          let sumSq = 0;
          let maxDev = 0;
          for (let i = 0; i < timeData.length; i++) {
            const dev = Math.abs(timeData[i] - 128);
            if (dev > maxDev) maxDev = dev;
            const norm = dev / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / timeData.length);

          // Calibrate ambient noise during the first ~15 frames (~250ms)
          if (frameCount < 15) {
            frameCount++;
            baselineLowSum += lowAvg;
            baselineRmsSum += rms;
            if (frameCount === 15) {
              baselineLow = baselineLowSum / 15;
              baselineRms = baselineRmsSum / 15;
            }
            micBtn.textContent = '🎤 মাইক প্রস্তুত হচ্ছে...';
            requestAnimationFrame(detectBlow);
            return;
          }

          // Live visual feedback so user can see mic input level
          const level = Math.min(5, Math.floor((lowAvg / 30) * 5));
          const bars = '█'.repeat(level) + '░'.repeat(5 - level);
          micBtn.textContent = `💨 জোরে ফুঁ দাও! [${bars}]`;

          const now = performance.now();
          const lowThreshold = Math.max(18, baselineLow * 2.1 + 6);
          const rmsThreshold = Math.max(0.032, baselineRms * 2.4 + 0.012);

          if ((lowAvg > lowThreshold || rms > rmsThreshold || maxDev > 18) && now - lastBlowTime > 320) {
            const litCandle = candles.find((c) => !c.classList.contains('out'));
            if (litCandle) {
              lastBlowTime = now;
              extinguishCandle(litCandle);
            }
          }

          if (remaining > 0) {
            requestAnimationFrame(detectBlow);
          }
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
