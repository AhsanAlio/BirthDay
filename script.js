// Global Audio Context and Synth Variables
let audioCtx = null;
let masterGain = null;
let activeSynth = null;

// Audio Frequency Map
const noteMap = {
    'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
    'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'Bb4': 466.16, 'B4': 493.88,
    'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
    'C6': 1046.50
};
function noteToFreq(note) {
    return noteMap[note] || 440;
}

// Procedural Pluck Synth Voice
function playPluck(note, time, duration = 0.8, volume = 0.22) {
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gainNode = audioCtx.createGain();

    // Sweet triangle oscillator for warm music box sound
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(noteToFreq(note), time);

    // Sweep lowpass filter frequency for nice pluck response
    filter.type = 'lowpass';
    filter.Q.value = 1.5;
    filter.frequency.setValueAtTime(1200, time);
    filter.frequency.exponentialRampToValueAtTime(150, time + duration);

    // Volume envelope
    gainNode.gain.setValueAtTime(0.001, time);
    gainNode.gain.linearRampToValueAtTime(volume, time + 0.03); // rapid pluck attack
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(masterGain);

    osc.start(time);
    osc.stop(time + duration);
}

// Romance Chord/Melody Loop Setup (32 step progression, tempo = 110bpm)
const romanceNotes = [
    // Fmaj7 chord
    { bass: 'F3', chord: ['A3', 'C4', 'E4'], melody: 'F4' }, // Step 0
    { melody: 'A4' }, // Step 1
    { melody: 'C5' }, // Step 2
    { melody: 'E5' }, // Step 3
    { melody: 'C5' }, // Step 4
    { melody: 'A4' }, // Step 5
    { melody: 'E5' }, // Step 6
    { melody: 'C5' }, // Step 7

    // G6 chord
    { bass: 'G3', chord: ['B3', 'D4', 'E4'], melody: 'G4' }, // Step 8
    { melody: 'B4' }, // Step 9
    { melody: 'D5' }, // Step 10
    { melody: 'G5' }, // Step 11
    { melody: 'D5' }, // Step 12
    { melody: 'B4' }, // Step 13
    { melody: 'G5' }, // Step 14
    { melody: 'D5' }, // Step 15

    // Em7 chord
    { bass: 'E3', chord: ['G3', 'B3', 'D4'], melody: 'E4' }, // Step 16
    { melody: 'G4' }, // Step 17
    { melody: 'B4' }, // Step 18
    { melody: 'D5' }, // Step 19
    { melody: 'B4' }, // Step 20
    { melody: 'G4' }, // Step 21
    { melody: 'D5' }, // Step 22
    { melody: 'B4' }, // Step 23

    // Am7 chord
    { bass: 'A3', chord: ['C4', 'E4', 'G4'], melody: 'A4' }, // Step 24
    { melody: 'C5' }, // Step 25
    { melody: 'E5' }, // Step 26
    { melody: 'A5' }, // Step 27
    { melody: 'E5' }, // Step 28
    { melody: 'C5' }, // Step 29
    { melody: 'A5' }, // Step 30
    { melody: 'E5' }  // Step 31
];

// Happy Birthday Melody (48 Steps, Tempo = 130bpm)
const birthdayMelody = {
    0: 'C4', 1: 'C4', 2: 'D4', 4: 'C4', 6: 'F4', 8: 'E4',
    12: 'C4', 13: 'C4', 14: 'D4', 16: 'C4', 18: 'G4', 20: 'F4',
    24: 'C4', 25: 'C4', 26: 'C5', 28: 'A4', 30: 'F4', 32: 'E4', 34: 'D4',
    38: 'Bb4', 39: 'Bb4', 40: 'A4', 42: 'F4', 44: 'G4', 46: 'F4'
};

const birthdayChords = {
    0: ['F3', 'A3', 'C4'],
    8: ['C3', 'E3', 'G3'],
    20: ['F3', 'A3', 'C4'],
    26: ['F3', 'A3', 'C4'],
    30: ['A#3', 'D4', 'F4'], // Bb major
    34: ['F3', 'A3', 'C4'],
    40: ['C3', 'E3', 'G3'],
    44: ['F3', 'A3', 'C4']
};

class LoveSynth {
    constructor() {
        this.isPlaying = false;
        this.currentStep = 0;
        this.track = 'romance'; // 'romance' or 'birthday'
        this.tempo = 110;
        this.stepDuration = 60 / this.tempo / 2; // eighth notes
        this.nextStepTime = 0;
        this.timerId = null;
        this.visualizerBars = document.querySelectorAll('.sound-wave .bar');
    }

    init() {
        if (audioCtx) return;
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.18, audioCtx.currentTime); // Standard volume
        masterGain.connect(audioCtx.destination);
    }

    start() {
        this.init();
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        if (this.isPlaying) return;

        this.isPlaying = true;
        this.nextStepTime = audioCtx.currentTime;

        document.querySelector('.sound-wave').classList.add('playing');
        document.getElementById('music-toggle').querySelector('.icon-play').classList.add('hidden');
        document.getElementById('music-toggle').querySelector('.icon-pause').classList.remove('hidden');

        this.tick();
    }

    stop() {
        this.isPlaying = false;
        clearTimeout(this.timerId);

        document.querySelector('.sound-wave').classList.remove('playing');
        document.getElementById('music-toggle').querySelector('.icon-play').classList.remove('hidden');
        document.getElementById('music-toggle').querySelector('.icon-pause').classList.add('hidden');

        // Reset visualizer bars height
        this.visualizerBars.forEach(bar => bar.style.height = '2px');
    }

    toggle() {
        if (this.isPlaying) {
            this.stop();
        } else {
            this.start();
        }
    }

    setTrack(trackName) {
        this.track = trackName;
        this.currentStep = 0;
        if (audioCtx) {
            this.nextStepTime = audioCtx.currentTime;
        }

        const trackInfo = document.querySelector('.track-info');
        if (trackName === 'romance') {
            trackInfo.textContent = 'Dreamy Romance Synth';
            this.tempo = 110;
            this.stepDuration = 60 / this.tempo / 2;
        } else {
            trackInfo.textContent = 'Happy Birthday Synth 🎂';
            this.tempo = 125;
            this.stepDuration = 60 / this.tempo / 2;
        }
    }

    tick() {
        if (!this.isPlaying) return;

        const currentTime = audioCtx.currentTime;

        const maxSteps = this.track === 'romance' ? 32 : 48;

        while (this.nextStepTime < currentTime + 0.1) {
            this.scheduleStep(this.currentStep, this.nextStepTime);

            // Advance steps
            this.nextStepTime += this.stepDuration;
            this.currentStep = (this.currentStep + 1) % maxSteps;
        }

        // Animate visualizer bars in sync
        this.visualizerBars.forEach(bar => {
            const height = Math.random() * 16 + 2;
            bar.style.height = `${height}px`;
        });

        this.timerId = setTimeout(() => this.tick(), 30);
    }

    scheduleStep(step, time) {
        if (this.track === 'romance') {
            const stepData = romanceNotes[step];
            if (!stepData) return;

            // Bass line (triangle sub)
            if (stepData.bass) {
                this.playBass(stepData.bass, time, this.stepDuration * 4, 0.28);
            }

            // Pad accompaniment (warm sine)
            if (stepData.chord) {
                stepData.chord.forEach(note => {
                    this.playPad(note, time, this.stepDuration * 8, 0.08);
                });
            }

            // Arpeggio pluck
            if (stepData.melody) {
                playPluck(stepData.melody, time, this.stepDuration * 2.5, 0.22);
            }
        } else {
            // Birthday Song Playback
            const note = birthdayMelody[step];
            const chord = birthdayChords[step];

            if (chord) {
                chord.forEach(n => {
                    this.playPad(n, time, this.stepDuration * 7, 0.08);
                });
            }

            if (note) {
                playPluck(note, time, this.stepDuration * 2.0, 0.28);

                // Double pluck arpeggio fill
                if (Math.random() > 0.6) {
                    const octaveNote = note.replace(/([34])/, (m, g) => parseInt(g) + 1);
                    playPluck(octaveNote, time + 0.06, 0.25, 0.08);
                }
            }
        }
    }

    playBass(note, time, duration, volume) {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(noteToFreq(note), time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(140, time);

        gainNode.gain.setValueAtTime(0.001, time);
        gainNode.gain.linearRampToValueAtTime(volume, time + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, time + duration - 0.05);

        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(masterGain);

        osc.start(time);
        osc.stop(time + duration);
    }

    playPad(note, time, duration, volume) {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(noteToFreq(note), time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320, time);

        gainNode.gain.setValueAtTime(0.001, time);
        gainNode.gain.linearRampToValueAtTime(volume, time + 0.3); // Soft swell
        gainNode.gain.exponentialRampToValueAtTime(0.001, time + duration - 0.1);

        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(masterGain);

        osc.start(time);
        osc.stop(time + duration);
    }
}

