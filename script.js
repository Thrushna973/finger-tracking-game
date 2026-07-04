/**
 * Neon Finger Racer - Main JavaScript File
 * Structured into modular engines for Sound, Hand Tracking, Particles, and Game Core.
 */

// ============================================================================
// 1. SOUND ENGINE (Synthesized Retro Arcade Audio via Web Audio API)
// ============================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isMuted = false;
    this.bgmInterval = null;
    this.bgmIndex = 0;
    
    // Retro chord progression: C minor, Eb major, G minor, F major (4/4 time)
    this.bgmNotes = [
      // Bar 1: C minor
      { note: 130.81, duration: 0.4 }, // C3
      { note: 155.56, duration: 0.4 }, // Eb3
      { note: 196.00, duration: 0.4 }, // G3
      { note: 155.56, duration: 0.4 }, // Eb3
      // Bar 2: Eb major
      { note: 155.56, duration: 0.4 }, // Eb3
      { note: 196.00, duration: 0.4 }, // G3
      { note: 233.08, duration: 0.4 }, // Bb3
      { note: 196.00, duration: 0.4 }, // G3
      // Bar 3: G minor
      { note: 196.00, duration: 0.4 }, // G3
      { note: 233.08, duration: 0.4 }, // Bb3
      { note: 293.66, duration: 0.4 }, // D4
      { note: 233.08, duration: 0.4 }, // Bb3
      // Bar 4: F major
      { note: 174.61, duration: 0.4 }, // F3
      { note: 220.00, duration: 0.4 }, // A3
      { note: 261.63, duration: 0.4 }, // C4
      { note: 220.00, duration: 0.4 }  // A3
    ];
  }

  init() {
    if (this.ctx) return;
    
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime); // Low default volume
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn("Web Audio API not supported in this browser:", e);
    }
  }

  resumeContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMute(mute) {
    this.isMuted = mute;
    if (!this.masterGain) return;
    
    if (mute) {
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.stopBGM();
    } else {
      this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.resumeContext();
      this.startBGM();
    }
  }

  // Play a simple synthesized sound effect
  playLaser() {
    if (!this.ctx || this.isMuted) return;
    this.resumeContext();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    // Rapid frequency sweep downwards for arcade laser feel
    osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playExplosion() {
    if (!this.ctx || this.isMuted) return;
    this.resumeContext();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
    // Slow deep sweep down
    osc.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + 0.4);
    
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.45);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.45);
  }

  playPowerup() {
    if (!this.ctx || this.isMuted) return;
    this.resumeContext();

    // Arpeggio sound (two quick consecutive ascending notes)
    const now = this.ctx.currentTime;
    
    const playNote = (freq, startTime, duration) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    playNote(300, now, 0.1);
    playNote(600, now + 0.08, 0.15);
    playNote(900, now + 0.16, 0.25);
  }

  playBeep(isHigh = false) {
    if (!this.ctx || this.isMuted) return;
    this.resumeContext();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isHigh ? 880 : 440, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playGameOver() {
    if (!this.ctx || this.isMuted) return;
    this.resumeContext();

    const now = this.ctx.currentTime;
    const playSadNote = (freq, delay, duration) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      
      gain.gain.setValueAtTime(0.25, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, now + delay + duration);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + delay);
      osc.stop(now + delay + duration);
    };

    playSadNote(330, 0, 0.2);     // E4
    playSadNote(311.13, 0.2, 0.2); // Eb4
    playSadNote(293.66, 0.4, 0.2); // D4
    playSadNote(220.00, 0.6, 0.5); // A3
  }

  // Neon-arcade atmospheric background track (scheduled beats)
  startBGM() {
    if (!this.ctx || this.isMuted) return;
    this.stopBGM();
    
    const playBgmStep = () => {
      if (this.isMuted) return;
      const stepData = this.bgmNotes[this.bgmIndex];
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(stepData.note, this.ctx.currentTime);
      
      // Low volume, smooth pad synth feel
      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.04, this.ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + stepData.duration);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start();
      osc.stop(this.ctx.currentTime + stepData.duration);
      
      this.bgmIndex = (this.bgmIndex + 1) % this.bgmNotes.length;
    };

    // Schedule next note every 400ms
    this.bgmInterval = setInterval(playBgmStep, 400);
  }

  stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

