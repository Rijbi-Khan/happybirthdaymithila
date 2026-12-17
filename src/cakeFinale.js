import { birthdayAudio } from './audio.js';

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
      birthdayAudio.setDuck(false);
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
        birthdayAudio.setDuck(true);

        let frameCount = 0;
        let baselineLowSum = 0;
        let baselineRmsSum = 0;
        let baselineLow = 10;
        let baselineRms = 0.015;
        let lastBlowTime = 0;
        let blowFrames = 0;

        const detectBlow = () => {
          if (remaining === 0) return;

          const now = performance.now();
          const elapsed = now - lastBlowTime;

          // Ignore microphone input completely for 2 seconds after extinguishing a candle
          if (lastBlowTime > 0 && elapsed < 2000) {
            blowFrames = 0;
            const waitSec = Math.ceil((2000 - elapsed) / 1000);
            micBtn.textContent = `⏳ ${waitSec} সেকেন্ড পর আবার ফুঁ দাও! (বাকি: ${remaining}টি)`;
            if (remaining > 0) {
              requestAnimationFrame(detectBlow);
            }
            return;
          }

          analyser.getByteFrequencyData(freqData);
          analyser.getByteTimeDomainData(timeData);

          const lowBins = Math.min(32, freqData.length);
          let lowSum = 0;
          for (let i = 0; i < lowBins; i++) lowSum += freqData[i];
          const lowAvg = lowSum / lowBins;

          let sumSq = 0;
          for (let i = 0; i < timeData.length; i++) {
            const norm = (timeData[i] - 128) / 128;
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

          const lowThreshold = Math.max(22, baselineLow * 2.2 + 8);
          const rmsThreshold = Math.max(0.038, baselineRms * 2.5 + 0.015);
          const isBlowing = lowAvg > lowThreshold || rms > rmsThreshold;

          // Live visual feedback
          const level = Math.min(5, Math.floor((lowAvg / 30) * 5));
          const bars = '█'.repeat(level) + '░'.repeat(5 - level);
          micBtn.textContent = `💨 জোরে ফুঁ দাও! (বাকি: ${remaining}টি) [${bars}]`;

          if (isBlowing) {
            blowFrames++;
            // Require ~4 consecutive frames (~65ms) of blowing to extinguish 1 candle
            if (blowFrames >= 4) {
              const litCandle = candles.find((c) => !c.classList.contains('out'));
              if (litCandle) {
                lastBlowTime = now;
                blowFrames = 0;
                extinguishCandle(litCandle);
              }
            }
          } else {
            blowFrames = 0;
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