// Procedural wind/whoosh sound for candle blowouts
function playBlowSound() {
    if (!audioCtx) return;
    const bufferSize = audioCtx.sampleRate * 0.25; // 0.25 seconds
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1; // white noise
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.25);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    noise.start();
}

// ==========================================================================
// BACKGROUND CANVAS ENGINE (HEARTS & STARS)
// ==========================================================================
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let burstParticles = [];
let fireworks = [];
let activeAtmosphereMode = 'hearts';

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class FloatingParticle {
    constructor(x, y, type = null) {
        this.mode = activeAtmosphereMode;
        this.type = type || (this.mode === 'stars' ? 'star' : (this.mode === 'roses' ? 'rose' : (this.mode === 'shooting' ? 'meteor' : 'heart')));
        this.size = Math.random() * 8 + 4;

        if (this.mode === 'roses') {
            this.x = x || Math.random() * canvas.width;
            this.y = y || -20;
            this.speedX = Math.random() * 1.0 - 0.5;
            this.speedY = Math.random() * 1.0 + 0.8;
            this.decay = Math.random() * 0.003 + 0.001;
            this.color = `hsla(${340 + Math.random() * 20}, 85%, 45%, `;
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = Math.random() * 0.02 - 0.01;
        } else if (this.mode === 'shooting') {
            this.x = x || Math.random() * canvas.width;
            this.y = y || Math.random() * (canvas.height / 2);
            this.size = Math.random() * 2 + 1.5;
            this.speedX = -(Math.random() * 4 + 4);
            this.speedY = Math.random() * 4 + 4;
            this.decay = Math.random() * 0.02 + 0.015;
            this.color = `hsla(200, 100%, 85%, `;
        } else {
            this.x = x || Math.random() * canvas.width;
            this.y = y || canvas.height + 20;
            this.speedX = Math.random() * 1.5 - 0.75;
            this.speedY = -(Math.random() * 1.2 + 0.6);
            this.decay = Math.random() * 0.004 + 0.002;
            this.color = this.type === 'heart'
                ? `hsla(${340 + Math.random() * 25}, 100%, 65%, `
                : `hsla(${45 + Math.random() * 15}, 100%, 65%, `;
        }

        this.alpha = 1;
        this.drift = Math.random() * 0.015;
        this.driftPhase = Math.random() * Math.PI;
    }

    update() {
        if (this.mode === 'roses') {
            this.y += this.speedY;
            this.speedX += Math.sin(this.y * this.drift + this.driftPhase) * 0.02;
            this.x += this.speedX;
            this.rotation += this.rotationSpeed;
            this.alpha -= this.decay;
        } else if (this.mode === 'shooting') {
            this.x += this.speedX;
            this.y += this.speedY;
            this.alpha -= this.decay;
        } else {
            this.y += this.speedY;
            this.speedX += Math.sin(this.y * this.drift + this.driftPhase) * 0.04;
            this.x += this.speedX;
            this.alpha -= this.decay;
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color + this.alpha + ')';

        if (this.type === 'heart') {
            ctx.shadowBlur = this.size * 0.8;
            ctx.shadowColor = '#ff2e63';
            ctx.beginPath();
            const topY = this.y - this.size;
            ctx.moveTo(this.x, this.y);
            ctx.bezierCurveTo(this.x - this.size, this.y - this.size * 0.6, this.x - this.size, topY, this.x, topY + this.size * 0.3);
            ctx.bezierCurveTo(this.x + this.size, topY, this.x + this.size, this.y - this.size * 0.6, this.x, this.y);
            ctx.fill();
        } else if (this.type === 'star') {
            ctx.shadowBlur = this.size * 0.8;
            ctx.shadowColor = '#e0a96d';
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                ctx.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * this.size + this.x,
                    Math.sin((18 + i * 72) * Math.PI / 180) * this.size + this.y);
                ctx.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * (this.size / 2) + this.x,
                    Math.sin((54 + i * 72) * Math.PI / 180) * (this.size / 2) + this.y);
            }
            ctx.closePath();
            ctx.fill();
        } else if (this.type === 'rose') {
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.beginPath();
            ctx.ellipse(0, 0, this.size * 1.2, this.size * 0.8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `hsla(340, 90%, 30%, ${this.alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(-this.size * 0.2, 0, this.size * 0.5, -Math.PI / 2, Math.PI / 2);
            ctx.stroke();
        } else if (this.type === 'meteor') {
            ctx.strokeStyle = this.color + this.alpha + ')';
            ctx.lineWidth = this.size;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - this.speedX * 1.5, this.y - this.speedY * 1.5);
            ctx.stroke();
        }
        ctx.restore();
    }
}

class BurstParticle {
    constructor(x, y, type = 'heart', angle, speed) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.size = Math.random() * 5 + 3;
        this.speedX = Math.cos(angle) * speed;
        this.speedY = Math.sin(angle) * speed;
        this.gravity = 0.06;
        this.alpha = 1;
        this.decay = Math.random() * 0.016 + 0.01;
        this.color = type === 'heart'
            ? `hsla(${340 + Math.random() * 30}, 100%, 65%, `
            : `hsla(${40 + Math.random() * 20}, 100%, 75%, `;
    }

    update() {
        this.speedY += this.gravity;
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color + this.alpha + ')';

        if (this.type === 'heart') {
            ctx.beginPath();
            const topY = this.y - this.size;
            ctx.moveTo(this.x, this.y);
            ctx.bezierCurveTo(this.x - this.size, this.y - this.size * 0.6, this.x - this.size, topY, this.x, topY + this.size * 0.3);
            ctx.bezierCurveTo(this.x + this.size, topY, this.x + this.size, this.y - this.size * 0.6, this.x, this.y);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

// Spawns burst particles in a circular spray
function spawnExplosion(x, y, type = 'heart', count = 15) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1.5;
        burstParticles.push(new BurstParticle(x, y, type, angle, speed));
    }
}

// Launches a firework star that bursts at peak height
function launchFirework() {
    const startX = Math.random() * (canvas.width - 200) + 100;
    const startY = canvas.height;
    const targetX = startX + (Math.random() * 100 - 50);
    const targetY = Math.random() * (canvas.height / 2.5) + 100;
    const speed = 7.5;
    const angle = Math.atan2(targetY - startY, targetX - startX);

    fireworks.push({
        x: startX,
        y: startY,
        targetX: targetX,
        targetY: targetY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        update() {
            this.x += this.vx;
            this.y += this.vy;
            const dist = Math.hypot(this.targetX - this.x, this.targetY - this.y);
            if (dist < 12 || this.vy >= 0) {
                // Blast!
                spawnExplosion(this.x, this.y, Math.random() > 0.4 ? 'heart' : 'star', 35);
                // Trigger synth explosion chime
                playPluck('D5', audioCtx.currentTime, 0.4, 0.15);
                playPluck('F#5', audioCtx.currentTime + 0.08, 0.45, 0.15);
                return false;
            }
            return true;
        },
        draw() {
            ctx.save();
            ctx.fillStyle = '#ff7597';
            ctx.shadowBlur = 8;
            ctx.shadowColor = '#ff2e63';
            ctx.beginPath();
            ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    });
}

// Spawning firework bursts sequentially during cake blowout
let fireworksTimer = null;
function startFireworks() {
    if (fireworksTimer) clearInterval(fireworksTimer);
    launchFirework();
    fireworksTimer = setInterval(() => {
        launchFirework();
    }, 850);
}
function stopFireworks() {
    if (fireworksTimer) {
        clearInterval(fireworksTimer);
        fireworksTimer = null;
    }
}

// Particle Canvas Animation loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Spawning regular floating particles at bottom
    if (Math.random() < 0.06 && particles.length < 80) {
        particles.push(new FloatingParticle(null, null, Math.random() > 0.45 ? 'heart' : 'star'));
    }

    // 2. Update and draw floating particles
    particles = particles.filter(p => {
        p.update();
        p.draw();
        return p.alpha > 0 && p.x >= 0 && p.x <= canvas.width;
    });

    // 3. Update and draw burst explosion particles
    burstParticles = burstParticles.filter(bp => {
        bp.update();
        bp.draw();
        return bp.alpha > 0;
    });

    // 4. Update and draw flying fireworks
    fireworks = fireworks.filter(fw => fw.update() && fw.draw());

    requestAnimationFrame(animate);
}
animate();

// Spawn sparkles on mouse click
canvas.addEventListener('click', (e) => {
    spawnExplosion(e.clientX, e.clientY, Math.random() > 0.5 ? 'heart' : 'star', 12);
});

// Spawn gentle sparkles when cursor moves on canvas (gorgeous golden sparklers)
canvas.addEventListener('mousemove', (e) => {
    for (let i = 0; i < 2; i++) {
        const p = new FloatingParticle(e.clientX, e.clientY, 'star');
        p.size = Math.random() * 5 + 2;
        p.speedX = Math.random() * 1.5 - 0.75;
        p.speedY = Math.random() * 1.5 - 0.25;
        p.decay = Math.random() * 0.015 + 0.008;
        p.color = `hsla(${40 + Math.random() * 15}, 100%, 70%, `;
        particles.push(p);
    }
});


// ==========================================================================
// TRANSTION: ENVELOPE GATEKEEPER -> MAIN DASHBOARD
// ==========================================================================
const landingScreen = document.getElementById('landing-screen');
const mainPortal = document.getElementById('main-portal');
const musicWidget = document.getElementById('music-widget');
const waxSeal = document.getElementById('wax-seal');
const envelopeContainer = document.querySelector('.envelope-container');

waxSeal.addEventListener('click', () => {
    // Initiate synth
    activeSynth = new LoveSynth();
    activeSynth.start();

    // Add crumbling effect to seal
    envelopeContainer.classList.add('crumble');

    // Fold open flap & lift letter
    setTimeout(() => {
        envelopeContainer.classList.add('open');
    }, 600);

    // Transition landing out, fade main in
    setTimeout(() => {
        landingScreen.style.opacity = '0';
        landingScreen.style.transform = 'scale(1.05)';

        mainPortal.classList.remove('hidden');
        musicWidget.classList.remove('hidden');
        document.getElementById('atmosphere-widget').classList.remove('hidden');

        setTimeout(() => {
            landingScreen.classList.add('hidden');
        }, 800);
    }, 1800);
});

// Floating Music Player Widget Toggle listener
const musicToggleBtn = document.getElementById('music-toggle');
musicToggleBtn.addEventListener('click', () => {
    if (activeSynth) {
        activeSynth.toggle();
    }
});


// ==========================================================================
// ATMOSPHERE CONTROL PANEL
// ==========================================================================
const atmosphereBtns = document.querySelectorAll('.atmosphere-btn');
atmosphereBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        atmosphereBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const mode = btn.getAttribute('data-mode');
        activeAtmosphereMode = mode;

        // Spawn burst triggers on switcher button coordinates
        const rect = btn.getBoundingClientRect();
        spawnExplosion(rect.left + rect.width / 2, rect.top + rect.height / 2, mode === 'stars' ? 'star' : 'heart', 15);

        // Dynamic music loops transition parameters
        if (activeSynth) {
            if (mode === 'roses') {
                activeSynth.setTrack('romance');
            } else if (mode === 'shooting') {
                activeSynth.setTrack('birthday');
            }
        }
    });
});


// ==========================================================================
// 3D CARD HOVER TILT EFFECTS (CREATIVE FRONTEND DEVELOMENT)
// ==========================================================================
document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Glare variables
        card.style.setProperty('--glare-x', `${(x / rect.width) * 100}%`);
        card.style.setProperty('--glare-y', `${(y / rect.height) * 100}%`);

        // Rotations
        const rotX = -((y - rect.height / 2) / (rect.height / 2)) * 12; // max 12 deg
        const rotY = ((x - rect.width / 2) / (rect.width / 2)) * 12;

        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.03, 1.03, 1.03)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        card.style.setProperty('--glare-x', '50%');
        card.style.setProperty('--glare-y', '50%');
    });
});


// ==========================================================================
// THEATER SANDBOX MODAL SYSTEM & TEMPLATES
// ==========================================================================
const theaterModal = document.getElementById('theater-modal');
const closeTheaterBtn = document.getElementById('close-theater');
const theaterContent = document.getElementById('theater-content');

// Helper to keep track of active intervals for clean up
let activeIntervals = [];

// Closes any running loops, sounds, and animations
function closeTheater() {
    theaterModal.classList.remove('active');
    stopFireworks();

    // Stop intervals
    activeIntervals.forEach(clearInterval);
    activeIntervals = [];

    // Reset heartbeat tuner hold loops
    if (heartbeatSoundInterval) clearInterval(heartbeatSoundInterval);
    if (holdInterval) clearInterval(holdInterval);
    document.getElementById('screen-pulse').classList.remove('active');
}

closeTheaterBtn.addEventListener('click', closeTheater);
theaterModal.addEventListener('click', (e) => {
    if (e.target === theaterModal) closeTheater();
});

// Fullscreen Sandbox templates containing magnified HTML
const theaterTemplates = {
    cake: {
        title: "Make a Wish",
        desc: "Take a deep breath. Focus on a beautiful dream, click the candles to blow them out, and release your wish to the universe.",
        html: `
            <div class="cake-sandbox">
                <div class="cake-container">
                    <div class="cake">
                        <div class="cake-layer layer-bottom"></div>
                        <div class="cake-layer layer-middle"></div>
                        <div class="cake-layer layer-top"></div>
                        <div class="icing"></div>
                        <div class="candles-container">
                            <div class="candle-wrapper" id="candle-1">
                                <div class="flame"></div>
                                <div class="candle"></div>
                            </div>
                            <div class="candle-wrapper" id="candle-2">
                                <div class="flame"></div>
                                <div class="candle"></div>
                            </div>
                            <div class="candle-wrapper" id="candle-3">
                                <div class="flame"></div>
                                <div class="candle"></div>
                            </div>
                        </div>
                    </div>
                    <div class="cake-stand"></div>
                </div>
                <div class="cake-status" id="cake-message">3 candles burning... Click to blow them out!</div>
            </div>
        `
    },
    proposal: {
        title: "Will You Be Mine?",
        desc: "There are no wrong options here. But one choice holds the lock, while the other might run wild...",
        html: `
            <div class="proposal-sandbox">
                <div class="proposal-btns">
                    <button id="proposal-yes-theater" class="glow-btn-solid pulse-btn">YES, FOREVER! 💖</button>
                    <button id="proposal-no-theater" class="glass-btn">No 💔</button>
                </div>
                <div class="proposal-feedback" id="proposal-feedback-theater" style="margin-top: 20px; font-style: italic; color: var(--accent-gold); font-size: 1.15rem; min-height: 24px;"></div>
            </div>
        `
    },
    memory: {
        title: "Match Our Symbols",
        desc: "Test our cosmic alignment by matching cards of our signature elements.",
        html: `
            <div class="memory-sandbox-grid" id="memory-grid-theater"></div>
            <button id="reset-game-btn-theater" class="glass-btn hidden">Play Again</button>
            <div class="game-status" id="game-status-theater">Match pairs to win a prize!</div>
        `
    },
    wish: {
        title: "Send a Wish to the Stars",
        desc: "Type your deepest dreams. We'll release them as glowing cosmic bubbles floating up the night sky.",
        html: `
            <div class="wish-sandbox-form">
                <textarea id="wish-input-theater" maxlength="150" placeholder="Type your birthday wish here..."></textarea>
                <div class="char-counter" style="text-align: right; font-size: 0.85rem; color: var(--text-muted);"><span id="char-count-theater">0</span>/150</div>
                <button id="send-wish-btn-theater" class="glow-btn-solid" style="margin-top: 10px;">Send to the Stars ✨</button>
            </div>
        `
    },
    slider: {
        title: "Love Level Meter",
        desc: "Slide the heart indicator to show how much you care today. Warning: system might overload at max capacities!",
        html: `
            <div class="meter-sandbox">
                <div class="love-percentage" id="love-percent-text-theater">100%</div>
                <div class="love-slider-wrapper">
                    <input type="range" min="0" max="200" value="100" class="love-slider" id="love-slider-input-theater">
                </div>
                <div class="meter-dialog" id="love-dialog-text-theater">Pure and unconditional love! 💖</div>
            </div>
        `
    },
    destiny: {
        title: "Destiny Calculator",
        desc: "Enter our names to run a celestial compatibility audit. The universe never lies.",
        html: `
            <div class="destiny-sandbox">
                <div class="calc-inputs">
                    <input type="text" id="partner-input-theater" class="calc-input" placeholder="Your Name" maxlength="20">
                    <input type="text" id="my-input-theater" class="calc-input" placeholder="My Name" maxlength="20">
                </div>
                <button id="calc-btn-theater" class="glow-btn-solid" style="margin-top: 15px;">Test Compatibility 🔮</button>
                <div class="calc-progress-container" id="calc-loader-theater" style="width: 100%; height: 12px; background: rgba(255,255,255,0.05); border-radius: 6px; overflow: hidden; margin-top: 15px; display: none;">
                    <div class="calc-progress-bar" id="calc-progress-theater" style="width: 0%; height: 100%; background: linear-gradient(90deg, var(--primary-love), var(--accent-gold)); transition: width 0.1s linear;"></div>
                </div>
                <div class="compatibility-score" id="calc-score-theater" style="margin-top: 15px; font-weight: bold; color: var(--accent-gold); font-size: 2.2rem;"></div>
                <div class="calc-message" id="calc-msg-theater" style="font-style: italic; text-align: center; margin-top: 5px;"></div>
            </div>
        `
    },
    lock: {
        title: "Love Lock Box",
        desc: "Enter the correct code of 4 symbols to unlock special date vouchers. Hint: 💕 & 🌹 & ✨",
        html: `
            <div class="lock-sandbox">
                <div class="combination-dots" id="comb-dots-theater">
                    <span class="dot" data-idx="0"></span>
                    <span class="dot" data-idx="1"></span>
                    <span class="dot" data-idx="2"></span>
                    <span class="dot" data-idx="3"></span>
                </div>
                <div class="keypad">
                    <button class="keypad-btn" data-key="💖">💖</button>
                    <button class="keypad-btn" data-key="🌹">🌹</button>
                    <button class="keypad-btn" data-key="🌟">🌟</button>
                    <button class="keypad-btn" data-key="🔒">🔒</button>
                </div>
                <button id="clear-lock-btn-theater" class="glass-btn small-btn" style="margin-top: 10px;">Reset Combination</button>
                
                <div class="date-voucher-panel hidden" id="voucher-selection-theater" style="width: 100%;">
                    <h3 style="margin-bottom: 12px; font-family: var(--font-heading); color: var(--accent-gold); text-align: center;">Unlock Successful! Choose Your Voucher:</h3>
                    <div class="vouchers-list" style="display: flex; flex-direction: column; gap: 8px; width: 100%;">
                        <button class="voucher-choice active" data-v="Dinner Date|LOVE-FEAST-77" style="padding: 12px; border-radius: 8px; background: rgba(255,255,255,0.05); color: #fff; text-align: left; border: 1px solid rgba(255,255,255,0.1); cursor: pointer;">🌹 Romantic Dinner for Two</button>
                        <button class="voucher-choice" data-v="Cozy Movie Night|MOVIE-FORT-88" style="padding: 12px; border-radius: 8px; background: rgba(255,255,255,0.05); color: #fff; text-align: left; border: 1px solid rgba(255,255,255,0.1); cursor: pointer;">🍿 Cozy Movie Night & Fort</button>
                        <button class="voucher-choice" data-v="Spa Retreat|RELAX-SPA-99" style="padding: 12px; border-radius: 8px; background: rgba(255,255,255,0.05); color: #fff; text-align: left; border: 1px solid rgba(255,255,255,0.1); cursor: pointer;">💆 Spa Day & Massage</button>
                        <button class="voucher-choice" data-v="Sunset Beach Picnic|SUNSET-PICNIC-11" style="padding: 12px; border-radius: 8px; background: rgba(255,255,255,0.05); color: #fff; text-align: left; border: 1px solid rgba(255,255,255,0.1); cursor: pointer;">🌅 Sunset Beach Picnic</button>
                    </div>
                    <button id="claim-voucher-btn-theater" class="glow-btn-solid" style="margin-top: 15px; width: 100%;">Claim Birthday Voucher</button>
                </div>
                
                <div class="voucher-ticket hidden animate-pop" id="voucher-coupon-theater" style="width: 100%;">
                    <div class="voucher-header">
                        <h3>Romantic Voucher</h3>
                        <div class="voucher-decor">✨ Coupon ✨</div>
                    </div>
                    <div class="voucher-title" id="voucher-title-val-theater">Dinner for Two</div>
                    <div class="voucher-code" id="voucher-code-val-theater">LOVE-FEAST-77</div>
                    <div class="voucher-footer">Valid forever, redeemable instantly 💖</div>
                </div>
            </div>
        `
    },
    polaroid: {
        title: "Moments Polaroid Album",
        desc: "Revisit some of our sweet coffee dates, sunset walks, and picnic moments. Click cards to flip them over.",
        html: `
            <div class="polaroid-sandbox">
                <div class="polaroid-deck" id="polaroid-deck-theater">
                    <!-- Card 1 -->
                    <div class="polaroid-card c1" data-index="0">
                        <div class="polaroid-front">
                            <div class="polaroid-tape"></div>
                            <div class="polaroid-img-wrapper">
                                <svg viewBox="0 0 200 200" style="background: radial-gradient(circle, #ffe6eb, #ffb3c1);">
                                    <circle cx="100" cy="180" r="100" fill="#2b1029"/>
                                    <circle cx="30" cy="40" r="1.5" fill="#fff" opacity="0.8"/>
                                    <circle cx="140" cy="50" r="2" fill="#fff" opacity="0.9"/>
                                    <circle cx="160" cy="40" r="12" fill="#fffdf0"/>
                                    <circle cx="156" cy="38" r="12" fill="#ffe6eb"/>
                                    <path d="M 0 160 Q 60 140 100 165 T 200 150 L 200 200 L 0 200 Z" fill="#130412"/>
                                    <circle cx="95" cy="148" r="4" fill="#ff7597"/>
                                    <circle cx="103" cy="149" r="3.8" fill="#ffd3a3"/>
                                    <path d="M 99 138 C 96 135, 93 137, 99 142 C 105 137, 102 135, 99 138" fill="#ff2e63"/>
                                </svg>
                            </div>
                            <div class="polaroid-caption">Stargazing Nights</div>
                        </div>
                        <div class="polaroid-back">
                            <div class="polaroid-tape"></div>
                            <p>Remember that night under the starry sky? Looking at the cosmos with you made me realize my universe is right next to me. 🌌💕</p>
                        </div>
                    </div>
                    
                    <!-- Card 2 -->
                    <div class="polaroid-card c2" data-index="1">
                        <div class="polaroid-front">
                            <div class="polaroid-tape"></div>
                            <div class="polaroid-img-wrapper">
                                <svg viewBox="0 0 200 200" style="background: radial-gradient(circle, #fff0f5, #e6e6fa);">
                                    <path d="M 0 170 L 200 170 L 200 200 L 0 200 Z" fill="#4a2c11"/>
                                    <rect x="50" y="125" width="25" height="30" rx="3" fill="#ff577f"/>
                                    <path d="M 75 133 C 82 133, 82 145, 75 145" fill="none" stroke="#ff577f" stroke-width="3"/>
                                    <rect x="125" y="125" width="25" height="30" rx="3" fill="#e0a96d"/>
                                    <path d="M 125 133 C 118 133, 118 145, 125 145" fill="none" stroke="#e0a96d" stroke-width="3"/>
                                    <path d="M 62 115 Q 67 105 60 95" fill="none" stroke="#ffb3c1" stroke-width="2"/>
                                    <path d="M 137 115 Q 132 105 139 95" fill="none" stroke="#ffd3a3" stroke-width="2"/>
                                </svg>
                            </div>
                            <div class="polaroid-caption">Cozy Coffee Dates</div>
                        </div>
                        <div class="polaroid-back">
                            <div class="polaroid-tape"></div>
                            <p>No matter how cold the winter gets, drinking warm coffee and sharing laughs with you will always keep my heart warm. ☕️❤️</p>
                        </div>
                    </div>
                    
                    <!-- Card 3 -->
                    <div class="polaroid-card c3" data-index="2">
                        <div class="polaroid-front">
                            <div class="polaroid-tape"></div>
                            <div class="polaroid-img-wrapper">
                                <svg viewBox="0 0 200 200" style="background: radial-gradient(circle, #fff9e6, #ffe0b2);">
                                    <circle cx="100" cy="110" r="35" fill="#ff7b00" opacity="0.8"/>
                                    <circle cx="100" cy="110" r="25" fill="#ffea4a"/>
                                    <path d="M 0 130 Q 50 120 100 130 T 200 130 L 200 200 L 0 200 Z" fill="#00bcd4" opacity="0.6"/>
                                    <path d="M 0 145 Q 60 140 120 150 T 200 142 L 200 200 L 0 200 Z" fill="#0097a7"/>
                                    <path d="M 40 45 Q 45 40 50 45 Q 55 40 60 45" fill="none" stroke="#ff7b00" stroke-width="1.5"/>
                                    <path d="M 140 55 Q 145 50 150 55 Q 155 50 160 55" fill="none" stroke="#ff7b00" stroke-width="1.5"/>
                                </svg>
                            </div>
                            <div class="polaroid-caption">Sunset Escapes</div>
                        </div>
                        <div class="polaroid-back">
                            <div class="polaroid-tape"></div>
                            <p>Strolling along the beach with my hand in yours, watching the orange sun slowly sink into the sea, is my definition of peace. 🌅🌾</p>
                        </div>
                    </div>
                </div>
                <div class="polaroid-controls">
                    <button id="polaroid-next-btn-theater" class="glass-btn">Next Memory 🔄</button>
                </div>
            </div>
        `
    },
    rose: {
        title: "Cultivate the Rose",
        desc: "Water our seedling step by step. Watch it grow, climb tall, and bloom into a gorgeous red rose of love.",
        html: `
            <div class="rose-sandbox">
                <div class="rose-grow-container">
                    <div class="water-can-icon" id="water-can-theater" title="Water the seedling" aria-label="Water the seedling" style="user-select: none;">💦</div>
                    <svg class="pot-svg" id="rose-svg-theater" viewBox="0 0 200 200">
                        <path d="M 60 160 L 140 160 L 130 200 L 70 200 Z" fill="#8d6e63" stroke="#5d4037" stroke-width="2"/>
                        <ellipse cx="100" cy="160" rx="38" ry="8" fill="#5d4037"/>
                        <path class="rose-vine-path" id="rose-vine-theater" d="M 100 160 Q 85 120 105 105 T 100 70"/>
                        <path class="rose-leaf leaf-left" id="leaf-1-theater" d="M 88 135 C 75 135, 75 145, 88 145 Z" fill="#388e3c"/>
                        <path class="rose-leaf leaf-right" id="leaf-2-theater" d="M 112 115 C 125 115, 125 125, 112 125 Z" fill="#388e3c"/>
                        <g class="rose-bud" id="rose-flower-theater">
                            <circle cx="100" cy="70" r="14" fill="#e91e63"/>
                            <circle cx="92" cy="65" r="11" fill="#ff2e63"/>
                            <circle cx="108" cy="65" r="11" fill="#ff2e63"/>
                            <circle cx="100" cy="58" r="9" fill="#ff577f"/>
                            <path d="M 100 70 A 5 5 0 0 1 95 65 A 5 5 0 0 1 100 60 A 2.5 2.5 0 0 1 102.5 62.5 A 2.5 2.5 0 0 1 100 65" fill="none" stroke="#d81b60" stroke-width="2.5"/>
                        </g>
                    </svg>
                </div>
                <div class="rose-message-text" id="rose-message-theater">Seedling planted. Click watering can to pour!</div>
            </div>
        `
    },
    heartbeat: {
        title: "Heartbeat Tuner",
        desc: "Place and hold down your mouse or finger on the pulse pad to tune our heartbeat rhythms into perfect harmony.",
        html: `
            <div class="heartbeat-sandbox">
                <div class="anatomical-heart-btn" id="heartbeat-sensor-theater" role="button" aria-label="Hold to Sync Heartbeats" style="user-select: none;">
                    <svg class="heartbeat-progress-ring">
                        <circle class="progress-ring-circle" id="heartbeat-circle-theater" cx="84" cy="84" r="75"/>
                    </svg>
                    <svg viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                </div>
                <div class="heartbeat-status" id="heartbeat-status-theater">Sensor ready. Tap and hold to synchronize...</div>
            </div>
        `
    },
    jar: {
        title: "Jar of Confessions",
        desc: "Reach inside the glass jar of scrolls and click it to draw a whisper scroll directly from my heart.",
        html: `
            <div class="jar-sandbox">
                <div class="love-jar-container" id="love-jar-theater">
                    <svg class="jar-svg" viewBox="0 0 100 120">
                        <rect x="35" y="10" width="30" height="8" rx="2" fill="#d7ccc8" stroke="#a1887f" stroke-width="1.5"/>
                        <rect x="32" y="18" width="36" height="6" fill="#b2dfdb" stroke="#80cbc4" stroke-dasharray="2" opacity="0.8"/>
                        <path d="M 32 24 C 20 28, 20 110, 35 115 L 65 115 C 80 110, 80 28, 68 24 Z" fill="rgba(224, 242, 241, 0.3)" stroke="#80cbc4" stroke-width="2.5"/>
                        <path d="M 32 21 L 68 21" fill="none" stroke="#e91e63" stroke-width="2"/>
                        <g class="jar-scroll" transform="translate(36, 85) rotate(-35)">
                            <rect x="0" y="0" width="8" height="20" rx="1.5" fill="#fdf5e6" stroke="#d7ccc8" stroke-width="1"/>
                            <line x1="2" y1="4" x2="6" y2="4" stroke="#e91e63" stroke-width="1"/>
                        </g>
                        <g class="jar-scroll" transform="translate(56, 88) rotate(15)">
                            <rect x="0" y="0" width="8" height="20" rx="1.5" fill="#fdf5e6" stroke="#d7ccc8" stroke-width="1"/>
                            <line x1="2" y1="4" x2="6" y2="4" stroke="#e91e63" stroke-width="1"/>
                        </g>
                        <g class="jar-scroll" transform="translate(46, 75) rotate(-5)">
                            <rect x="0" y="0" width="8" height="20" rx="1.5" fill="#fdf5e6" stroke="#d7ccc8" stroke-width="1"/>
                            <line x1="2" y1="4" x2="6" y2="4" stroke="#e91e63" stroke-width="1"/>
                        </g>
                    </svg>
                </div>
                <div class="game-status" style="font-style: italic;">Click the jar to draw a confession scroll!</div>
            </div>
        `
    }
};

// Bind exploration triggers on cards
document.querySelectorAll('.explore-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const modeName = btn.getAttribute('data-interaction');
        openTheater(modeName);
    });
});

function openTheater(type) {
    if (activeSynth) activeSynth.init();

    const template = theaterTemplates[type];
    if (!template) return;

    // Clear any previous loops
    activeIntervals.forEach(clearInterval);
    activeIntervals = [];

    // Inject sandbox layout
    theaterContent.innerHTML = `
        <h2>${template.title}</h2>
        <p class="theater-desc">${template.desc}</p>
        ${template.html}
    `;

    theaterModal.classList.add('active');

    // Sound chime sweeps
    if (audioCtx) {
        const now = audioCtx.currentTime;
        playPluck('D4', now, 0.3, 0.15);
        playPluck('G4', now + 0.08, 0.3, 0.15);
        playPluck('B4', now + 0.16, 0.4, 0.18);
    }

    // Initialize specific click listeners and calculators
    initializeSandbox(type);
}

// Global active loop bindings
let holdInterval = null;
let heartbeatSoundInterval = null;

// Routing initialization logic for the 11 games inside the theater modal
function initializeSandbox(type) {
    if (type === 'cake') {
        let candlesBlown = 0;
        const msg = document.getElementById('cake-message');

        document.querySelectorAll('.candle-wrapper').forEach(candle => {
            candle.addEventListener('click', () => {
                const flame = candle.querySelector('.flame');
                if (flame.style.display !== 'none') {
                    flame.style.display = 'none';
                    candlesBlown++;

                    // Wind sound
                    playBlowSound();

                    // Sparks
                    const rect = candle.getBoundingClientRect();
                    const modalRect = theaterModal.getBoundingClientRect();
                    spawnExplosion(rect.left + rect.width / 2 - modalRect.left, rect.top - modalRect.top, 'star', 8);

                    if (candlesBlown === 3) {
                        msg.innerHTML = "<strong style='color: var(--accent-gold);'>All candles blown! Your wish is sealed in the heavens. ✨🎂</strong>";
                        startFireworks();
                        if (audioCtx) {
                            const now = audioCtx.currentTime;
                            playPluck('C5', now, 0.4, 0.2);
                            playPluck('E5', now + 0.08, 0.4, 0.2);
                            playPluck('G5', now + 0.16, 0.5, 0.25);
                        }
                    } else {
                        msg.textContent = `${3 - candlesBlown} candles burning... Click to blow them out!`;
                    }
                }
            });
        });
    }

    else if (type === 'proposal') {
        const yes = document.getElementById('proposal-yes-theater');
        const no = document.getElementById('proposal-no-theater');
        const feedback = document.getElementById('proposal-feedback-theater');

        yes.addEventListener('click', () => {
            feedback.innerHTML = "<strong>My heart is complete! Happy Birthday! ❤️</strong>";
            spawnExplosion(window.innerWidth / 2, window.innerHeight / 2, 'heart', 30);

            if (audioCtx) {
                const now = audioCtx.currentTime;
                playPluck('C5', now, 0.3, 0.2);
                playPluck('F5', now + 0.08, 0.3, 0.2);
                playPluck('A5', now + 0.16, 0.4, 0.25);
            }

            setTimeout(() => {
                closeTheater();
                document.getElementById('celebration-overlay').classList.remove('hidden');
            }, 1200);
        });

        no.addEventListener('mouseover', moveNoBtn);
        no.addEventListener('touchstart', (e) => {
            e.preventDefault();
            moveNoBtn();
        });

        function moveNoBtn() {
            const container = document.querySelector('.proposal-sandbox');
            const rect = container.getBoundingClientRect();

            const x = Math.random() * (rect.width - 120);
            const y = Math.random() * (rect.height - 45);

            no.style.position = 'absolute';
            no.style.left = `${x}px`;
            no.style.top = `${y}px`;

            feedback.textContent = "Oops! You missed it. Try again! 😉";
            if (audioCtx) {
                playPluck('F3', audioCtx.currentTime, 0.08, 0.1);
            }
        }
    }

    else if (type === 'memory') {
        const grid = document.getElementById('memory-grid-theater');
        const status = document.getElementById('game-status-theater');
        const resetBtn = document.getElementById('reset-game-btn-theater');

        const symbols = ['💕', '🌹', '🌟', '☕', '🌅', '🧸', '🍬', '🥂'];
        const cardValues = [...symbols, ...symbols].sort(() => Math.random() - 0.5);

        let first = null;
        let second = null;
        let blockBoard = false;
        let matchedPairs = 0;

        cardValues.forEach((val) => {
            const card = document.createElement('div');
            card.className = 'memory-sandbox-card';
            card.dataset.val = val;
            card.innerHTML = `
                <div class="memory-sandbox-card-inner">
                    <div class="memory-sandbox-card-front">?</div>
                    <div class="memory-sandbox-card-back">${val}</div>
                </div>
            `;
            card.addEventListener('click', () => {
                if (blockBoard) return;
                if (card === first) return;
                if (card.classList.contains('flipped')) return;

                card.classList.add('flipped');
                if (audioCtx) playPluck('A4', audioCtx.currentTime, 0.08, 0.1);

                if (!first) {
                    first = card;
                    return;
                }

                second = card;
                blockBoard = true;

                if (first.dataset.val === second.dataset.val) {
                    matchedPairs++;
                    if (audioCtx) {
                        playPluck('E5', audioCtx.currentTime, 0.12, 0.15);
                        playPluck('A5', audioCtx.currentTime + 0.08, 0.15, 0.18);
                    }
                    const r = second.getBoundingClientRect();
                    const mRect = theaterModal.getBoundingClientRect();
                    spawnExplosion(r.left + r.width / 2 - mRect.left, r.top + r.height / 2 - mRect.top, 'heart', 8);

                    first = null;
                    second = null;
                    blockBoard = false;

                    if (matchedPairs === 8) {
                        status.innerHTML = "<strong style='color: var(--accent-gold);'>Matched all lanes! Claim your letter. 🌟</strong>";
                        resetBtn.classList.remove('hidden');
                        resetBtn.addEventListener('click', () => openTheater('memory'));

                        setTimeout(() => {
                            closeTheater();
                            openLetterModal();
                        }, 1400);
                    }
                } else {
                    setTimeout(() => {
                        first.classList.remove('flipped');
                        second.classList.remove('flipped');
                        first = null;
                        second = null;
                        blockBoard = false;
                    }, 1000);
                }
            });
            grid.appendChild(card);
        });
    }

    else if (type === 'wish') {
        const input = document.getElementById('wish-input-theater');
        const count = document.getElementById('char-count-theater');
        const btn = document.getElementById('send-wish-btn-theater');

        input.addEventListener('input', () => {
            count.textContent = input.value.length;
        });

        btn.addEventListener('click', () => {
            const val = input.value.trim();
            if (!val) return;

            const rect = btn.getBoundingClientRect();
            for (let i = 0; i < 6; i++) {
                setTimeout(() => {
                    particles.push(new FloatingParticle(rect.left + rect.width / 2 + (Math.random() * 40 - 20), rect.top - 10, 'star'));
                }, i * 150);
            }

            closeTheater();
            document.getElementById('celebration-overlay').classList.remove('hidden');
            document.getElementById('celebration-subtext').textContent = `Wish released to the sky: "${val}" ✨`;

            if (audioCtx) {
                playPluck('G4', audioCtx.currentTime, 0.3, 0.15);
                playPluck('C5', audioCtx.currentTime + 0.08, 0.4, 0.2);
            }
        });
    }

    else if (type === 'slider') {
        const slider = document.getElementById('love-slider-input-theater');
        const percent = document.getElementById('love-percent-text-theater');
        const dialog = document.getElementById('love-dialog-text-theater');
        let snapTimer = null;

        slider.addEventListener('input', () => {
            const val = parseInt(slider.value);
            percent.textContent = `${val}%`;

            if (val < 60) {
                percent.style.color = '#ff6b8b';
                dialog.textContent = "Wait... Love level too low! Error! ⚠️";

                if (snapTimer) clearTimeout(snapTimer);
                snapTimer = setTimeout(() => {
                    if (audioCtx) playPluck('C3', audioCtx.currentTime, 0.2, 0.15);
                    slider.value = 100;
                    percent.textContent = "100%";
                    percent.style.color = 'var(--primary-love)';
                    dialog.textContent = "Love level auto-restored to 100%! Correct Choice. 💖";
                }, 850);
            } else if (val === 200) {
                percent.style.color = 'var(--accent-gold)';
                dialog.innerHTML = "<span class='text-glow-gold'>INFINITE LOVE DETECTED! Warning: System overload! 💥✨❤️</span>";

                const r = slider.getBoundingClientRect();
                const mRect = theaterModal.getBoundingClientRect();
                spawnExplosion(r.left + r.width / 2 - mRect.left, r.top - mRect.top, 'heart', 12);

                if (audioCtx) {
                    playPluck('E5', audioCtx.currentTime, 0.1, 0.18);
                    playPluck('B5', audioCtx.currentTime + 0.08, 0.12, 0.2);
                }
            } else {
                percent.style.color = 'var(--primary-love)';
                dialog.textContent = "Pure and unconditional love! 💖";
            }
        });
    }

    else if (type === 'destiny') {
        const partner = document.getElementById('partner-input-theater');
        const mine = document.getElementById('my-input-theater');
        const btn = document.getElementById('calc-btn-theater');
        const loader = document.getElementById('calc-loader-theater');
        const progress = document.getElementById('calc-progress-theater');
        const score = document.getElementById('calc-score-theater');
        const msg = document.getElementById('calc-msg-theater');

        btn.addEventListener('click', () => {
            const pVal = partner.value.trim();
            const mVal = mine.value.trim();
            if (!pVal || !mVal) return;

            btn.style.display = 'none';
            loader.style.display = 'block';

            let prog = 0;
            const timer = setInterval(() => {
                prog += 4;
                progress.style.width = `${prog}%`;

                if (audioCtx) playPluck('C4', audioCtx.currentTime, 0.05, 0.04);

                if (prog >= 100) {
                    clearInterval(timer);
                    loader.style.display = 'none';

                    const result = Math.random() > 0.5 ? "100%" : "99.9%";
                    score.textContent = `Compatibility: ${result} ❤️`;
                    msg.textContent = "Two hearts beating at the exact same rhythm! 💕";

                    const r = score.getBoundingClientRect();
                    const mRect = theaterModal.getBoundingClientRect();
                    spawnExplosion(r.left + r.width / 2 - mRect.left, r.top + r.height / 2 - mRect.top, 'heart', 15);

                    if (audioCtx) {
                        playPluck('C5', audioCtx.currentTime, 0.3, 0.18);
                        playPluck('G5', audioCtx.currentTime + 0.08, 0.4, 0.22);
                    }
                }
            }, 80);
            activeIntervals.push(timer);
        });
    }

    else if (type === 'lock') {
        const displayDots = document.querySelectorAll('#comb-dots-theater .dot');
        const keypadBtns = document.querySelectorAll('.keypad-btn');
        const clearBtn = document.getElementById('clear-lock-btn-theater');
        const voucherSelection = document.getElementById('voucher-selection-theater');
        const voucherCoupon = document.getElementById('voucher-coupon-theater');

        let entered = [];
        const correct = ['💖', '💖', '🌹', '🌟'];

        keypadBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (entered.length >= 4) return;
                const val = btn.getAttribute('data-key');
                entered.push(val);

                displayDots[entered.length - 1].textContent = val;
                displayDots[entered.length - 1].classList.add('active-dot');

                if (audioCtx) playPluck('E5', audioCtx.currentTime, 0.08, 0.1);

                if (entered.length === 4) {
                    if (entered.every((v, i) => v === correct[i])) {
                        if (audioCtx) {
                            playPluck('C5', audioCtx.currentTime, 0.2, 0.15);
                            playPluck('E5', audioCtx.currentTime + 0.08, 0.25, 0.18);
                            playPluck('A5', audioCtx.currentTime + 0.16, 0.35, 0.22);
                        }

                        const r = document.getElementById('comb-dots-theater').getBoundingClientRect();
                        const mRect = theaterModal.getBoundingClientRect();
                        spawnExplosion(r.left + r.width / 2 - mRect.left, r.top - mRect.top, 'star', 12);

                        document.querySelector('.lock-sandbox .keypad').style.display = 'none';
                        clearBtn.style.display = 'none';
                        document.getElementById('comb-dots-theater').style.display = 'none';
                        voucherSelection.classList.remove('hidden');

                        setupVoucherChoice();
                    } else {
                        const box = document.querySelector('.lock-sandbox');
                        box.classList.add('shake-anim');
                        setTimeout(() => box.classList.remove('shake-anim'), 500);
                        if (audioCtx) playPluck('C3', audioCtx.currentTime, 0.2, 0.15);
                        resetCombo();
                    }
                }
            });
        });

        clearBtn.addEventListener('click', resetCombo);

        function resetCombo() {
            entered = [];
            displayDots.forEach(d => {
                d.textContent = "";
                d.classList.remove('active-dot');
            });
        }

        function setupVoucherChoice() {
            const choices = document.querySelectorAll('.voucher-choice');
            let activeV = choices[0].getAttribute('data-v');

            choices.forEach(c => {
                c.addEventListener('click', () => {
                    choices.forEach(o => o.classList.remove('active'));
                    c.classList.add('active');
                    activeV = c.getAttribute('data-v');
                    if (audioCtx) playPluck('A4', audioCtx.currentTime, 0.08, 0.1);
                });
            });

            document.getElementById('claim-voucher-btn-theater').addEventListener('click', () => {
                const [name, code] = activeV.split('|');
                voucherSelection.classList.add('hidden');
                voucherCoupon.classList.remove('hidden');

                document.getElementById('voucher-title-val-theater').textContent = name;
                document.getElementById('voucher-code-val-theater').textContent = code;

                const r = voucherCoupon.getBoundingClientRect();
                const mRect = theaterModal.getBoundingClientRect();
                spawnExplosion(r.left + r.width / 2 - mRect.left, r.top + r.height / 2 - mRect.top, 'star', 15);

                if (audioCtx) {
                    playPluck('C5', audioCtx.currentTime, 0.3, 0.2);
                    playPluck('G5', audioCtx.currentTime + 0.08, 0.4, 0.25);
                }
            });
        }
    }

    else if (type === 'polaroid') {
        const deck = document.getElementById('polaroid-deck-theater');
        const next = document.getElementById('polaroid-next-btn-theater');

        deck.querySelectorAll('.polaroid-card').forEach(card => {
            card.addEventListener('click', () => {
                card.classList.toggle('flipped');
                if (audioCtx) playPluck('C5', audioCtx.currentTime, 0.08, 0.1);
            });
        });

        next.addEventListener('click', () => {
            const cards = Array.from(deck.querySelectorAll('.polaroid-card'));
            const top = cards.find(c => c.classList.contains('c1'));
            const mid = cards.find(c => c.classList.contains('c2'));
            const bot = cards.find(c => c.classList.contains('c3'));
            if (!top || !mid || !bot) return;

            if (audioCtx) playPluck('F4', audioCtx.currentTime, 0.1, 0.12);
            top.classList.remove('flipped');
            top.classList.add('shuffling');

            setTimeout(() => {
                top.classList.remove('shuffling');
                top.classList.remove('c1');
                top.classList.add('c3');

                mid.classList.remove('c2');
                mid.classList.add('c1');

                bot.classList.remove('c3');
                bot.classList.add('c2');
            }, 550);
        });
    }

    else if (type === 'rose') {
        const can = document.getElementById('water-can-theater');
        const vine = document.getElementById('rose-vine-theater');
        const flower = document.getElementById('rose-flower-theater');
        const lf1 = document.getElementById('leaf-1-theater');
        const lf2 = document.getElementById('leaf-2-theater');
        const msg = document.getElementById('rose-message-theater');
        const rSvg = document.getElementById('rose-svg-theater');

        let clicks = 0;
        can.addEventListener('click', () => {
            if (clicks >= 4) return;

            can.classList.add('tilting');
            setTimeout(() => can.classList.remove('tilting'), 1200);

            if (audioCtx) {
                playPluck('E5', audioCtx.currentTime, 0.12, 0.15);
                playPluck('A5', audioCtx.currentTime + 0.1, 0.1, 0.12);
            }

            const canRect = can.getBoundingClientRect();
            const growContainer = document.querySelector('.rose-grow-container');
            const cRect = growContainer.getBoundingClientRect();

            for (let i = 0; i < 4; i++) {
                setTimeout(() => {
                    const drop = document.createElement('div');
                    drop.classList.add('water-drop');
                    drop.style.right = `${cRect.right - canRect.left - 15 + (Math.random() * 8 - 4)}px`;
                    drop.style.top = `${canRect.bottom - cRect.top - 15}px`;
                    growContainer.appendChild(drop);
                    setTimeout(() => drop.remove(), 800);
                }, i * 150);
            }

            clicks++;

            setTimeout(() => {
                const svgRect = rSvg.getBoundingClientRect();
                const mRect = theaterModal.getBoundingClientRect();
                spawnExplosion(svgRect.left + svgRect.width / 2 - mRect.left, svgRect.bottom - 20 - mRect.top, 'star', 6);

                if (clicks === 1) {
                    vine.style.strokeDashoffset = '250';
                    msg.textContent = "A tiny seedling starts to seek the light... 🌱";
                } else if (clicks === 2) {
                    vine.style.strokeDashoffset = '120';
                    lf1.style.transform = 'scale(1)';
                    msg.textContent = "Green leaves unfurl. Love is taking root! 🌿";
                } else if (clicks === 3) {
                    vine.style.strokeDashoffset = '0';
                    lf2.style.transform = 'scale(1)';
                    msg.textContent = "A small rosebud appears. Almost ready to bloom... 🌹";
                } else if (clicks === 4) {
                    rSvg.classList.add('bloom-active');
                    msg.textContent = "Pure, beautiful love in full bloom! 💖";

                    const tMsg = document.createElement('p');
                    tMsg.className = 'rose-message-text';
                    tMsg.textContent = "Like this rose, my love for you grows more beautiful, vibrant, and stronger every single day. 🌹✨";
                    document.querySelector('.rose-sandbox').appendChild(tMsg);
                    setTimeout(() => tMsg.classList.add('visible'), 100);

                    if (audioCtx) {
                        playPluck('C4', audioCtx.currentTime, 0.4, 0.2);
                        playPluck('E4', audioCtx.currentTime + 0.1, 0.4, 0.2);
                        playPluck('G4', audioCtx.currentTime + 0.2, 0.4, 0.2);
                        playPluck('C5', audioCtx.currentTime + 0.3, 0.6, 0.25);
                        playPluck('E5', audioCtx.currentTime + 0.4, 0.7, 0.25);
                    }

                    const fRect = flower.getBoundingClientRect();
                    spawnExplosion(fRect.left + fRect.width / 2 - mRect.left, fRect.top + fRect.height / 2 - mRect.top, 'heart', 20);
                }
            }, 900);
        });
    }

    else if (type === 'heartbeat') {
        const sensor = document.getElementById('heartbeat-sensor-theater');
        const circle = document.getElementById('heartbeat-circle-theater');
        const status = document.getElementById('heartbeat-status-theater');
        const pulseBg = document.getElementById('screen-pulse');

        let val = 0;
        let done = false;

        function onHoldStart() {
            if (done) return;
            if (activeSynth) activeSynth.init();

            sensor.classList.add('heart-pulsing');
            pulseBg.classList.add('active');

            playHeartbeatDoubleThump();
            heartbeatSoundInterval = setInterval(playHeartbeatDoubleThump, 750);

            holdInterval = setInterval(() => {
                val += 2;
                if (val >= 100) {
                    val = 100;
                    finishHarmony();
                }
                status.textContent = `Synchronizing heartbeats... ${val}%`;

                // Circumference = 471
                const offset = 471 * (1 - val / 100);
                circle.style.strokeDashoffset = offset;
            }, 100);
        }

        function onHoldStop() {
            if (done) return;
            sensor.classList.remove('heart-pulsing');
            pulseBg.classList.remove('active');

            clearInterval(holdInterval);
            clearInterval(heartbeatSoundInterval);

            val = 0;
            circle.style.strokeDashoffset = '471';
            status.textContent = "Sync interrupted. Hold again to complete...";
        }

        function finishHarmony() {
            done = true;
            clearInterval(holdInterval);
            clearInterval(heartbeatSoundInterval);

            sensor.classList.add('heart-pulsing');
            pulseBg.classList.remove('active');

            status.innerHTML = "<strong style='color: var(--accent-gold);'>SYNCED! Our heartbeats are in perfect harmony. I safe-keep your rhythm. 💖</strong>";
            circle.style.stroke = 'var(--primary-love)';
            circle.style.strokeDashoffset = '0';

            const r = sensor.getBoundingClientRect();
            const mRect = theaterModal.getBoundingClientRect();
            spawnExplosion(r.left + r.width / 2 - mRect.left, r.top + r.height / 2 - mRect.top, 'heart', 30);

            if (audioCtx) {
                const now = audioCtx.currentTime;
                playPluck('C5', now, 0.4, 0.2);
                playPluck('E5', now + 0.08, 0.5, 0.2);
                playPluck('G5', now + 0.16, 0.6, 0.2);
                playPluck('B5', now + 0.24, 0.7, 0.25);
                playPluck('C6', now + 0.32, 0.8, 0.3);
            }
        }

        sensor.addEventListener('mousedown', onHoldStart);
        sensor.addEventListener('mouseup', onHoldStop);
        sensor.addEventListener('mouseleave', onHoldStop);
        sensor.addEventListener('touchstart', (e) => { e.preventDefault(); onHoldStart(); });
        sensor.addEventListener('touchend', onHoldStop);
        sensor.addEventListener('touchcancel', onHoldStop);
    }

    else if (type === 'jar') {
        const jar = document.getElementById('love-jar-theater');
        jar.addEventListener('click', () => {
            if (audioCtx) {
                playPluck('G4', audioCtx.currentTime, 0.2, 0.15);
                playPluck('C5', audioCtx.currentTime + 0.08, 0.3, 0.18);
            }

            let idx = Math.floor(Math.random() * jarQuotes.length);
            while (idx === lastQuoteIdx) {
                idx = Math.floor(Math.random() * jarQuotes.length);
            }
            lastQuoteIdx = idx;
            const quote = jarQuotes[idx];

            scrollBody.innerHTML = "";
            scrollModal.classList.remove('hidden');

            const jRect = jar.getBoundingClientRect();
            const mRect = theaterModal.getBoundingClientRect();
            spawnExplosion(jRect.left + jRect.width / 2 - mRect.left, jRect.top + jRect.height / 2 - mRect.top, 'star', 12);

            let charIdx = 0;
            scrollBody.classList.add('typewriter-cursor');

            const timer = setInterval(() => {
                if (charIdx < quote.length) {
                    scrollBody.innerHTML += quote[charIdx];
                    charIdx++;
                } else {
                    clearInterval(timer);
                    scrollBody.classList.remove('typewriter-cursor');
                }
            }, 45);
            activeIntervals.push(timer);
        });
    }
}

// Procedural thumping logic for heartbeat synthesizer sound
function playThump(freq, start, duration, vol) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(0.01, start + duration);

    gainNode.gain.setValueAtTime(0.001, start);
    gainNode.gain.linearRampToValueAtTime(vol, start + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gainNode);
    gainNode.connect(masterGain);

    osc.start(start);
    osc.stop(start + duration);
}

function playHeartbeatDoubleThump() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    playThump(58, now, 0.12, 0.45);
    playThump(50, now + 0.24, 0.15, 0.35);
}


// ==========================================================================
// SECRET LOVE LETTER MODAL LOGIC
// ==========================================================================
const letterModal = document.getElementById('letter-modal');
const closeLetterBtn = document.getElementById('close-letter');
const letterBody = document.getElementById('love-letter-body');

const loveLetterText = `To the most beautiful person in the world,

Happy Birthday Pagol 🎂✨

Today is all about celebrating YOU—your cute laugh, your gorgeous eyes, your endless kindness, and the incredible light you bring into my life every single day. 

I built this magical portal to show you a piece of my heart. I hope these interactive games, tricks, and custom-tuned synth loops made you smile. From the runaway buttons to the matched memory symbols, every single pixel was structured with love for you.

You deserve all the happiness, warmth, and dreams your heart can hold. May this birthday be the start of a year filled with wonderful adventures, endless smiles, and beautiful memories we will make together.

Thank you for being my love. I love you, now and always.

Happy Birthday, My Love! ❤️`;

let typewriterTimer = null;
function startTypewriter(text) {
    letterBody.innerHTML = "";
    letterBody.classList.add('typewriter-cursor');
    let idx = 0;

    if (typewriterTimer) clearInterval(typewriterTimer);

    typewriterTimer = setInterval(() => {
        if (idx < text.length) {
            letterBody.innerHTML += text[idx];
            idx++;
            const container = letterBody.parentElement;
            container.scrollTop = container.scrollHeight;
        } else {
            clearInterval(typewriterTimer);
            letterBody.classList.remove('typewriter-cursor');
        }
    }, 45);
}

function openLetterModal() {
    letterModal.classList.remove('hidden');
    spawnExplosion(window.innerWidth / 2, window.innerHeight / 2, 'heart', 30);
    startTypewriter(loveLetterText);
}

function closeLetterModal() {
    letterModal.classList.add('hidden');
    if (typewriterTimer) clearInterval(typewriterTimer);
    letterBody.innerHTML = "";
}

closeLetterBtn.addEventListener('click', closeLetterModal);
letterModal.addEventListener('click', (e) => {
    if (e.target === letterModal) closeLetterModal();
});


// ==========================================================================
// CONFESSIONS PARCHMENT MOUNT/DISMOUNT
// ==========================================================================
const scrollModal = document.getElementById('scroll-modal');
const closeScrollBtn = document.getElementById('close-scroll');
const scrollBody = document.getElementById('scroll-body');

const jarQuotes = [
    "In a room full of art, I would still stare at you. 💖",
    "My one and only love in the entire world is right next to you. 🌹",
    "You are the poem I never knew how to write, and this life is the story I always wanted to tell. 📖✨",
    "Every single day, I find myself loving you more than the day before. ❤️",
    "You make the mundane moments feel like magic. Thank you for being my favorite magic. ✨",
    "If I had a flower for every time I thought of you, I could walk through my garden forever. 🌸",
    "I choose you. And I'll choose you over and over and over. Without pause, without a doubt, in a heartbeat. 💓",
    "You are my absolute home, my peace, my heart's safe harbor. 🏠💕",
    "On your birthday, I want to promise you: my hand will always be yours to hold, whatever comes. 🤝❤️",
    "You are the light that makes my shadows beautiful. Happy Birthday, my love. 🎂🌟"
];
let lastQuoteIdx = -1;

function closeScrollModal() {
    scrollModal.classList.add('hidden');
}
closeScrollBtn.addEventListener('click', closeScrollModal);
scrollModal.addEventListener('click', (e) => {
    if (e.target === scrollModal) closeScrollModal();
});


// ==========================================================================
// CELEBRATION MODAL ALERTS BACKPORT
// ==========================================================================
const celebrationOverlay = document.getElementById('celebration-overlay');
document.getElementById('close-celebration').addEventListener('click', () => {
    celebrationOverlay.classList.add('hidden');
});