// ============================================================================
// 2. HAND TRACKER (MediaPipe Hands Wrapper + Adaptive Jitter Filters)
// ============================================================================
class HandTracker {
  constructor(videoElement, pipCanvasElement, onResultsCallback) {
    this.video = videoElement;
    this.pipCanvas = pipCanvasElement;
    this.pipCtx = pipCanvasElement.getContext('2d');
    this.onResults = onResultsCallback;
    this.hands = null;
    this.camera = null;
    
    // Smoothing states
    this.smoothedX = 0.5;
    this.smoothedY = 0.5;
    this.hasPrevPosition = false;
    this.lastTrackingTime = 0;
    this.isTracking = false;
    
    // Double Exponential Smoothing / Adaptive Lerp parameters
    this.minLerp = 0.04;    // Heavy smoothing for tiny/stationary movement
    this.maxLerp = 0.35;    // Low latency response for fast sweeps
    this.maxDistance = 0.1; // Distance threshold for max responsiveness
    
    // Speed estimation for latency prediction
    this.vx = 0;
    this.vy = 0;
    this.predictionFactor = 0.15; // Extrapolates position based on speed
    
    this.onError = null;
    this.onHandLost = null;
    this.onHandFound = null;
    
    // Setup PIP canvas dimensions
    this.pipCanvas.width = 160;
    this.pipCanvas.height = 120;
  }

  async init() {
    try {
      // Validate browser compatibility
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API is not supported in this browser environment.");
      }

      // Initialize MediaPipe Hands
      this.hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      this.hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1, // Balanced setting: 0 is light, 1 is balanced, 2 is heavy
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.65
      });

      this.hands.onResults((results) => this.handleResults(results));

      // Trigger Camera connection
      await this.startCamera();
      
    } catch (e) {
      console.error("Sensor initialization error:", e);
      if (this.onError) this.onError(e);
    }
  }

  async startCamera() {
    try {
      // Request webcam with 640x480 resolution (optimized for fast tracking)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user"
        },
        audio: false
      });
      
      this.video.srcObject = stream;
      
      // Use MediaPipe's Camera utility for consistent frame delivery
      this.camera = new Camera(this.video, {
        onFrame: async () => {
          if (this.hands) {
            await this.hands.send({ image: this.video });
          }
        },
        width: 640,
        height: 480
      });
      
      await this.camera.start();
    } catch (e) {
      console.error("Camera access failed:", e);
      if (this.onError) this.onError(e);
    }
  }

  handleResults(results) {
    const now = performance.now();
    let indexFinger = null;
    let handDetected = false;

    // Clear PIP canvas and draw mirrored camera video frame
    this.pipCtx.clearRect(0, 0, this.pipCanvas.width, this.pipCanvas.height);
    this.pipCtx.save();
    
    // Draw mirrored background
    this.pipCtx.translate(this.pipCanvas.width, 0);
    this.pipCtx.scale(-1, 1);
    this.pipCtx.drawImage(results.image, 0, 0, this.pipCanvas.width, this.pipCanvas.height);
    this.pipCtx.restore();

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      handDetected = true;
      const landmarks = results.multiHandLandmarks[0];
      
      // Index finger tip is landmark 8
      indexFinger = landmarks[8];
      
      // Draw tracked index tip indicator in the PIP feed
      this.drawPipTracker(indexFinger);
      
      // Apply smooth filtering
      this.filterCoordinates(indexFinger.x, indexFinger.y);
      this.lastTrackingTime = now;
      
      if (!this.isTracking) {
        this.isTracking = true;
        if (this.onHandFound) this.onHandFound();
      }
    } else {
      // Auto-reconnection logic: check if hand has been missing for > 400ms
      if (this.isTracking && (now - this.lastTrackingTime > 400)) {
        this.isTracking = false;
        this.hasPrevPosition = false;
        if (this.onHandLost) this.onHandLost();
      }
    }

    // Deliver results to the game loop
    this.onResults({
      detected: this.isTracking,
      x: this.smoothedX,
      y: this.smoothedY,
      // Add latency prediction coordinates
      predictedX: Math.max(0, Math.min(1, this.smoothedX + this.vx * this.predictionFactor)),
      predictedY: Math.max(0, Math.min(1, this.smoothedY + this.vy * this.predictionFactor))
    });
  }

  filterCoordinates(rawX, rawY) {
    if (!this.hasPrevPosition) {
      this.smoothedX = rawX;
      this.smoothedY = rawY;
      this.vx = 0;
      this.vy = 0;
      this.hasPrevPosition = true;
      return;
    }

    const dx = rawX - this.smoothedX;
    const dy = rawY - this.smoothedY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Adaptive smoothing factor based on speed (distance traveled in single frame)
    // Minimizes jitter when hand is static, responds immediately to fast sweeps
    const lerpFactor = this.minLerp + (this.maxLerp - this.minLerp) * Math.min(distance / this.maxDistance, 1);

    const prevX = this.smoothedX;
    const prevY = this.smoothedY;

    this.smoothedX += dx * lerpFactor;
    this.smoothedY += dy * lerpFactor;

    // Estimate speed/velocity for prediction
    this.vx = this.smoothedX - prevX;
    this.vy = this.smoothedY - prevY;
  }

  drawPipTracker(landmark) {
    // Map normalized coordinates to PIP canvas bounds (mirrored X)
    const x = (1 - landmark.x) * this.pipCanvas.width;
    const y = landmark.y * this.pipCanvas.height;

    // Draw index point glow
    this.pipCtx.beginPath();
    this.pipCtx.arc(x, y, 7, 0, 2 * Math.PI);
    this.pipCtx.fillStyle = 'rgba(0, 243, 255, 0.4)';
    this.pipCtx.fill();
    
    this.pipCtx.beginPath();
    this.pipCtx.arc(x, y, 3, 0, 2 * Math.PI);
    this.pipCtx.fillStyle = '#00f3ff';
    this.pipCtx.fill();
  }
}

