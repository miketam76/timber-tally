// audio.js - 1800s Timber Tally Sound Effects

class AudioManager {
    constructor() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.audioContext = new AudioCtx();
        this.isMuted = false;
    }

    ensureAudioContext() {
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    playEffect(frequency, durationMs, type = 'triangle', volume = 0.2, delaySec = 0, endFrequency = null) {
        if (this.isMuted) return;

        try {
            this.ensureAudioContext();
            const start = this.audioContext.currentTime + delaySec;
            const end = start + durationMs / 1000;

            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(frequency, start);
            if (endFrequency !== null) {
                osc.frequency.exponentialRampToValueAtTime(endFrequency, end);
            }

            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.linearRampToValueAtTime(volume, start + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, end);

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.onended = () => {
                try {
                    osc.disconnect();
                    gain.disconnect();
                } catch (e) { }
            };

            osc.start(start);
            osc.stop(end + 0.01);
        } catch (e) { }
    }

    // Movement: Crisp wooden gear click
    playSoundMove() {
        this.playEffect(180, 35, 'triangle', 0.07);
    }

    // Rotation: Slightly higher wooden click
    playSoundRotate() {
        this.playEffect(320, 40, 'triangle', 0.08);
    }

    // Lock: Heavy timber thud
    playSoundLock() {
        this.playEffect(135, 130, 'triangle', 0.28, 0, 68);
    }

    // Line Clear: Crosscut saw shimmer
    playSoundLineClear() {
        this.playEffect(660, 160, 'triangle', 0.16, 0, 880);
        this.playEffect(990, 150, 'sine', 0.12, 0.05);
    }

    // Stacker (4 lines): Celebratory steam whistle & chord
    playSoundStacker() {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, i) => {
            this.playEffect(freq, 170, 'triangle', 0.18, i * 0.075);
        });
    }

    // Game Over: Steam whistle powering down
    playSoundGameOver() {
        this.playEffect(420, 950, 'sawtooth', 0.14, 0, 95);
    }

    // Intro contract handshake
    playSoundHandshake() {
        this.playEffect(360, 70, 'triangle', 0.12, 0);
        this.playEffect(520, 95, 'triangle', 0.12, 0.065);
    }

    // Steamboat departure whistle
    playSoundShipment(linesCount = 1) {
        const baseFreq = linesCount >= 3 ? 240 : 290;
        const vol = linesCount >= 3 ? 0.14 : 0.11;
        this.playEffect(baseFreq, 110, 'triangle', vol, 0);
        this.playEffect(baseFreq * 1.25, 130, 'triangle', vol * 0.9, 0.09);
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }
}

const audioManager = new AudioManager();