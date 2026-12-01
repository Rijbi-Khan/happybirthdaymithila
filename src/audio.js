// Simple procedural Happy Birthday melody using Web Audio API
class BirthdayAudio {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
    this.noteIndex = 0;
    this.notes = [
      [261.63, 0.3], [261.63, 0.3], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
      [261.63, 0.3], [261.63, 0.3], [293.66, 0.5], [261.63, 0.5], [392.00, 0.5], [349.23, 0.9],
      [261.63, 0.3], [261.63, 0.3], [523.25, 0.5], [440.00, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.8],
      [466.16, 0.3], [466.16, 0.3], [440.00, 0.5], [349.23, 0.5], [392.00, 0.5], [349.23, 1.0]
    ];
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  start() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isPlaying = true;
    this.playNext();
  }

  playNext() {
    if (!this.isPlaying) return;
    const [freq, dur] = this.notes[this.noteIndex];
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);

    this.noteIndex = (this.noteIndex + 1) % this.notes.length;
    this.timer = setTimeout(() => this.playNext(), dur * 1000 + 80);
  }

  stop() {
    this.isPlaying = false;
    clearTimeout(this.timer);
  }
}

export const birthdayAudio = new BirthdayAudio();