// ============================================================================
// 3. PARTICLE SYSTEM (High-performance object pool, zero GC stuttering)
// ============================================================================
class Particle {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.size = 0;
    this.color = '';
    this.alpha = 0;
    this.decay = 0;
    this.active = false;
  }

  init(x, y, vx, vy, size, color, decay = 0.02) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.size = size;
    this.color = color;
    this.alpha = 1.0;
    this.decay = decay;
    this.active = true;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    // Add friction
    this.vx *= 0.98;
    this.vy *= 0.98;
    this.alpha -= this.decay;
    if (this.alpha <= 0) {
      this.active = false;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.shadowBlur = this.size * 2;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class ParticleSystem {
  constructor(maxParticles = 300) {
    // Pre-allocate array to avoid runtime garbage collection allocations
    this.pool = Array.from({ length: maxParticles }, () => new Particle());
  }

  spawn(x, y, vx, vy, size, color, decay) {
    // Find first inactive particle in pool
    const particle = this.pool.find(p => !p.active);
    if (particle) {
      particle.init(x, y, vx, vy, size, color, decay);
    }
  }

  spawnExplosion(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4.5;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const size = 2 + Math.random() * 4;
      const decay = 0.015 + Math.random() * 0.02;
      this.spawn(x, y, vx, vy, size, color, decay);
    }
  }

  spawnTrail(x, y, color) {
    // Light thruster trail particles drifting upwards
    const vx = (Math.random() - 0.5) * 0.8;
    const vy = 0.5 + Math.random() * 1.5;
    const size = 1.5 + Math.random() * 2;
    this.spawn(x, y, vx, vy, size, color, 0.04);
  }

  update() {
    for (const p of this.pool) {
      if (p.active) p.update();
    }
  }

  draw(ctx) {
    for (const p of this.pool) {
      if (p.active) p.draw(ctx);
    }
  }

  clear() {
    for (const p of this.pool) {
      p.active = false;
    }
  }
}

// ============================================================================
// 4. GAME ENGINE
// ============================================================================
const GAME_STATE = {
  LOADING: 'loading',
  MENU: 'menu',
  COUNTDOWN: 'countdown',
  PLAYING: 'playing',
  PAUSED: 'paused',
  HAND_LOST_PAUSE: 'hand_lost_pause',
  GAME_OVER: 'game_over'
};

class Game {
  constructor() {
    this.state = GAME_STATE.LOADING;
    
    // Canvas Setup
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    
    // Video elements
    this.video = document.getElementById('webcam');
    this.pipCanvas = document.getElementById('pip-canvas');
    
    // Sub-Systems
    this.sounds = new SoundEngine();
    this.particles = new ParticleSystem(350);
    this.tracker = null;
    
    // Game Entities
    this.player = {
      x: 0,
      y: 0,
      radius: 18,
      smoothedX: 0,
      smoothedY: 0,
      shieldActive: false,
      shieldTimeLeft: 0,
      color: '#00f3ff'
    };
    
    this.obstacles = [];
    this.powerups = [];
    this.starfield = [];
    
    // Game stats
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('neon_high_score') || '0', 10);
    this.level = 1;
    this.gameStartTime = 0;
    this.timeElapsed = 0;
    this.lastObstacleSpawn = 0;
    this.lastPowerupSpawn = 0;
    this.levelTimer = 0;
    
