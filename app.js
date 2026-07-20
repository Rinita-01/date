// Romantic Date Proposal & Mini-Games JavaScript Engine

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const canvas = document.getElementById('bg-canvas');
  const messageText = document.getElementById('message-text');
  
  // Game Modals & Dashboard
  const mainPortal = document.getElementById('main-portal');
  const finalePortal = document.getElementById('finale-portal');
  const gameModal = document.getElementById('game-modal');
  const gameModalTitle = document.getElementById('game-modal-title');
  const gamePlayArea = document.getElementById('game-play-area');
  const gameSuccessBanner = document.getElementById('game-success-banner');
  const gameSuccessMsg = document.getElementById('game-success-msg');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const successContinueBtn = document.getElementById('success-continue-btn');
  
  const dashboardCompletedTxt = document.getElementById('dashboard-completed-txt');
  const dashboardProgressBar = document.getElementById('dashboard-progress-bar');
  const dashboardProgressPct = document.getElementById('dashboard-progress-pct');
  const gameLauncherCards = document.querySelectorAll('.game-launcher-card');
  
  // Hidden Hearts Game HUD
  const hiddenHeartsStatus = document.getElementById('hidden-hearts-status');
  const heartsFoundCount = document.getElementById('hearts-found-count');

  // Proposal YES/NO & Date Planner elements
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const buttonsContainer = document.getElementById('buttons-container');
  const celebrationSection = document.getElementById('celebration-section');
  const proposalCard = document.getElementById('proposal-card');
  
  const inputDate = document.getElementById('date-val');
  const inputTime = document.getElementById('time-val');
  const inputLocation = document.getElementById('location-val');
  
  const countDays = document.getElementById('days');
  const countHours = document.getElementById('hours');
  const countMinutes = document.getElementById('minutes');
  const countSeconds = document.getElementById('seconds');
  const countdownTitle = document.getElementById('countdown-title');
  
  // Floating Music Controller
  const audioBtn = document.getElementById('audio-btn');
  const audioIconPlay = document.getElementById('audio-icon-play');
  const audioIconMute = document.getElementById('audio-icon-mute');
  
  // Carousel elements
  const slides = document.querySelectorAll('.carousel-slide');
  const arrowPrev = document.querySelector('.carousel-arrow.prev');
  const arrowNext = document.querySelector('.carousel-arrow.next');
  const dotsContainer = document.querySelector('.carousel-dots');

  // --- Constants & Global States ---
  let isMuted = true;
  let synthInterval = null;
  let audioCtx = null;
  
  // Progress tracking
  let completedGames = new Set();
  let currentActiveGame = null;
  
  // Carousel State
  let currentSlideIndex = 0;
  let carouselInterval = null;

  // Escaping "No" Button State
  let noEscapeCount = 0;
  const noMessages = [
    "Are you sure? 🥺",
    "Think again 🥺",
    "Pretty please? ❤️",
    "Give me one chance ❤️",
    "You know you want to 😉",
    "Are you really sure? 🙈",
    "I'll buy you food! 🍕",
    "Pretty please with cherry on top? 🍒",
    "Please say Yes! 💕",
    "Okay, fine, no more choices!"
  ];

  let countdownTimerId = null;

  // --- 1. Background Particle System (Hearts & Sparkles) ---
  const ctx = canvas.getContext('2d');
  let particles = [];
  const maxParticles = 50;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() {
      this.reset();
      this.y = Math.random() * canvas.height;
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + Math.random() * 20;
      this.size = Math.random() * 12 + 6;
      this.speedY = Math.random() * 0.7 + 0.2;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.4 + 0.2;
      this.colorType = Math.floor(Math.random() * 3);
      this.type = Math.random() > 0.4 ? 'heart' : 'sparkle';
      this.wobbleSpeed = Math.random() * 0.02 + 0.01;
      this.wobbleValue = Math.random() * 100;
    }

    update() {
      this.y -= this.speedY;
      this.wobbleValue += this.wobbleSpeed;
      this.x += Math.sin(this.wobbleValue) * 0.4;

      if (this.y < 80) {
        this.opacity -= 0.008;
      }
      if (this.y < 0 || this.opacity <= 0) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      
      let fillColor;
      if (this.colorType === 0) fillColor = '#ff7597'; // Pink
      else if (this.colorType === 1) fillColor = '#b29dd6'; // Lavender
      else fillColor = '#ffd3b6'; // Peach

      ctx.fillStyle = fillColor;

      if (this.type === 'heart') {
        ctx.beginPath();
        const topCurveHeight = this.size * 0.3;
        ctx.moveTo(this.x, this.y + topCurveHeight);
        ctx.bezierCurveTo(this.x - this.size / 2, this.y - topCurveHeight, this.x - this.size, this.y + this.size / 3, this.x, this.y + this.size);
        ctx.bezierCurveTo(this.x + this.size, this.y + this.size / 3, this.x + this.size / 2, this.y - topCurveHeight, this.x, this.y + topCurveHeight);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.size / 2);
        ctx.quadraticCurveTo(this.x, this.y, this.x + this.size / 2, this.y);
        ctx.quadraticCurveTo(this.x, this.y, this.x, this.y + this.size / 2);
        ctx.quadraticCurveTo(this.x, this.y, this.x - this.size / 2, this.y);
        ctx.quadraticCurveTo(this.x, this.y, this.x, this.y - this.size / 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Confetti Particle System
  let confettiParticles = [];
  const confettiCanvas = document.getElementById('confetti-canvas');
  const cCtx = confettiCanvas.getContext('2d');

  function resizeConfettiCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();

  class Confetti {
    constructor(x, y) {
      this.x = x || window.innerWidth / 2;
      this.y = y || window.innerHeight / 2 + 100;
      this.size = Math.random() * 10 + 6;
      this.speedY = Math.random() * -10 - 5;
      this.speedX = (Math.random() - 0.5) * 12;
      this.gravity = 0.25;
      this.opacity = 1;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = (Math.random() - 0.5) * 8;
      this.color = ['#ff7597', '#ff9ebb', '#e2d9f3', '#ffd3b6', '#ffffff'][Math.floor(Math.random() * 5)];
      this.shape = Math.random() > 0.4 ? 'heart' : 'circle';
    }

    update() {
      this.speedY += this.gravity;
      this.x += this.speedX;
      this.y += this.speedY;
      this.rotation += this.rotationSpeed;
      this.opacity -= 0.012;

      return this.opacity > 0;
    }

    draw() {
      cCtx.save();
      cCtx.globalAlpha = this.opacity;
      cCtx.translate(this.x, this.y);
      cCtx.rotate((this.rotation * Math.PI) / 180);
      cCtx.fillStyle = this.color;

      if (this.shape === 'heart') {
        cCtx.beginPath();
        const topCurveHeight = this.size * 0.3;
        cCtx.moveTo(0, topCurveHeight);
        cCtx.bezierCurveTo(-this.size/2, -topCurveHeight, -this.size, this.size/3, 0, this.size);
        cCtx.bezierCurveTo(this.size, this.size/3, this.size/2, -topCurveHeight, 0, topCurveHeight);
        cCtx.closePath();
        cCtx.fill();
      } else {
        cCtx.beginPath();
        cCtx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
        cCtx.fill();
      }
      cCtx.restore();
    }
  }

  function initParticles() {
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new Particle());
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    if (confettiParticles.length > 0) {
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiParticles = confettiParticles.filter(c => {
        const alive = c.update();
        if (alive) c.draw();
        return alive;
      });
    }

    requestAnimationFrame(animate);
  }

  initParticles();
  animate();

  function launchConfettiShower(x, y) {
    for (let i = 0; i < 80; i++) {
      setTimeout(() => {
        confettiParticles.push(new Confetti(x, y));
      }, Math.random() * 300);
    }
  }


  // --- 2. Typewriter Effect ---
  const introMessage = "Hey cutie... I have a set of challenges designed just for you! Solve them all to unlock a very special question... 💖";
  let letterIndex = 0;

  function typeWriter() {
    if (letterIndex < introMessage.length) {
      messageText.textContent += introMessage.charAt(letterIndex);
      letterIndex++;
      setTimeout(typeWriter, 50);
    }
  }
  setTimeout(typeWriter, 800);


  // --- 3. Audio Synthesizer Loop ---
  function initAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function playSparkleNote(frequency, type = 'sine', duration = 1.0) {
    if (isMuted) return;
    initAudioContext();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  // Soft romantic progression chord chords notes
  const melodyNotes = [
    261.63, 329.63, 392.00, 493.88, // Cmaj7 notes
    220.00, 261.63, 329.63, 392.00, // Am7 notes
    174.61, 220.00, 261.63, 329.63, // Fmaj7 notes
    196.00, 246.94, 293.66, 349.23  // G7 notes
  ];
  let noteIdx = 0;

  function startMelodyPlayback() {
    if (synthInterval) clearInterval(synthInterval);
    
    synthInterval = setInterval(() => {
      if (isMuted) return;
      initAudioContext();
      if (audioCtx.state === 'suspended') return;

      const baseFreq = melodyNotes[noteIdx];
      
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = baseFreq;
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
      
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1000;
      
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.5);
      
      if (noteIdx % 4 === 0) {
        const oscSub = audioCtx.createOscillator();
        const gainSub = audioCtx.createGain();
        oscSub.type = 'triangle';
        oscSub.frequency.value = baseFreq / 2;
        gainSub.gain.setValueAtTime(0.03, audioCtx.currentTime);
        gainSub.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 2.5);
        oscSub.connect(gainSub);
        gainSub.connect(audioCtx.destination);
        oscSub.start();
        oscSub.stop(audioCtx.currentTime + 2.5);
      }

      noteIdx = (noteIdx + 1) % melodyNotes.length;
    }, 800);
  }

  function toggleMute() {
    isMuted = !isMuted;
    initAudioContext();

    if (!isMuted) {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      audioIconPlay.style.display = 'none';
      audioIconMute.style.display = 'block';
      startMelodyPlayback();
      playSparkleNote(523.25, 'triangle', 0.8);
      setTimeout(() => playSparkleNote(659.25, 'triangle', 0.8), 120);
      setTimeout(() => playSparkleNote(783.99, 'triangle', 0.8), 240);
    } else {
      audioIconPlay.style.display = 'block';
      audioIconMute.style.display = 'none';
      if (synthInterval) {
        clearInterval(synthInterval);
        synthInterval = null;
      }
    }
  }

  audioBtn.addEventListener('click', toggleMute);


  // --- 4. Game Modals Launching & Success Handlers ---
  
  function openGameModal(gameId) {
    currentActiveGame = gameId;
    gameModal.style.display = 'flex';
    gameSuccessBanner.style.display = 'none';
    gamePlayArea.style.display = 'flex';
    
    // Set Game Title
    const titles = {
      1: "Catch My Heart ❤️",
      2: "Memory Match 💕",
      3: "Love Quiz 💌",
      4: "Heart Maze 💖",
      5: "Spin the Date Wheel 🎡",
      6: "Love Puzzle 🧩",
      7: "Find the Hidden Hearts 💝",
      8: "Feed Teddy 🧸",
      9: "Love Compatibility Meter 💘",
      10: "Balloon Pop 🎈"
    };
    gameModalTitle.textContent = titles[gameId];
    
    // Clean and initialize game screen
    gamePlayArea.innerHTML = '';
    
    // Play modal bell note
    playSparkleNote(440, 'sine', 0.6);
    
    initGameLogic(gameId);
  }

  function closeGameModal() {
    // If closing Game 7 before completing, clean up the hidden hearts
    if (currentActiveGame === 7 && !completedGames.has(7)) {
      document.querySelectorAll('.scattered-heart').forEach(h => h.remove());
      hiddenHeartsStatus.classList.remove('active');
    }
    
    // Stop any custom animation frames or intervals
    if (activeGameLoopId) {
      cancelAnimationFrame(activeGameLoopId);
      activeGameLoopId = null;
    }
    if (activeGameIntervalId) {
      clearInterval(activeGameIntervalId);
      activeGameIntervalId = null;
    }

    gameModal.style.display = 'none';
    currentActiveGame = null;
    playSparkleNote(330, 'sine', 0.4);
  }

  closeModalBtn.addEventListener('click', closeGameModal);

  function completeGame(gameId, successMessage) {
    // Stop game loops/intervals
    if (activeGameLoopId) cancelAnimationFrame(activeGameLoopId);
    if (activeGameIntervalId) clearInterval(activeGameIntervalId);

    // Save completion state
    completedGames.add(gameId);
    
    // Update Dashboard Metrics
    updateLoveScoreDashboard();

    // Trigger local Confetti
    launchConfettiShower(window.innerWidth / 2, window.innerHeight / 2 - 100);
    
    // Chime play
    playSparkleNote(523.25, 'triangle', 0.5);
    setTimeout(() => playSparkleNote(659.25, 'triangle', 0.5), 100);
    setTimeout(() => playSparkleNote(783.99, 'triangle', 0.5), 200);

    // Display Success Screen in modal
    gamePlayArea.style.display = 'none';
    gameSuccessMsg.innerHTML = successMessage;
    gameSuccessBanner.style.display = 'flex';
  }

  successContinueBtn.addEventListener('click', () => {
    gameModal.style.display = 'none';
    
    // Check if user completed all 10 levels
    if (completedGames.size >= 10) {
      triggerGrandFinale();
    }
  });

  function updateLoveScoreDashboard() {
    const totalCount = completedGames.size;
    dashboardCompletedTxt.textContent = totalCount;
    
    const percentage = totalCount * 10;
    dashboardProgressBar.style.width = `${percentage}%`;
    dashboardProgressPct.textContent = `Love Score: ${percentage}%`;
    
    // Update launcher card badges
    gameLauncherCards.forEach(card => {
      const cardGameId = parseInt(card.getAttribute('data-game'));
      if (completedGames.has(cardGameId)) {
        const badge = card.querySelector('.game-card-status');
        badge.className = "game-card-status status-completed";
        badge.innerHTML = "✅ Solved";
      }
    });
  }

  // Attach launcher click events
  gameLauncherCards.forEach(card => {
    card.addEventListener('click', () => {
      const gameId = parseInt(card.getAttribute('data-game'));
      openGameModal(gameId);
    });
  });


  // --- 5. THE 10 MINI-GAMES PLAY ENGINE ---
  let activeGameLoopId = null;
  let activeGameIntervalId = null;

  function initGameLogic(id) {
    if (id === 1) runGameCatchMyHeart();
    else if (id === 2) runGameMemoryMatch();
    else if (id === 3) runGameLoveQuiz();
    else if (id === 4) runGameHeartMaze();
    else if (id === 5) runGameSpinWheel();
    else if (id === 6) runGameLovePuzzle();
    else if (id === 7) runGameHiddenHearts();
    else if (id === 8) runGameFeedTeddy();
    else if (id === 9) runGameLoveMeter();
    else if (id === 10) runGameBalloonPop();
  }

  // --- GAME 1: CATCH MY HEART ---
  function runGameCatchMyHeart() {
    gamePlayArea.innerHTML = `
      <div class="game-score-board">
        <span>⏰ Time: <strong id="g1-time">30</strong>s</span>
        <span>💖 Caught: <strong id="g1-score">0</strong>/12</span>
      </div>
      <canvas class="catch-canvas" id="catch-canvas" width="360" height="250"></canvas>
      <input type="range" min="0" max="100" value="50" class="mobile-slider-input" id="catch-slider">
      <p style="font-size:0.8rem;color:#8c7a82;margin-top:0.5rem;text-align:center;">
        Drag slider or move mouse to slide the pink basket!
      </p>
    `;

    const gCanvas = document.getElementById('catch-canvas');
    const gCtx = gCanvas.getContext('2d');
    const scoreVal = document.getElementById('g1-score');
    const timeVal = document.getElementById('g1-time');
    const slider = document.getElementById('catch-slider');

    let score = 0;
    let timer = 30;
    let basketX = gCanvas.width / 2;
    const basketWidth = 60;
    const basketHeight = 15;
    let fallingHearts = [];

    // Timer countdown
    activeGameIntervalId = setInterval(() => {
      timer--;
      timeVal.textContent = timer;
      if (timer <= 0) {
        clearInterval(activeGameIntervalId);
        if (score >= 8) {
          completeGame(1, "You caught every piece of my heart ❤️");
        } else {
          // Soft failure, give them pass anyway so they don't get frustrated, but show cute warning
          completeGame(1, "You caught " + score + " hearts! That's plenty of love ❤️");
        }
      }
    }, 1000);

    // Mouse movement inside canvas
    gCanvas.addEventListener('mousemove', (e) => {
      const rect = gCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      basketX = Math.max(basketWidth / 2, Math.min(gCanvas.width - basketWidth / 2, x));
      slider.value = (basketX / gCanvas.width) * 100;
    });

    // Touch support / Slider input
    slider.addEventListener('input', () => {
      const pct = parseFloat(slider.value) / 100;
      basketX = pct * (gCanvas.width - basketWidth) + basketWidth / 2;
    });

    class FallingHeart {
      constructor() {
        this.x = Math.random() * (gCanvas.width - 20) + 10;
        this.y = -10;
        this.size = Math.random() * 8 + 8;
        this.speed = Math.random() * 2 + 1.5;
      }
      update() {
        this.y += this.speed;
        
        // Basket Collision detection
        if (
          this.y + this.size >= gCanvas.height - basketHeight &&
          this.x >= basketX - basketWidth / 2 &&
          this.x <= basketX + basketWidth / 2
        ) {
          score++;
          scoreVal.textContent = score;
          playSparkleNote(500 + score * 30, 'sine', 0.2);
          
          if (score >= 12) {
            completeGame(1, "You caught every piece of my heart ❤️");
          }
          return false; // delete heart
        }
        return this.y < gCanvas.height;
      }
      draw() {
        gCtx.fillStyle = '#ff7597';
        gCtx.beginPath();
        const topCurveHeight = this.size * 0.3;
        gCtx.moveTo(this.x, this.y + topCurveHeight);
        gCtx.bezierCurveTo(this.x - this.size / 2, this.y - topCurveHeight, this.x - this.size, this.y + this.size / 3, this.x, this.y + this.size);
        gCtx.bezierCurveTo(this.x + this.size, this.y + this.size / 3, this.x + this.size / 2, this.y - topCurveHeight, this.x, this.y + topCurveHeight);
        gCtx.closePath();
        gCtx.fill();
      }
    }

    function gameLoop() {
      gCtx.clearRect(0, 0, gCanvas.width, gCanvas.height);

      // Draw Basket
      gCtx.fillStyle = '#b29dd6';
      gCtx.beginPath();
      gCtx.roundRect(basketX - basketWidth / 2, gCanvas.height - basketHeight - 5, basketWidth, basketHeight, 6);
      gCtx.fill();
      gCtx.fillStyle = '#e2d9f3';
      gCtx.fillText("BASKET", basketX - 18, gCanvas.height - 10);

      // Spawn rate
      if (Math.random() < 0.035) {
        fallingHearts.push(new FallingHeart());
      }

      fallingHearts = fallingHearts.filter(h => {
        const alive = h.update();
        if (alive) h.draw();
        return alive;
      });

      if (currentActiveGame === 1 && !completedGames.has(1)) {
        activeGameLoopId = requestAnimationFrame(gameLoop);
      }
    }
    gameLoop();
  }

  // --- GAME 2: MEMORY MATCH ---
  function runGameMemoryMatch() {
    gamePlayArea.innerHTML = `
      <div class="memory-grid" id="memory-grid"></div>
    `;
    const grid = document.getElementById('memory-grid');
    const items = ['❤️', '🌹', '💌', '🧸', '💍', '🎀'];
    const deck = [...items, ...items];
    
    // Shuffle
    deck.sort(() => Math.random() - 0.5);

    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let matchedPairs = 0;

    deck.forEach((emoji, index) => {
      const card = document.createElement('div');
      card.className = 'memory-card';
      card.dataset.emoji = emoji;
      card.dataset.index = index;

      card.innerHTML = `
        <div class="memory-card-inner">
          <div class="memory-card-front">?</div>
          <div class="memory-card-back">${emoji}</div>
        </div>
      `;

      card.addEventListener('click', () => {
        if (lockBoard) return;
        if (card === firstCard) return;
        if (card.classList.contains('flipped')) return;

        card.classList.add('flipped');
        playSparkleNote(350, 'sine', 0.25);

        if (!firstCard) {
          firstCard = card;
          return;
        }

        secondCard = card;
        checkForMatch();
      });

      grid.appendChild(card);
    });

    function checkForMatch() {
      const isMatch = firstCard.dataset.emoji === secondCard.dataset.emoji;
      if (isMatch) {
        disableCards();
      } else {
        unflipCards();
      }
    }

    function disableCards() {
      matchedPairs++;
      playSparkleNote(600, 'triangle', 0.35);
      resetBoard();
      if (matchedPairs === items.length) {
        setTimeout(() => {
          completeGame(2, "You know my heart so well ❤️");
        }, 600);
      }
    }

    function unflipCards() {
      lockBoard = true;
      setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        playSparkleNote(220, 'sine', 0.2);
        resetBoard();
      }, 900);
    }

    function resetBoard() {
      [firstCard, secondCard] = [null, null];
      lockBoard = false;
    }
  }

  // --- GAME 3: LOVE QUIZ ---
  function runGameLoveQuiz() {
    const quizQuestions = [
      {
        q: "Where should we go on our first date? 🗺️",
        opts: ["Cozy Candlelit Dinner 🍷", "Warm Coffee Shop ☕", "Scenic Beach Sunset Picnic 🏖", "Fun Carnival Arcade 🎡"]
      },
      {
        q: "Which dessert should we share? 🍰",
        opts: ["Chocolate Strawberry Waffle 🧇", "Sweet Red Velvet Cake 🍰", "Warm Apple Pie with Ice Cream 🥧", "Sundae with Two Spoons 🍨"]
      },
      {
        q: "What's the perfect movie night snack? 🍿",
        opts: ["Hot Buttered Popcorn 🍿", "Sweet Cotton Candy 🍭", "Chocolates and Gummy Bears 🍬", "Fresh Strawberries & Cream 🍓"]
      },
      {
        q: "Beach or mountains? 🌄",
        opts: ["Sandy beach and ocean waves 🌊", "Cozy mountain cabin in the mist 🌫️", "Both, as long as it's with you! ❤️", "A quiet forest path walk 🌲"]
      },
      {
        q: "Coffee date or dinner date? 🥞",
        opts: ["Cozy morning coffee date ☕", "Elegant romantic dinner date 🥂", "Late night ice cream drive 🍦", "Home-cooked meal together 🍝"]
      }
    ];

    let currentQ = 0;

    function renderQuestion() {
      const current = quizQuestions[currentQ];
      gamePlayArea.innerHTML = `
        <div class="quiz-container">
          <p style="font-size:0.8rem;color:#ff7597;font-weight:600;margin-bottom:0.5rem;">Question ${currentQ + 1} of 5</p>
          <div class="quiz-question">${current.q}</div>
          <div class="quiz-options">
            ${current.opts.map((o, i) => `<button class="quiz-opt-btn" data-opt="${i}">${o}</button>`).join('')}
          </div>
        </div>
      `;

      document.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          // Play positive note
          playSparkleNote(400 + currentQ * 80, 'triangle', 0.3);
          
          currentQ++;
          if (currentQ < quizQuestions.length) {
            renderQuestion();
          } else {
            completeGame(3, "We are perfectly in sync! 💖");
          }
        });
      });
    }

    renderQuestion();
  }

  // --- GAME 4: HEART MAZE ---
  function runGameHeartMaze() {
    gamePlayArea.innerHTML = `
      <canvas class="maze-canvas" id="maze-canvas" width="280" height="280"></canvas>
      <div class="maze-controls">
        <button class="maze-btn btn-up" id="m-up">▲</button>
        <button class="maze-btn btn-left" id="m-left">◀</button>
        <button class="maze-btn btn-down" id="m-down">▼</button>
        <button class="maze-btn btn-right" id="m-right">▶</button>
      </div>
      <p style="font-size:0.8rem;color:#8c7a82;margin-top:0.5rem;text-align:center;">
        Use buttons or keyboard arrows to guide the pink heart to the red heart!
      </p>
    `;

    const mCanvas = document.getElementById('maze-canvas');
    const mCtx = mCanvas.getContext('2d');
    
    // Grid: 8x8 static maze where 0 is path, 1 is wall
    const grid = [
      [0, 0, 1, 0, 0, 0, 0, 0],
      [1, 0, 1, 0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0, 1, 0],
      [0, 0, 0, 0, 1, 0, 0, 0],
      [1, 1, 1, 0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 0, 0, 0]
    ];

    const cellSize = mCanvas.width / 8;
    let player = { x: 0, y: 0 };
    const goal = { x: 7, y: 7 };

    function drawMaze() {
      mCtx.clearRect(0, 0, mCanvas.width, mCanvas.height);
      
      // Draw grid walls
      mCtx.fillStyle = '#e2d9f3';
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (grid[r][c] === 1) {
            mCtx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
          }
        }
      }

      // Draw Goal (Red Heart)
      mCtx.font = '24px Outfit';
      mCtx.fillText("❤️", goal.x * cellSize + 5, goal.y * cellSize + cellSize - 8);

      // Draw Player (Pink Heart)
      mCtx.font = '24px Outfit';
      mCtx.fillText("💖", player.x * cellSize + 5, player.y * cellSize + cellSize - 8);
    }

    function movePlayer(dx, dy) {
      const nextX = player.x + dx;
      const nextY = player.y + dy;

      if (nextX >= 0 && nextX < 8 && nextY >= 0 && nextY < 8) {
        if (grid[nextY][nextX] === 0) {
          player.x = nextX;
          player.y = nextY;
          playSparkleNote(250 + (player.x + player.y) * 20, 'sine', 0.15);
          drawMaze();
          
          if (player.x === goal.x && player.y === goal.y) {
            setTimeout(() => {
              completeGame(4, "You found the way to my heart ❤️");
            }, 200);
          }
        }
      }
    }

    // Controls listeners
    document.getElementById('m-up').addEventListener('click', () => movePlayer(0, -1));
    document.getElementById('m-down').addEventListener('click', () => movePlayer(0, 1));
    document.getElementById('m-left').addEventListener('click', () => movePlayer(-1, 0));
    document.getElementById('m-right').addEventListener('click', () => movePlayer(1, 0));

    // Keyboard support
    const handleKeys = (e) => {
      if (currentActiveGame !== 4) return;
      if (e.key === 'ArrowUp') movePlayer(0, -1);
      else if (e.key === 'ArrowDown') movePlayer(0, 1);
      else if (e.key === 'ArrowLeft') movePlayer(-1, 0);
      else if (e.key === 'ArrowRight') movePlayer(1, 0);
    };
    window.addEventListener('keydown', handleKeys);
    
    drawMaze();
  }

  // --- GAME 5: SPIN THE DATE WHEEL ---
  function runGameSpinWheel() {
    gamePlayArea.innerHTML = `
      <div class="wheel-container">
        <canvas class="wheel-canvas" id="wheel-canvas" width="240" height="240"></canvas>
        <button class="spin-btn" id="spin-btn">Spin the Wheel! 🎡</button>
      </div>
    `;

    const wCanvas = document.getElementById('wheel-canvas');
    const wCtx = wCanvas.getContext('2d');
    const spinBtn = document.getElementById('spin-btn');

    const options = [
      "Pizza 🍕", "Coffee ☕", "Movie 🎬", "Sunset Walk 🌅",
      "Ice Cream 🍦", "Bowling 🎳", "Carnival 🎡", "Beach Picnic 🏖"
    ];
    const colors = ["#ff7597", "#ff9ebb", "#e2d9f3", "#ffd3b6", "#fff0f3", "#ffc2d1", "#d4ccd4", "#e8e5ff"];
    
    let currentAngle = 0;
    let spinSpeed = 0;
    let isSpinning = false;

    function drawWheel() {
      const center = wCanvas.width / 2;
      wCtx.clearRect(0, 0, wCanvas.width, wCanvas.height);
      const arcSize = (Math.PI * 2) / options.length;

      // Draw slices
      options.forEach((opt, idx) => {
        wCtx.beginPath();
        wCtx.fillStyle = colors[idx];
        wCtx.moveTo(center, center);
        wCtx.arc(center, center, center - 5, currentAngle + idx * arcSize, currentAngle + (idx + 1) * arcSize);
        wCtx.lineTo(center, center);
        wCtx.fill();
        wCtx.strokeStyle = 'rgba(255,255,255,0.4)';
        wCtx.lineWidth = 2;
        wCtx.stroke();

        // Draw Text
        wCtx.save();
        wCtx.translate(center, center);
        wCtx.rotate(currentAngle + idx * arcSize + arcSize / 2);
        wCtx.textAlign = "right";
        wCtx.fillStyle = "#4a3e43";
        wCtx.font = "bold 11px Outfit";
        wCtx.fillText(opt, center - 20, 5);
        wCtx.restore();
      });

      // Draw central pin indicator arrow
      wCtx.fillStyle = '#ff4f79';
      wCtx.beginPath();
      wCtx.moveTo(center - 10, 10);
      wCtx.lineTo(center + 10, 10);
      wCtx.lineTo(center, 25);
      wCtx.closePath();
      wCtx.fill();
    }

    function rotateWheel() {
      if (spinSpeed > 0.01) {
        currentAngle += spinSpeed;
        spinSpeed *= 0.982; // decel friction
        
        // play tick audio clicking sounds occasionally
        if (Math.random() < 0.1) {
          playSparkleNote(440, 'sine', 0.05);
        }
        
        drawWheel();
        activeGameLoopId = requestAnimationFrame(rotateWheel);
      } else {
        isSpinning = false;
        spinSpeed = 0;
        
        // Calculate selected slice
        const totalSlices = options.length;
        const arcSize = (Math.PI * 2) / totalSlices;
        
        // Arrow is pointing down at center, top of the wheel is at index calculation
        // Angle 3 * PI / 2 points straight up. Selected offset:
        let normalizedAngle = (Math.PI * 2 - (currentAngle % (Math.PI * 2))) % (Math.PI * 2);
        // Add offset to locate top slice
        let topSliceIndex = Math.floor(((normalizedAngle + Math.PI / 2) % (Math.PI * 2)) / arcSize);
        topSliceIndex = (topSliceIndex) % totalSlices;
        
        const finalSelect = options[topSliceIndex];
        completeGame(5, "The stars have chosen our activity: <strong>" + finalSelect + "</strong>! ✨");
      }
    }

    spinBtn.addEventListener('click', () => {
      if (isSpinning) return;
      isSpinning = true;
      spinBtn.disabled = true;
      spinSpeed = Math.random() * 0.4 + 0.35; // initial velocity
      rotateWheel();
    });

    drawWheel();
  }

  // --- GAME 6: LOVE PUZZLE (Swapping Tiles) ---
  function runGameLovePuzzle() {
    gamePlayArea.innerHTML = `
      <div class="puzzle-grid" id="puzzle-grid"></div>
      <p style='font-size:0.8rem;color:#8c7a82;margin-top:0.4rem;text-align:center;'>
        Click two puzzle pieces to swap their positions. Solve the picture! ☕️
      </p>
    `;

    const grid = document.getElementById('puzzle-grid');
    // Using absolute path/fallback for image
    const imgUrl = "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=240&h=240&fit=crop";
    
    // Tiles coordinate mapping (0 to 8 represent grid)
    let tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    // Shuffle
    tiles.sort(() => Math.random() - 0.5);

    let selectedTile = null;

    function renderPuzzle() {
      grid.innerHTML = '';
      tiles.forEach((tileIndex, positionIndex) => {
        const div = document.createElement('div');
        div.className = 'puzzle-tile';
        if (selectedTile === positionIndex) {
          div.classList.add('selected');
        }

        // Calculate background-position offset based on original tile coordinate index
        const col = tileIndex % 3;
        const row = Math.floor(tileIndex / 3);
        const xOffset = -col * 80;
        const yOffset = -row * 80;
        
        div.style.backgroundImage = `url('${imgUrl}')`;
        div.style.backgroundPosition = `${xOffset}px ${yOffset}px`;
        
        div.addEventListener('click', () => {
          playSparkleNote(380, 'sine', 0.15);
          if (selectedTile === null) {
            selectedTile = positionIndex;
            renderPuzzle();
          } else {
            // Swap
            const temp = tiles[selectedTile];
            tiles[selectedTile] = tiles[positionIndex];
            tiles[positionIndex] = temp;
            selectedTile = null;
            renderPuzzle();
            checkWin();
          }
        });

        grid.appendChild(div);
      });
    }

    function checkWin() {
      const won = tiles.every((val, idx) => val === idx);
      if (won) {
        setTimeout(() => {
          completeGame(6, "Together, we complete the picture ❤️");
        }, 400);
      }
    }

    renderPuzzle();
  }

  // --- GAME 7: FIND THE HIDDEN HEARTS ---
  let hiddenHeartsFound = 0;
  function runGameHiddenHearts() {
    gamePlayArea.innerHTML = `
      <div style="text-align:center;">
        <p style="font-size:1.05rem;line-height:1.6;margin-bottom:1.5rem;color:#4a3e43;">
          I've hidden <strong>10 tiny sparkling hearts</strong> all over the landing page! 💝<br>
          Close this modal, scan the page carefully, and tap every heart you see.
        </p>
        <button class="btn btn-yes" id="start-search-btn">
          <span>Start Finding! 🔍</span>
        </button>
      </div>
    `;

    document.getElementById('start-search-btn').addEventListener('click', () => {
      // Close modal to let user look around
      gameModal.style.display = 'none';
      
      // Spawn 10 hearts absolute positioned
      spawnHiddenHearts();
      
      // Show bottom HUD
      hiddenHeartsFound = 0;
      heartsFoundCount.textContent = 0;
      hiddenHeartsStatus.classList.add('active');
      playSparkleNote(600, 'triangle', 0.5);
    });
  }

  function spawnHiddenHearts() {
    // Clear old hearts if any
    document.querySelectorAll('.scattered-heart').forEach(h => h.remove());

    // Layout areas coordinates (random safe percentage bounds)
    for (let i = 0; i < 10; i++) {
      const heart = document.createElement('div');
      heart.className = 'scattered-heart';
      
      // Generate coordinates around scroll height
      const bodyHeight = document.documentElement.scrollHeight - 200;
      const left = Math.max(10, Math.random() * (window.innerWidth - 50));
      const top = Math.max(100, Math.random() * bodyHeight);

      heart.style.left = `${left}px`;
      heart.style.top = `${top}px`;
      
      // Small SVG Heart shape
      heart.innerHTML = `
        <svg viewBox="0 0 24 24" style="width:100%;height:100%;fill:#ff7597;">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      `;

      heart.addEventListener('click', () => {
        heart.style.transform = 'scale(2)';
        heart.style.opacity = '0';
        setTimeout(() => heart.remove(), 400);

        hiddenHeartsFound++;
        heartsFoundCount.textContent = hiddenHeartsFound;
        
        // Pop sound
        playSparkleNote(500 + hiddenHeartsFound * 60, 'sine', 0.25);
        launchConfettiShower(heart.getBoundingClientRect().left, heart.getBoundingClientRect().top);

        if (hiddenHeartsFound >= 10) {
          // Hide HUD
          hiddenHeartsStatus.classList.remove('active');
          
          // Reopen modal to show victory
          setTimeout(() => {
            openGameModal(7);
            completeGame(7, "You found every piece of my love ❤️");
          }, 800);
        }
      });

      document.body.appendChild(heart);
    }
  }

  // --- GAME 8: FEED THE TEDDY ---
  function runGameFeedTeddy() {
    gamePlayArea.innerHTML = `
      <div class="teddy-container">
        <!-- Cute SVG Teddy Bear -->
        <svg class="teddy-svg" id="teddy-svg" viewBox="0 0 100 100">
          <!-- Ears -->
          <circle cx="28" cy="28" r="14" fill="#a07c5a"/>
          <circle cx="28" cy="28" r="8" fill="#ffd1c2"/>
          <circle cx="72" cy="28" r="14" fill="#a07c5a"/>
          <circle cx="72" cy="28" r="8" fill="#ffd1c2"/>
          <!-- Head -->
          <circle cx="50" cy="50" r="30" fill="#a07c5a"/>
          <!-- Snout -->
          <ellipse cx="50" cy="62" rx="14" ry="10" fill="#ffffff"/>
          <path d="M50 56l-3-3h6z" fill="#4a3e43"/> <!-- Nose -->
          <!-- Mouth line -->
          <path d="M50 62v4c-2 0-3-1-3-1 M50 62c2 0 3-1 3-1" stroke="#4a3e43" stroke-width="2" fill="none"/>
          <!-- Eyes -->
          <circle cx="38" cy="46" r="4.5" fill="#4a3e43"/>
          <circle cx="62" cy="46" r="4.5" fill="#4a3e43"/>
          <circle cx="39" cy="45" r="1.5" fill="#ffffff"/>
          <circle cx="63" cy="45" r="1.5" fill="#ffffff"/>
        </svg>
        
        <p style="font-size:0.82rem;color:#8c7a82;margin-top:0.4rem;text-align:center;">
          Hearts are floating! Click or tap them to feed the hungry teddy bear! 🧸
        </p>

        <div class="teddy-status-bar-container">
          <div class="teddy-status-bar" id="teddy-bar"></div>
        </div>
        
        <div class="teddy-feed-area" id="teddy-feed-area"></div>
      </div>
    `;

    const feedArea = document.getElementById('teddy-feed-area');
    const teddyBar = document.getElementById('teddy-bar');
    const teddySvg = document.getElementById('teddy-svg');
    let feedCount = 0;

    function spawnTeddyHeart() {
      if (currentActiveGame !== 8 || completedGames.has(8)) return;

      const heart = document.createElement('div');
      heart.className = 'teddy-falling-heart';
      
      const left = Math.random() * (feedArea.clientWidth - 30);
      const top = Math.random() * (feedArea.clientHeight - 30);
      heart.style.left = `${left}px`;
      heart.style.top = `${top}px`;

      // Random slow scale motion
      heart.style.animationDuration = `${Math.random() * 2 + 2}s`;
      
      heart.innerHTML = `
        <svg viewBox="0 0 24 24" style="width:100%;height:100%;">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      `;

      heart.addEventListener('click', () => {
        // Feed animation into mouth center
        const areaRect = feedArea.getBoundingClientRect();
        const teddyRect = teddySvg.getBoundingClientRect();

        const targetX = (teddyRect.left + teddyRect.width / 2) - areaRect.left;
        const targetY = (teddyRect.top + teddyRect.height / 2 + 10) - areaRect.top;

        heart.style.transition = 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
        heart.style.left = `${targetX - 13}px`;
        heart.style.top = `${targetY - 13}px`;
        heart.style.transform = 'scale(0.2)';
        heart.style.opacity = '0.3';
        
        teddySvg.style.transform = 'scale(1.1)';
        playSparkleNote(300 + feedCount * 100, 'sine', 0.2);

        setTimeout(() => {
          heart.remove();
          teddySvg.style.transform = 'scale(1.0)';
          
          feedCount++;
          const pct = feedCount * 20;
          teddyBar.style.width = `${pct}%`;
          
          if (feedCount >= 5) {
            completeGame(8, "Teddy approves our date! ❤️");
          }
        }, 500);
      });

      feedArea.appendChild(heart);
      setTimeout(() => {
        if (heart) heart.remove();
      }, 5000);
    }

    activeGameIntervalId = setInterval(spawnTeddyHeart, 1200);
  }

  // --- GAME 9: LOVE COMPATIBILITY METER ---
  function runGameLoveMeter() {
    gamePlayArea.innerHTML = `
      <div class="meter-form">
        <div class="names-inputs-row">
          <input type="text" class="name-input-box" id="n1" placeholder="Your Name" value="You">
          <div class="meter-heart-divider">❤️</div>
          <input type="text" class="name-input-box" id="n2" placeholder="Boyfriend Name" value="Me">
        </div>
        
        <button class="spin-btn" id="measure-btn" style="width:100%;margin-top:0.5rem;">
          Measure Compatibility 💘
        </button>

        <div class="compatibility-scanner-wrapper" id="scanner-wrap">
          <div class="compatibility-scanner-bar"></div>
        </div>

        <div class="meter-result-display" id="meter-res" style="display:none;">
          <div class="compatibility-pct" id="res-pct">99%</div>
          <div class="compatibility-tag" id="res-tag">Soulmates 💕</div>
        </div>
      </div>
    `;

    const measureBtn = document.getElementById('measure-btn');
    const scannerWrap = document.getElementById('scanner-wrap');
    const meterRes = document.getElementById('meter-res');
    const resPct = document.getElementById('res-pct');
    const resTag = document.getElementById('res-tag');

    measureBtn.addEventListener('click', () => {
      measureBtn.disabled = true;
      scannerWrap.style.display = 'block';
      meterRes.style.display = 'none';
      playSparkleNote(280, 'sine', 1.0);

      // Simple ticking pitch arpeggio during scan
      let scanPitch = 300;
      const scanPitchInterval = setInterval(() => {
        playSparkleNote(scanPitch, 'sine', 0.1);
        scanPitch += 50;
      }, 250);

      setTimeout(() => {
        clearInterval(scanPitchInterval);
        scannerWrap.style.display = 'none';
        
        // Match percentage 95% to 100%
        const score = Math.floor(Math.random() * 6) + 95;
        resPct.textContent = `${score}%`;
        
        const tags = [
          "Perfect Match ❤️", "Soulmates 💕", "Meant To Be 💖", "Infinite Love ♾️"
        ];
        const randomTag = tags[Math.floor(Math.random() * tags.length)];
        resTag.textContent = randomTag;
        
        meterRes.style.display = 'flex';
        playSparkleNote(600, 'triangle', 0.5);

        setTimeout(() => {
          completeGame(9, "Our compatibility is off the charts: <strong>" + score + "% (" + randomTag + ")</strong>! ♾️");
        }, 1500);

      }, 1500);
    });
  }

  // --- GAME 10: BALLOON POP ---
  function runGameBalloonPop() {
    gamePlayArea.innerHTML = `
      <div class="game-score-board">
        <span>🎈 Popped: <strong id="g10-score">0</strong>/8</span>
      </div>
      <div class="balloon-playground" id="balloon-area"></div>
      <div id="balloon-toast" class="balloon-bubble-message" style="display:none;"></div>
    `;

    const playground = document.getElementById('balloon-area');
    const scoreVal = document.getElementById('g10-score');
    const toast = document.getElementById('balloon-toast');

    let popCount = 0;
    const balloonQuotes = [
      "You're amazing ❤️",
      "You make me smile every single day.",
      "You're my absolute favorite person.",
      "I like you even more than pizza 🍕.",
      "One more reason to smile! ✨",
      "I can't wait for our cozy dates.",
      "You are the sweetness in my life 🍦.",
      "You hold the key to my heart 🗝️."
    ];

    const balloonColors = ['#ff7597', '#ff9ebb', '#e2d9f3', '#ffd3b6', '#ffc2d1'];

    function spawnGameBalloon() {
      if (currentActiveGame !== 10 || completedGames.has(10)) return;

      const balloon = document.createElement('div');
      balloon.className = 'game-balloon';
      
      const left = Math.random() * (playground.clientWidth - 60);
      balloon.style.left = `${left}px`;
      
      // Randomize float speed
      const speed = Math.random() * 2 + 3; // 3 to 5 seconds
      balloon.style.animationDuration = `${speed}s`;

      const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
      balloon.style.backgroundColor = color;
      balloon.style.color = '#fff';

      // Small tie thread string
      const string = document.createElement('div');
      string.className = 'game-balloon-string';
      balloon.appendChild(string);
      
      balloon.addEventListener('click', () => {
        balloon.remove();
        popCount++;
        scoreVal.textContent = popCount;

        // Visual pop particles
        triggerBalloonPopParticles(left + 22, color);

        // Play pop sound
        playSparkleNote(700 + popCount * 80, 'triangle', 0.2);

        // Show romantic quote toast
        const quote = balloonQuotes[(popCount - 1) % balloonQuotes.length];
        toast.textContent = quote;
        toast.style.display = 'block';

        if (popCount >= 8) {
          setTimeout(() => {
            completeGame(10, "You pop my heart with joy! 🎈");
          }, 1200);
        }
      });

      playground.appendChild(balloon);
      setTimeout(() => {
        if (balloon) balloon.remove();
      }, speed * 1000);
    }

    function triggerBalloonPopParticles(x, color) {
      // Simple absolute particle bursts inside balloon area container
      for (let i = 0; i < 12; i++) {
        const p = document.createElement('div');
        p.className = 'pop-particle';
        p.style.backgroundColor = color;
        p.style.left = `${x}px`;
        p.style.top = '100px';

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;
        const dx = Math.cos(angle) * speed * 15;
        const dy = Math.sin(angle) * speed * 15;
        
        p.style.setProperty('--dx', `${dx}px`);
        p.style.setProperty('--dy', `${dy}px`);

        playground.appendChild(p);
        setTimeout(() => p.remove(), 500);
      }
    }

    activeGameIntervalId = setInterval(spawnGameBalloon, 1000);
  }


  // --- 6. Reasons Why I Like You Carousel ---
  function renderCarouselDots() {
    dotsContainer.innerHTML = '';
    slides.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.className = `carousel-dot ${idx === 0 ? 'active' : ''}`;
      dot.addEventListener('click', () => showSlide(idx));
      dotsContainer.appendChild(dot);
    });
  }

  function showSlide(index) {
    if (index === currentSlideIndex) return;
    
    slides[currentSlideIndex].classList.remove('active');
    slides[currentSlideIndex].classList.add('prev-slide');
    
    const prevIdx = currentSlideIndex;
    setTimeout(() => {
      slides[prevIdx].classList.remove('prev-slide');
    }, 500);

    currentSlideIndex = index;
    slides[currentSlideIndex].classList.add('active');

    const dots = dotsContainer.querySelectorAll('.carousel-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlideIndex);
    });

    playSparkleNote(380 + index * 30, 'sine', 0.2);
    resetCarouselTimer();
  }

  function nextSlide() {
    let nextIdx = currentSlideIndex + 1;
    if (nextIdx >= slides.length) nextIdx = 0;
    showSlide(nextIdx);
  }

  function prevSlide() {
    let prevIdx = currentSlideIndex - 1;
    if (prevIdx < 0) prevIdx = slides.length - 1;
    showSlide(prevIdx);
  }

  arrowNext.addEventListener('click', nextSlide);
  arrowPrev.addEventListener('click', prevSlide);

  function resetCarouselTimer() {
    if (carouselInterval) clearInterval(carouselInterval);
    carouselInterval = setInterval(nextSlide, 5000);
  }

  renderCarouselDots();
  resetCarouselTimer();


  // --- 7. THE GRAND FINALE PROPOSAL ACTIONS ---

  function triggerGrandFinale() {
    // Hide main launcher dashboard portal
    mainPortal.style.opacity = '0';
    mainPortal.style.transform = 'scale(0.95)';
    mainPortal.style.transition = 'all 0.8s ease';
    
    setTimeout(() => {
      mainPortal.style.display = 'none';
      finalePortal.style.display = 'block';
      
      // Launch massive confetti & celebratory sound
      launchConfettiShower(window.innerWidth / 2, window.innerHeight / 2 - 100);
      playSparkleNote(440, 'triangle', 0.8);
      setTimeout(() => playSparkleNote(554.37, 'triangle', 0.8), 150);
      setTimeout(() => playSparkleNote(659.25, 'triangle', 0.8), 300);
      setTimeout(() => playSparkleNote(880.00, 'triangle', 0.8), 450);
    }, 800);
  }

  // --- No Button Avoidance Game ---
  function getContainerBoundaries() {
    const margin = 80;
    const maxX = window.innerWidth - margin * 2;
    const maxY = window.innerHeight - margin * 2;
    return {
      x: Math.max(margin, Math.random() * maxX),
      y: Math.max(margin, Math.random() * maxY)
    };
  }

  function escapeNoButton() {
    noEscapeCount++;
    
    if (!btnNo.classList.contains('btn-no-escaped')) {
      btnNo.classList.add('btn-no-escaped');
    }

    const target = getContainerBoundaries();
    btnNo.style.left = `${target.x}px`;
    btnNo.style.top = `${target.y}px`;

    const shrinkFactor = Math.max(0.6, 1 - (noEscapeCount * 0.05));
    const randomRotate = (Math.random() - 0.5) * 30;
    btnNo.style.transform = `scale(${shrinkFactor}) rotate(${randomRotate}deg)`;

    const msgIndex = Math.min(noEscapeCount - 1, noMessages.length - 1);
    btnNo.innerHTML = `🙈 ${noMessages[msgIndex]}`;

    if (noEscapeCount >= 11) {
      btnNo.innerHTML = "💖 YES!";
      btnNo.className = "btn btn-yes";
      btnNo.style.position = "static";
      btnNo.style.transform = "none";
      btnNo.style.left = "auto";
      btnNo.style.top = "auto";
      
      btnNo.removeEventListener('mouseover', escapeNoButton);
      btnNo.removeEventListener('touchstart', escapeNoButton);
      btnNo.addEventListener('click', acceptProposal);
    }
    
    playSparkleNote(180 + Math.random() * 120, 'sine', 0.2);
  }

  btnNo.addEventListener('mouseover', escapeNoButton);
  btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault();
    escapeNoButton();
  });

  // --- Yes Button Click Accept Proposal ---
  function acceptProposal() {
    launchConfettiShower();
    playAcceptChime();

    // Fade out proposal card
    proposalCard.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    proposalCard.style.opacity = '0';
    proposalCard.style.transform = 'scale(0.9)';
    
    setTimeout(() => {
      proposalCard.style.display = 'none';
      celebrationSection.style.display = 'block';
      
      // Auto-set tomorrow date values
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(19, 0, 0, 0);
      
      inputDate.value = tomorrow.toISOString().split('T')[0];
      inputTime.value = "19:00";
      inputLocation.value = "A cozy candlelit restaurant ✨";
      
      updateCountdown();
      startCountdownTimer();
    }, 600);
  }

  btnYes.addEventListener('click', acceptProposal);

  function playAcceptChime() {
    if (isMuted) return;
    initAudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    const now = audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    
    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + index * 0.08);
      
      gain.gain.setValueAtTime(0.08, now + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.08 + 0.6);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + index * 0.08);
      osc.stop(now + index * 0.08 + 0.6);
    });
  }

  // --- Countdown Ticker ---
  function updateCountdown() {
    const dateVal = inputDate.value;
    const timeVal = inputTime.value || "00:00";
    
    if (!dateVal) {
      countdownTitle.textContent = "Please select a date!";
      return;
    }
    
    const targetDate = new Date(`${dateVal}T${timeVal}`);
    const now = new Date();
    const difference = targetDate - now;

    if (difference <= 0) {
      countdownTitle.textContent = "It's date time! ❤️ See you there!";
      countDays.textContent = "00";
      countHours.textContent = "00";
      countMinutes.textContent = "00";
      countSeconds.textContent = "00";
      return;
    }

    countdownTitle.textContent = "Countdown to our special date:";
    
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    countDays.textContent = String(days).padStart(2, '0');
    countHours.textContent = String(hours).padStart(2, '0');
    countMinutes.textContent = String(minutes).padStart(2, '0');
    countSeconds.textContent = String(seconds).padStart(2, '0');
  }

  function startCountdownTimer() {
    if (countdownTimerId) clearInterval(countdownTimerId);
    countdownTimerId = setInterval(updateCountdown, 1000);
  }

  inputDate.addEventListener('input', updateCountdown);
  inputTime.addEventListener('input', updateCountdown);
});
