/* music.js - 1800s Timber Tally Edition (Web Audio Lookahead + Tack Piano Engine) */

class MusicManager {
    constructor() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.audioContext = new AudioCtx();
        this.isMuted = false;
        this.currentTheme = 'morningWhistle';
        this.isPlaying = false;
        this.playbackRate = 1.0;
        this.lastLevel = 1;
        this.masterVolume = 0.22;

        // Master output chain: Filter -> Compressor -> Master Gain -> Destination
        this.masterGain = this.audioContext.createGain();
        this.masterGain.gain.value = this.masterVolume;

        this.compressor = this.audioContext.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-18, this.audioContext.currentTime);
        this.compressor.knee.setValueAtTime(12, this.audioContext.currentTime);
        this.compressor.ratio.setValueAtTime(4, this.audioContext.currentTime);
        this.compressor.attack.setValueAtTime(0.005, this.audioContext.currentTime);
        this.compressor.release.setValueAtTime(0.15, this.audioContext.currentTime);

        this.warmFilter = this.audioContext.createBiquadFilter();
        this.warmFilter.type = 'lowpass';
        this.warmFilter.frequency.setValueAtTime(3400, this.audioContext.currentTime);
        this.warmFilter.Q.setValueAtTime(0.7, this.audioContext.currentTime);

        this.warmFilter.connect(this.compressor);
        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.audioContext.destination);

        // Active voices for immediate stop on pause/mute
        this.activeNodes = new Set();
        this.schedulerTimer = null;
        this.tracks = [];

        // Expanded chromatic note table (C2 to C6)
        this.notes = {
            'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'G2': 98.00, 'A2': 110.00, 'B2': 123.47,
            'C3': 130.81, 'D3': 146.83, 'Eb3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'Ab3': 207.65, 'A3': 220.00, 'Bb3': 233.08, 'B3': 246.94,
            'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'Ab4': 415.30, 'A4': 440.00, 'Bb4': 466.16, 'B4': 493.88,
            'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'Eb5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
            'C6': 1046.50
        };

        this.themes = {
            morningWhistle: { name: '🎹 Morning Whistle', description: 'Early morning Ragtime', bpm: 118 },
            riverJig: { name: '🎻 River Driver Jig', description: 'Energetic 6/8 logging folk', bpm: 132 },
            sawmillScramble: { name: '⚙️ Sawmill Scramble', description: 'Fast Stride Piano', bpm: 148 },
            victory: { name: '🏆 Contract Complete', description: 'Triumphant closing fanfare', bpm: 114 }
        };

        this.themeAliases = {
            woodland: 'morningWhistle',
            zen: 'riverJig',
            celtic: 'sawmillScramble'
        };
    }

    ensureAudioContext() {
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    registerOscillator(osc) {
        this.activeNodes.add(osc);
        osc.onended = () => {
            this.activeNodes.delete(osc);
            try { osc.disconnect(); } catch (e) { }
        };
    }

    // Synthesize period voices scheduled precisely at `startTime`
    scheduleVoice(pitchOrChord, startTime, duration, voice = 'piano', volume = 0.15) {
        if (this.isMuted || !pitchOrChord || pitchOrChord === 'REST') return;

        const pitches = Array.isArray(pitchOrChord) ? pitchOrChord : [pitchOrChord];
        const perNoteScale = pitches.length > 1 ? 0.62 : 1.0;

        pitches.forEach((pitch) => {
            const freq = typeof pitch === 'number' ? pitch : this.notes[pitch];
            if (!freq) return;

            if (voice === 'piano') {
                // Honky-tonk tack piano: detuned triangle + bright sine transient
                this.triggerDetunedPiano(freq, startTime, duration, volume * perNoteScale);
            } else if (voice === 'bass') {
                // Upright / stride bass thump
                this.triggerBass(freq, startTime, duration, volume * perNoteScale);
            } else if (voice === 'fiddle') {
                // Expressive folk fiddle with subtle vibrato
                this.triggerFiddle(freq, startTime, duration, volume * perNoteScale);
            } else {
                // Warm acoustic pluck
                this.triggerPluck(freq, startTime, duration, volume * perNoteScale);
            }
        });
    }

    triggerDetunedPiano(freq, startTime, duration, volume) {
        const detunes = [-6, 6]; // Cents detuning creates classic saloon tack-piano chorus
        const releaseTime = Math.min(duration * 0.95, 0.65);

        detunes.forEach((cents, idx) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.type = idx === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, startTime);
            osc.detune.setValueAtTime(cents, startTime);

            gain.gain.setValueAtTime(0.0001, startTime);
            gain.gain.linearRampToValueAtTime(volume * 0.55, startTime + 0.008);
            gain.gain.exponentialRampToValueAtTime(volume * 0.25, startTime + 0.09);
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + releaseTime);

            osc.connect(gain);
            gain.connect(this.warmFilter);

            osc.start(startTime);
            osc.stop(startTime + releaseTime + 0.02);
            this.registerOscillator(osc);
        });
    }

    triggerBass(freq, startTime, duration, volume) {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * 1.03, startTime);
        osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.03);

        const decay = Math.min(duration * 0.9, 0.45);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(volume * 0.9, startTime + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

        osc.connect(gain);
        gain.connect(this.warmFilter);

        osc.start(startTime);
        osc.stop(startTime + decay + 0.02);
        this.registerOscillator(osc);
    }

    triggerFiddle(freq, startTime, duration, volume) {
        const osc = this.audioContext.createOscillator();
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        const gain = this.audioContext.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, startTime);

        // Gentle folk vibrato
        lfo.frequency.setValueAtTime(5.5, startTime);
        lfoGain.gain.setValueAtTime(3.5, startTime);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        const sustainEnd = Math.max(startTime + 0.04, startTime + duration * 0.88);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(volume * 0.42, startTime + 0.035);
        gain.gain.setValueAtTime(volume * 0.36, sustainEnd);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(this.warmFilter);

        osc.start(startTime);
        lfo.start(startTime);
        osc.stop(startTime + duration + 0.02);
        lfo.stop(startTime + duration + 0.02);
        this.registerOscillator(osc);
        this.registerOscillator(lfo);
    }

    triggerPluck(freq, startTime, duration, volume) {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);

        const decay = Math.min(duration * 0.85, 0.35);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(volume * 0.65, startTime + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

        osc.connect(gain);
        gain.connect(this.warmFilter);

        osc.start(startTime);
        osc.stop(startTime + decay + 0.02);
        this.registerOscillator(osc);
    }

    // --- 1800s MULTI-VOICE ARRANGEMENTS ---

    // 1. Morning Whistle (Syncopated Ragtime in C Major)
    morningWhistleTracks() {
        const lead = [
            // Bar 1-2
            { p: 'E4', d: 0.5 }, { p: 'G4', d: 0.5 }, { p: 'A4', d: 0.5 }, { p: 'C5', d: 0.75 }, { p: 'A4', d: 0.25 }, { p: 'G4', d: 0.5 }, { p: 'E4', d: 1.0 },
            // Bar 3-4
            { p: 'D4', d: 0.5 }, { p: 'F4', d: 0.5 }, { p: 'A4', d: 0.5 }, { p: 'G4', d: 0.75 }, { p: 'E4', d: 0.25 }, { p: 'D4', d: 0.5 }, { p: 'C4', d: 1.0 },
            // Bar 5-6
            { p: 'E4', d: 0.5 }, { p: 'G4', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'D5', d: 0.75 }, { p: 'C5', d: 0.25 }, { p: 'A4', d: 0.5 }, { p: 'G4', d: 1.0 },
            // Bar 7-8
            { p: 'A4', d: 0.5 }, { p: 'G4', d: 0.5 }, { p: 'E4', d: 0.5 }, { p: 'D4', d: 0.5 }, { p: 'E4', d: 0.5 }, { p: 'D4', d: 0.5 }, { p: 'C4', d: 1.0 }
        ];

        // Classic ragtime stride: Bass on 1 & 3, Chord on 2 & 4
        const stride = [
            { p: 'C3', d: 1, v: 'bass', vol: 0.24 }, { p: ['E3', 'G3', 'C4'], d: 1, v: 'piano', vol: 0.11 },
            { p: 'G2', d: 1, v: 'bass', vol: 0.22 }, { p: ['E3', 'G3', 'C4'], d: 1, v: 'piano', vol: 0.11 },
            { p: 'F2', d: 1, v: 'bass', vol: 0.24 }, { p: ['F3', 'A3', 'C4'], d: 1, v: 'piano', vol: 0.11 },
            { p: 'G2', d: 1, v: 'bass', vol: 0.22 }, { p: ['D3', 'G3', 'B3'], d: 1, v: 'piano', vol: 0.11 },
            { p: 'C3', d: 1, v: 'bass', vol: 0.24 }, { p: ['E3', 'G3', 'C4'], d: 1, v: 'piano', vol: 0.11 },
            { p: 'A2', d: 1, v: 'bass', vol: 0.22 }, { p: ['E3', 'A3', 'C4'], d: 1, v: 'piano', vol: 0.11 },
            { p: 'D3', d: 1, v: 'bass', vol: 0.22 }, { p: 'G2', d: 1, v: 'bass', vol: 0.22 },
            { p: 'C3', d: 1, v: 'bass', vol: 0.24 }, { p: ['E3', 'G3', 'C4'], d: 1, v: 'piano', vol: 0.12 }
        ];

        return [
            { notes: lead, voice: 'piano', volume: 0.22 },
            { notes: stride, voice: 'bass', volume: 0.18 }
        ];
    }

    // 2. River Driver Jig (Lively 6/8 Logging Folk in G Major)
    riverJigTracks() {
        const fiddle = [
            // Jig triplets (0.5 beat each = 3 beats per bar)
            { p: 'G4', d: 0.5 }, { p: 'A4', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'D5', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'G4', d: 0.5 },
            { p: 'A4', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'E5', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'A4', d: 0.5 },
            { p: 'B4', d: 0.5 }, { p: 'D5', d: 0.5 }, { p: 'G5', d: 0.5 }, { p: 'F#5', d: 0.5 }, { p: 'E5', d: 0.5 }, { p: 'D5', d: 0.5 },
            { p: 'B4', d: 0.5 }, { p: 'A4', d: 0.5 }, { p: 'G4', d: 0.5 }, { p: 'A4', d: 1.0 }, { p: 'G4', d: 0.5 },

            { p: 'D5', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'G4', d: 0.5 }, { p: 'E5', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'A4', d: 0.5 },
            { p: 'D5', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'G4', d: 0.5 }, { p: 'A4', d: 0.5 }, { p: 'F#4', d: 0.5 }, { p: 'D4', d: 0.5 },
            { p: 'G4', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'D5', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'A4', d: 0.5 }, { p: 'F#4', d: 0.5 },
            { p: 'G4', d: 1.5 }, { p: 'G4', d: 1.5 }
        ];

        const accompaniment = [
            { p: 'G2', d: 1.5, v: 'bass', vol: 0.22 }, { p: ['D3', 'G3', 'B3'], d: 1.5, v: 'pluck', vol: 0.13 },
            { p: 'C3', d: 1.5, v: 'bass', vol: 0.22 }, { p: ['E3', 'G3', 'C4'], d: 1.5, v: 'pluck', vol: 0.13 },
            { p: 'G2', d: 1.5, v: 'bass', vol: 0.22 }, { p: ['D3', 'G3', 'B3'], d: 1.5, v: 'pluck', vol: 0.13 },
            { p: 'D3', d: 1.5, v: 'bass', vol: 0.22 }, { p: ['D3', 'F#3', 'A3'], d: 1.5, v: 'pluck', vol: 0.13 },
            { p: 'G2', d: 1.5, v: 'bass', vol: 0.22 }, { p: 'C3', d: 1.5, v: 'bass', vol: 0.22 },
            { p: 'G2', d: 1.5, v: 'bass', vol: 0.22 }, { p: 'D3', d: 1.5, v: 'bass', vol: 0.22 },
            { p: 'G2', d: 1.5, v: 'bass', vol: 0.22 }, { p: 'D3', d: 1.5, v: 'bass', vol: 0.22 },
            { p: 'G2', d: 1.5, v: 'bass', vol: 0.24 }, { p: ['D3', 'G3', 'B3'], d: 1.5, v: 'pluck', vol: 0.14 }
        ];

        return [
            { notes: fiddle, voice: 'fiddle', volume: 0.18 },
            { notes: accompaniment, voice: 'bass', volume: 0.18 }
        ];
    }

    // 3. Sawmill Scramble (Fast Industrial Stride in A Minor / C Major)
    sawmillScrambleTracks() {
        const lead = [
            { p: 'A4', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'E5', d: 0.5 }, { p: 'A5', d: 0.5 },
            { p: 'G5', d: 0.5 }, { p: 'E5', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'A4', d: 0.5 },
            { p: 'F4', d: 0.5 }, { p: 'A4', d: 0.5 }, { p: 'D5', d: 0.5 }, { p: 'F5', d: 0.5 },
            { p: 'E5', d: 0.5 }, { p: 'D5', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'B4', d: 0.5 },
            { p: 'C5', d: 0.5 }, { p: 'E5', d: 0.5 }, { p: 'G5', d: 0.5 }, { p: 'E5', d: 0.5 },
            { p: 'D5', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'G4', d: 0.5 }, { p: 'E4', d: 0.5 },
            { p: 'A4', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'E5', d: 0.5 },
            { p: 'D5', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'A4', d: 1.0 }
        ];

        const bass = [
            { p: 'A2', d: 0.5, v: 'bass', vol: 0.25 }, { p: ['C3', 'E3', 'A3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'E2', d: 0.5, v: 'bass', vol: 0.23 }, { p: ['C3', 'E3', 'A3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'A2', d: 0.5, v: 'bass', vol: 0.25 }, { p: ['C3', 'E3', 'A3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'E2', d: 0.5, v: 'bass', vol: 0.23 }, { p: ['C3', 'E3', 'A3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'D2', d: 0.5, v: 'bass', vol: 0.25 }, { p: ['D3', 'F3', 'A3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'A2', d: 0.5, v: 'bass', vol: 0.23 }, { p: ['D3', 'F3', 'A3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'E2', d: 0.5, v: 'bass', vol: 0.25 }, { p: ['E3', 'Ab3', 'B3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'E2', d: 0.5, v: 'bass', vol: 0.23 }, { p: ['E3', 'Ab3', 'B3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'C3', d: 0.5, v: 'bass', vol: 0.25 }, { p: ['E3', 'G3', 'C4'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'G2', d: 0.5, v: 'bass', vol: 0.23 }, { p: ['E3', 'G3', 'C4'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'G2', d: 0.5, v: 'bass', vol: 0.25 }, { p: ['D3', 'G3', 'B3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'D2', d: 0.5, v: 'bass', vol: 0.23 }, { p: ['D3', 'G3', 'B3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'A2', d: 0.5, v: 'bass', vol: 0.25 }, { p: ['C3', 'E3', 'A3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'E2', d: 0.5, v: 'bass', vol: 0.23 }, { p: ['E3', 'Ab3', 'B3'], d: 0.5, v: 'piano', vol: 0.12 },
            { p: 'A2', d: 1.0, v: 'bass', vol: 0.26 }, { p: ['A2', 'E3', 'A3'], d: 1.0, v: 'piano', vol: 0.14 }
        ];

        return [
            { notes: lead, voice: 'piano', volume: 0.22 },
            { notes: bass, voice: 'bass', volume: 0.20 }
        ];
    }

    // 4. Victory Fanfare
    victoryTracks() {
        const lead = [
            { p: 'C4', d: 0.5 }, { p: 'E4', d: 0.5 }, { p: 'G4', d: 0.5 }, { p: 'C5', d: 1.5 },
            { p: 'A4', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'D5', d: 0.5 }, { p: 'E5', d: 1.5 },
            { p: 'D5', d: 0.5 }, { p: 'C5', d: 0.5 }, { p: 'B4', d: 0.5 }, { p: 'C5', d: 2.5 }
        ];
        const bass = [
            { p: 'C3', d: 1.5, v: 'bass', vol: 0.22 }, { p: ['E3', 'G3', 'C4'], d: 1.5, v: 'piano', vol: 0.14 },
            { p: 'F2', d: 1.5, v: 'bass', vol: 0.22 }, { p: ['F3', 'A3', 'C4'], d: 1.5, v: 'piano', vol: 0.14 },
            { p: 'G2', d: 1.5, v: 'bass', vol: 0.22 }, { p: ['C3', 'E3', 'G3', 'C4'], d: 2.5, v: 'piano', vol: 0.16 }
        ];
        return [
            { notes: lead, voice: 'piano', volume: 0.24 },
            { notes: bass, voice: 'bass', volume: 0.20 }
        ];
    }

    resolveTheme(theme) {
        if (this.themes[theme]) return theme;
        return this.themeAliases[theme] || null;
    }

    playTheme(theme) {
        const resolvedTheme = this.resolveTheme(theme);
        if (!resolvedTheme) return;

        this.ensureAudioContext();
        this.stopAll();

        this.currentTheme = resolvedTheme;
        if (this.isMuted) return;

        this.isPlaying = true;
        const themeConfig = this.themes[resolvedTheme];
        const baseBpm = themeConfig.bpm || 120;

        let trackDefs = [];
        if (resolvedTheme === 'morningWhistle') trackDefs = this.morningWhistleTracks();
        else if (resolvedTheme === 'riverJig') trackDefs = this.riverJigTracks();
        else if (resolvedTheme === 'sawmillScramble') trackDefs = this.sawmillScrambleTracks();
        else if (resolvedTheme === 'victory') trackDefs = this.victoryTracks();

        const startTime = this.audioContext.currentTime + 0.04;
        this.tracks = trackDefs.map((def) => ({
            notes: def.notes,
            defaultVoice: def.voice,
            defaultVolume: def.volume,
            index: 0,
            nextNoteTime: startTime,
            bpm: baseBpm
        }));

        // Lookahead scheduler: schedules 180ms ahead every 45ms using hardware clock
        this.schedulerTimer = setInterval(() => this.schedulerTick(), 45);
        this.schedulerTick();
    }

    schedulerTick() {
        if (!this.isPlaying || this.isMuted) return;

        const lookahead = 0.18; // seconds
        const horizon = this.audioContext.currentTime + lookahead;

        for (const track of this.tracks) {
            const beatSeconds = 60 / (track.bpm * this.playbackRate);

            while (track.nextNoteTime < horizon) {
                const step = track.notes[track.index];
                const durationSec = step.d * beatSeconds;

                this.scheduleVoice(
                    step.p,
                    track.nextNoteTime,
                    durationSec,
                    step.v || track.defaultVoice,
                    step.vol !== undefined ? step.vol : track.defaultVolume
                );

                track.nextNoteTime += durationSec;
                track.index = (track.index + 1) % track.notes.length;
            }
        }
    }

    stopAll() {
        this.isPlaying = false;
        if (this.schedulerTimer !== null) {
            clearInterval(this.schedulerTimer);
            this.schedulerTimer = null;
        }
        this.tracks = [];

        const now = this.audioContext.currentTime;
        this.activeNodes.forEach((node) => {
            try {
                node.stop(now);
                node.disconnect();
            } catch (e) { }
        });
        this.activeNodes.clear();
    }

    pauseMusic() {
        this.stopAll();
    }

    resumeMusic() {
        if (this.isMuted) return;
        this.playTheme(this.currentTheme);
    }

    toggleMute(nextState) {
        this.isMuted = typeof nextState === 'boolean' ? nextState : !this.isMuted;
        if (this.isMuted) {
            this.stopAll();
        }
        return this.isMuted;
    }

    setDifficulty(level) {
        if (level === this.lastLevel) return;
        this.lastLevel = level;
        this.playbackRate = Math.min(1 + ((level - 1) * 0.045), 1.45);
    }
}

const musicManager = new MusicManager();