    // Configuration / Difficulty parameters
    this.obstacleSpawnInterval = 1200; // ms
    this.powerupSpawnInterval = 8000;  // ms
    this.baseSpeed = 3.5;
    
    // Loop/Control variables
    this.fps = 0;
    this.lastFrameTime = 0;
    this.lastFpsUpdate = 0;
    this.frameCount = 0;
    this.isMuted = false;
    this.pipVisible = true;
    
    // Tracking connection state
    this.fingerTracked = false;
    this.trackedCoords = { x: 0.5, y: 0.5, predictedX: 0.5, predictedY: 0.5 };
    
    // Bind UI & events
    this.bindEvents();
    this.resizeCanvas();
    this.initStarfield();
  }

  init() {
    // Initialise hand tracking module
    this.tracker = new HandTracker(this.video, this.pipCanvas, (results) => this.onTrackerResults(results));
    
    // Set callbacks
    this.tracker.onError = (e) => this.onTrackerError(e);
    this.tracker.onHandFound = () => this.onHandFound();
    this.tracker.onHandLost = () => this.onHandLost();
    
    this.tracker.init().then(() => {
      // Hide loading screen, show main menu
      this.sounds.init();
      this.setState(GAME_STATE.MENU);
      document.getElementById('loading-card').classList.add('hidden');
      document.getElementById('menu-card').classList.remove('hidden');
    });
  }

  bindEvents() {
    // Window Resize
    window.addEventListener('resize', () => this.resizeCanvas());
    
    // Buttons
    document.getElementById('btn-start').addEventListener('click', () => {
      this.sounds.resumeContext();
      this.sounds.playLaser();
      this.startCountdown();
    });

    document.getElementById('btn-hud-pause').addEventListener('click', () => this.pauseGame());
    document.getElementById('btn-resume').addEventListener('click', () => this.resumeGame());
    document.getElementById('btn-pause-restart').addEventListener('click', () => this.resetToMenu());
    
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.sounds.playLaser();
      this.startCountdown();
    });
    
    document.getElementById('btn-menu').addEventListener('click', () => this.resetToMenu());
    
    // Sound Toggle
    const soundBtn = document.getElementById('btn-hud-sound');
    soundBtn.addEventListener('click', () => {
      this.isMuted = !this.isMuted;
      this.sounds.setMute(this.isMuted);
      document.getElementById('sound-on-icon').classList.toggle('hidden', this.isMuted);
      document.getElementById('sound-off-icon').classList.toggle('hidden', !this.isMuted);
    });

    // PIP Toggle
    document.getElementById('btn-hud-pip').addEventListener('click', () => {
      this.pipVisible = !this.pipVisible;
      const pip = document.getElementById('camera-pip');
      if (this.pipVisible) {
        pip.classList.remove('minimized');
      } else {
        pip.classList.add('minimized');
      }
    });

    // Fullscreen Toggle
    document.getElementById('btn-hud-fullscreen').addEventListener('click', () => {
      this.toggleFullscreen();
    });
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    
    // Re-initialize player position to center
    if (this.state === GAME_STATE.LOADING || this.state === GAME_STATE.MENU) {
      this.player.x = this.canvas.width / 2;
      this.player.y = this.canvas.height / 2;
    }
  }

  initStarfield() {
    this.starfield = [];
    const count = 80;
    for (let i = 0; i < count; i++) {
      this.starfield.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        speed: 0.5 + Math.random() * 2.5,
        size: 0.5 + Math.random() * 1.5,
        color: Math.random() > 0.6 ? '#00f3ff' : '#ffffff'
      });
    }
  }

  setState(newState) {
    this.state = newState;
    
    // Handle UI Transitions
    document.getElementById('start-screen').classList.toggle('hidden', newState !== GAME_STATE.MENU && newState !== GAME_STATE.LOADING);
    document.getElementById('countdown-screen').classList.toggle('hidden', newState !== GAME_STATE.COUNTDOWN);
    document.getElementById('pause-screen').classList.toggle('hidden', newState !== GAME_STATE.PAUSED);
    document.getElementById('hand-lost-screen').classList.toggle('hidden', newState !== GAME_STATE.HAND_LOST_PAUSE);
    document.getElementById('gameover-screen').classList.toggle('hidden', newState !== GAME_STATE.GAME_OVER);
    
    const hud = document.getElementById('hud');
    hud.classList.toggle('hidden', newState !== GAME_STATE.PLAYING && newState !== GAME_STATE.PAUSED && newState !== GAME_STATE.HAND_LOST_PAUSE);
    
    if (newState === GAME_STATE.MENU) {
      document.getElementById('menu-high-score').textContent = this.formatScore(this.highScore);
    }
  }

  // ============================================================================
  // GAME STATES
  // ============================================================================
  
  startCountdown() {
    this.setState(GAME_STATE.COUNTDOWN);
    this.sounds.resumeContext();
    this.sounds.stopBGM();
    
    let countdownVal = 3;
    const cdNum = document.getElementById('countdown-number');
    cdNum.textContent = countdownVal;
    this.sounds.playBeep(false);

    const interval = setInterval(() => {
      countdownVal--;
      if (countdownVal > 0) {
        cdNum.textContent = countdownVal;
        this.sounds.playBeep(false);
      } else if (countdownVal === 0) {
        cdNum.textContent = "ENGAGE";
        cdNum.style.color = '#39ff14';
        this.sounds.playBeep(true);
      } else {
        clearInterval(interval);
        cdNum.style.color = ''; // Reset color
        this.startGame();
      }
    }, 1000);
  }

  startGame() {
    this.score = 0;
    this.level = 1;
    this.timeElapsed = 0;
    this.levelTimer = 0;
    this.gameStartTime = performance.now();
    this.obstacles = [];
    this.powerups = [];
    this.particles.clear();
    this.player.shieldActive = false;
    this.player.shieldTimeLeft = 0;
    
    // Difficulty Settings Reset
    this.obstacleSpawnInterval = 1250;
    this.baseSpeed = 3.5;
    
    this.updateHud();
    this.sounds.startBGM();
    this.setState(GAME_STATE.PLAYING);
  }

  pauseGame() {
    if (this.state === GAME_STATE.PLAYING) {
      this.setState(GAME_STATE.PAUSED);
      this.sounds.stopBGM();
    }
  }

  resumeGame() {
    if (this.state === GAME_STATE.PAUSED || this.state === GAME_STATE.HAND_LOST_PAUSE) {
      this.sounds.startBGM();
      this.setState(GAME_STATE.PLAYING);
    }
  }

  resetToMenu() {
    this.sounds.stopBGM();
    this.particles.clear();
    this.setState(GAME_STATE.MENU);
  }

  gameOver() {
    this.setState(GAME_STATE.GAME_OVER);
    this.sounds.stopBGM();
    this.sounds.playGameOver();
    
    // Display results
    document.getElementById('go-score').textContent = this.formatScore(this.score);
    
    const minutes = Math.floor(this.timeElapsed / 60);
    const seconds = Math.floor(this.timeElapsed % 60);
    document.getElementById('go-time').textContent = `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
    document.getElementById('go-level').textContent = this.level;

    // Check high score
    const newHigh = this.score > this.highScore;
    const newHighScoreTag = document.getElementById('new-high-score-tag');
    
    if (newHigh) {
      this.highScore = this.score;
      localStorage.setItem('neon_high_score', this.highScore);
      newHighScoreTag.style.display = 'block';
    } else {
      newHighScoreTag.style.display = 'none';
    }
  }

  // ============================================================================
  // HAND TRACKING EVENTS
  // ============================================================================
  
  onTrackerResults(results) {
    this.fingerTracked = results.detected;
    this.trackedCoords = results;
    
    const indicator = document.getElementById('tracking-indicator');
    if (this.fingerTracked) {
      indicator.classList.add('connected');
    } else {
      indicator.classList.remove('connected');
    }
  }

  onHandFound() {
    // If the game was paused because we lost tracking, auto-resume
    if (this.state === GAME_STATE.HAND_LOST_PAUSE) {
      this.resumeGame();
    }
  }

  onHandLost() {
    // If we're playing and lose the hand, auto-pause
    if (this.state === GAME_STATE.PLAYING) {
      this.setState(GAME_STATE.HAND_LOST_PAUSE);
      this.sounds.stopBGM();
    }
  }

  onTrackerError(error) {
    this.setState(GAME_STATE.LOADING);
    document.getElementById('error-screen').classList.remove('hidden');
    document.getElementById('loading-card').classList.add('hidden');
    document.getElementById('menu-card').classList.add('hidden');
    document.getElementById('error-message').textContent = 
      "Failed to access webcam. Please check permissions and connection, then try again.";
  }

  // ============================================================================
  // MAIN CORE RUN LOOP
  // ============================================================================
  
  run(time) {
    // Calculate Delta Time & FPS
    const dt = time - this.lastFrameTime;
    this.lastFrameTime = time;
    
    this.frameCount++;
    if (time > this.lastFpsUpdate + 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (time - this.lastFpsUpdate));
      this.frameCount = 0;
      this.lastFpsUpdate = time;
    }

    // Update & Draw depending on states
    this.update(dt);
    this.draw();

    // Infinite Loop handle using requestAnimationFrame
    requestAnimationFrame((t) => this.run(t));
  }

  update(dt) {
    // Stars move in all states except loading/error
    this.updateStarfield();

    if (this.state === GAME_STATE.PLAYING) {
      const now = performance.now();
      this.timeElapsed = (now - this.gameStartTime) / 1000;
      
      // Update Level/Difficulty every 15 seconds
      this.levelTimer += dt;
      if (this.levelTimer >= 15000) {
        this.levelTimer = 0;
        this.level++;
        this.baseSpeed += 0.8;
        this.obstacleSpawnInterval = Math.max(500, this.obstacleSpawnInterval - 120);
        this.sounds.playBeep(true); // Level up indicator chime
        this.updateHud();
      }

      // Increment Score based on time (10 pts per frame base)
      const multiplier = this.player.shieldActive ? 2 : 1; // Score double during shield
      this.score += Math.round((dt / 16) * 2 * multiplier);
      document.getElementById('hud-score').textContent = this.formatScore(this.score);
      document.getElementById('hud-multiplier').textContent = `x${multiplier}`;

      // Smoothly update player character position to match finger tip coords
      this.updatePlayerPosition();
      
      // Spawn Game Objects
      if (now - this.lastObstacleSpawn > this.obstacleSpawnInterval) {
        this.spawnObstacle();
        this.lastObstacleSpawn = now;
      }
      
      if (now - this.lastPowerupSpawn > this.powerupSpawnInterval) {
        this.spawnPowerup();
        this.lastPowerupSpawn = now;
      }

      // Update Active Entities
      this.updateObstacles();
      this.updatePowerups();
      this.updatePowerupTimers(dt);
    }
    
    // Always update particles
    this.particles.update();
  }

  draw() {
    // Clear Main Screen
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Starfield Background
    this.drawStarfield();

    // Draw active game elements
    this.particles.draw(this.ctx);

    if (this.state === GAME_STATE.PLAYING || this.state === GAME_STATE.PAUSED || this.state === GAME_STATE.HAND_LOST_PAUSE) {
      this.drawPowerups();
      this.drawObstacles();
      this.drawPlayer();
    }

    // Display FPS counter (Dev mode helper)
    this.ctx.save();
    this.ctx.font = '10px Share Tech Mono';
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.fillText(`FPS: ${this.fps}`, 24, window.innerHeight - 24);
    this.ctx.restore();
  }

  // ============================================================================
  // ENTITIES UPDATE & DRAW
  // ============================================================================

  updateStarfield() {
    const speedMultiplier = this.state === GAME_STATE.PLAYING ? 1.8 : 0.5;
    for (const star of this.starfield) {
      star.y += star.speed * speedMultiplier;
      if (star.y > this.canvas.height) {
        star.y = -5;
        star.x = Math.random() * this.canvas.width;
      }
    }
  }

  drawStarfield() {
    this.ctx.save();
    for (const star of this.starfield) {
      this.ctx.fillStyle = star.color;
      this.ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    this.ctx.restore();
  }

  updatePlayerPosition() {
    if (this.fingerTracked) {
      // Map normalized coordinates (0.0 to 1.0) to screen width/height
      // Note: we mirror the X coordinate horizontally (1 - x) to match intuitive camera controls
      const targetX = (1 - this.trackedCoords.predictedX) * this.canvas.width;
      const targetY = this.trackedCoords.predictedY * this.canvas.height;
      
      // Interpolate spaceship location smoothly to target
      this.player.x += (targetX - this.player.x) * 0.22;
      this.player.y += (targetY - this.player.y) * 0.22;
    }

    // Constrain player position to screen bounds
    this.player.x = Math.max(this.player.radius, Math.min(this.canvas.width - this.player.radius, this.player.x));
    this.player.y = Math.max(this.player.radius, Math.min(this.canvas.height - this.player.radius, this.player.y));

    // Spawn thruster trail particles at player tail
    this.particles.spawnTrail(this.player.x, this.player.y + 15, this.player.shieldActive ? '#ffe600' : '#00f3ff');
  }

  drawPlayer() {
    this.ctx.save();
    
    // Draw outer glow shadow
    this.ctx.shadowBlur = 22;
    this.ctx.shadowColor = this.player.shieldActive ? '#ffe600' : '#00f3ff';
    
    // Spaceship design (A futuristic arcade chevron)
    this.ctx.fillStyle = this.player.shieldActive ? '#ffe600' : '#00f3ff';
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2;
    
    this.ctx.beginPath();
    this.ctx.moveTo(this.player.x, this.player.y - 18);          // Nose
    this.ctx.lineTo(this.player.x + 15, this.player.y + 15);     // Right Wingtip
    this.ctx.lineTo(this.player.x, this.player.y + 6);           // Inner tail indent
    this.ctx.lineTo(this.player.x - 15, this.player.y + 15);     // Left Wingtip
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    // Draw active energy shield
    if (this.player.shieldActive) {
      this.ctx.strokeStyle = '#ffe600';
      this.ctx.lineWidth = 3;
      this.ctx.shadowColor = '#ffe600';
      this.ctx.shadowBlur = 18;
      this.ctx.beginPath();
      this.ctx.arc(this.player.x, this.player.y, this.player.radius * 2.0, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    
    this.ctx.restore();
  }

  spawnObstacle() {
    // Generate type: Normal (80%), Tracer (10%), Fast-demon (10%)
    const roll = Math.random();
    let type = 'normal';
    let size = 15 + Math.random() * 20;
    let speed = this.baseSpeed + Math.random() * 2;
    let color = '#ff007f'; // Neon magenta
    
    if (roll > 0.9) {
      type = 'tracer';
      size = 12;
      speed = this.baseSpeed * 0.9;
      color = '#ff9900'; // Neon orange
    } else if (roll > 0.8) {
      type = 'fast';
      size = 10;
      speed = this.baseSpeed * 1.6;
      color = '#ffe600'; // Neon yellow speed demon
    }

    const obs = {
      x: Math.random() * this.canvas.width,
      y: -30,
      radius: size,
      vx: type === 'tracer' ? (this.player.x - (Math.random() * this.canvas.width)) * 0.001 : 0,
      vy: speed,
      type: type,
      color: color,
      pulse: 0
    };
    
    this.obstacles.push(obs);
  }

  updateObstacles() {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.pulse += 0.05;
      
      obs.y += obs.vy;
      obs.x += obs.vx;

      // Handle offscreen cleanup
      if (obs.y > this.canvas.height + 40) {
        this.obstacles.splice(i, 1);
        continue;
      }

      // Check collision with Player
      const dx = obs.x - this.player.x;
      const dy = obs.y - this.player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = obs.radius + this.player.radius;

      if (dist < (this.player.shieldActive ? minDist + 15 : minDist)) {
        if (this.player.shieldActive) {
          // Shield absorbs obstacle: explode obstacle only
          this.sounds.playExplosion();
          this.particles.spawnExplosion(obs.x, obs.y, obs.color, 15);
          this.obstacles.splice(i, 1);
        } else {
          // Heavy ship hit: game over
          this.sounds.playExplosion();
          this.particles.spawnExplosion(this.player.x, this.player.y, '#00f3ff', 40);
          this.particles.spawnExplosion(obs.x, obs.y, obs.color, 25);
          this.gameOver();
        }
      }
    }
  }

  drawObstacles() {
    this.ctx.save();
    for (const obs of this.obstacles) {
      const sizePulse = obs.radius + Math.sin(obs.pulse) * 2;
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = obs.color;
      this.ctx.fillStyle = obs.color;
      
      this.ctx.beginPath();
      if (obs.type === 'fast') {
        // Draw diamond shapes for fast speed demons
        this.ctx.moveTo(obs.x, obs.y - sizePulse);
        this.ctx.lineTo(obs.x + sizePulse * 0.7, obs.y);
        this.ctx.lineTo(obs.x, obs.y + sizePulse);
        this.ctx.lineTo(obs.x - sizePulse * 0.7, obs.y);
        this.ctx.closePath();
      } else {
        // Draw circles for normal and tracer
        this.ctx.arc(obs.x, obs.y, sizePulse, 0, Math.PI * 2);
      }
      this.ctx.fill();
    }
    this.ctx.restore();
  }

  spawnPowerup() {
    // Only spawn powerups if there are less than 2 on screen to keep performance tidy
    if (this.powerups.length >= 2) return;

    // Powerup types: Shield (Yellow, 60%), Bomb (Green, 40%)
    const roll = Math.random();
    const type = roll > 0.4 ? 'shield' : 'bomb';
    const color = type === 'shield' ? '#ffe600' : '#39ff14';

    this.powerups.push({
      x: Math.random() * (this.canvas.width - 40) + 20,
      y: -30,
      radius: 14,
      vy: 2.2,
      type: type,
      color: color,
      pulse: 0
    });
  }

  updatePowerups() {
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.pulse += 0.08;
      p.y += p.vy;

      // Offscreen cleanup
      if (p.y > this.canvas.height + 40) {
        this.powerups.splice(i, 1);
        continue;
      }

      // Collision Check
      const dx = p.x - this.player.x;
      const dy = p.y - this.player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < p.radius + this.player.radius) {
        this.collectPowerup(p);
        this.powerups.splice(i, 1);
      }
    }
  }

  collectPowerup(powerup) {
    this.sounds.playPowerup();
    this.particles.spawnExplosion(powerup.x, powerup.y, powerup.color, 25);
    
    if (powerup.type === 'shield') {
      this.player.shieldActive = true;
      this.player.shieldTimeLeft = 6000; // 6 seconds duration
      document.getElementById('powerup-status').classList.remove('hidden');
      document.getElementById('powerup-name').textContent = "SHIELD ENGAGED";
      document.getElementById('powerup-timer-progress').style.backgroundColor = '#ffe600';
      document.getElementById('powerup-timer-progress').style.boxShadow = '0 0 10px #ffe600';
    } 
    else if (powerup.type === 'bomb') {
      // Clear Screen Bomb: explodes all current obstacles and gives bonus score
      this.score += this.obstacles.length * 150;
      
      // Trigger particles for each obstacle before clearing
      for (const obs of this.obstacles) {
        this.particles.spawnExplosion(obs.x, obs.y, obs.color, 12);
      }
      this.obstacles = [];
      
      // Flash screen logic (Brief shockwave drawn)
      this.triggerFlash();
    }
  }

  triggerFlash() {
    let opacity = 0.5;
    const flashEffect = () => {
      if (opacity <= 0) return;
      this.ctx.fillStyle = `rgba(57, 255, 20, ${opacity})`;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      opacity -= 0.05;
      requestAnimationFrame(flashEffect);
    };
    flashEffect();
  }

  updatePowerupTimers(dt) {
    if (this.player.shieldActive) {
      this.player.shieldTimeLeft -= dt;
      const progress = (this.player.shieldTimeLeft / 6000) * 100;
      document.getElementById('powerup-timer-progress').style.width = `${progress}%`;

      if (this.player.shieldTimeLeft <= 0) {
        this.player.shieldActive = false;
        document.getElementById('powerup-status').classList.add('hidden');
      }
    }
  }

  drawPowerups() {
    this.ctx.save();
    for (const p of this.powerups) {
      const sizePulse = p.radius + Math.sin(p.pulse) * 1.5;
      this.ctx.shadowBlur = 18;
      this.ctx.shadowColor = p.color;
      
      // Draw outer rotating triangle indicator for powerups
      this.ctx.strokeStyle = p.color;
      this.ctx.lineWidth = 1.5;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, sizePulse + 4, 0, Math.PI * 2);
      this.ctx.stroke();

      // Inner Core
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, sizePulse - 2, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Powerup icon indicator details (Cross for shield, Ring for Bomb)
      this.ctx.fillStyle = '#000000';
      this.ctx.font = 'bold 9px Orbitron';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(p.type === 'shield' ? 'S' : 'B', p.x, p.y);
    }
    this.ctx.restore();
  }

  // ============================================================================
  // HUD & HELPERS
  // ============================================================================

  updateHud() {
    document.getElementById('hud-level').textContent = this.level;
  }

  formatScore(score) {
    return score.toString().padStart(6, '0');
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn(`Error trying to enable fullscreen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }
}

// ============================================================================
// WINDOW LOADING & INITIALIZATION
// ============================================================================
window.addEventListener('load', () => {
  const game = new Game();
  game.init();
  
  // Start drawing frames immediately
  requestAnimationFrame((time) => game.run(time));
});
