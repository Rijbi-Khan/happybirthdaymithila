class BirthdayAudio {
  constructor() {
    this.audio = null;
    this.isPlaying = false;
    this.normalVolume = 0.45;
  }

  init() {
    if (this.audio) return;
    this.audio = new Audio('/audio/bg.mp3');
    this.audio.loop = true;
    this.audio.volume = this.normalVolume;
    this.audio.preload = 'auto';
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
    this.init();
    this.isPlaying = true;
    this.audio.play().catch(() => {
      this.isPlaying = false;
    });
  }

  setDuck(ducked) {
    if (!this.audio) return;
    this.audio.volume = ducked ? 0.08 : this.normalVolume;
  }

  stop() {
    this.isPlaying = false;
    if (this.audio) {
      this.audio.pause();
    }
  }
}

export const birthdayAudio = new BirthdayAudio();
