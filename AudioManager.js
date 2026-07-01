class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.3; // Global volume
            this.masterGain.connect(this.ctx.destination);
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported in this browser');
        }
    }

    playTone(freq, type, duration, vol) {
        if (!this.initialized) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playJump() {
        if (!this.initialized) return;
        this.playTone(300, 'sine', 0.2, 0.5);
        setTimeout(() => this.playTone(400, 'sine', 0.2, 0.5), 50);
    }
    
    playDoubleJump() {
        if (!this.initialized) return;
        this.playTone(500, 'sine', 0.2, 0.5);
        setTimeout(() => this.playTone(600, 'sine', 0.2, 0.5), 50);
    }

    playHit() {
        if (!this.initialized) return;
        this.playTone(150, 'sawtooth', 0.3, 0.8);
        setTimeout(() => this.playTone(100, 'square', 0.4, 0.5), 100);
    }

    playCoin() {
        if (!this.initialized) return;
        this.playTone(800, 'sine', 0.1, 0.3);
        setTimeout(() => this.playTone(1200, 'sine', 0.3, 0.3), 100);
    }
}
