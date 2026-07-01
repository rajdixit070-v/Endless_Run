const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const scoreContainer = document.getElementById('score-container');
const scoreEl = document.getElementById('score');
const coinsEl = document.getElementById('coins');
const startMenu = document.getElementById('start-menu');
const gameOverMenu = document.getElementById('game-over-menu');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const finalScoreEl = document.getElementById('final-score');
const highScoreEl = document.getElementById('high-score');

// Game constants
let GAME_WIDTH = 450;
let GAME_HEIGHT = 800;
let GROUND_Y = 640; // 80%

// Game variables
let animationId;
let isPlaying = false;
let score = 0;
let totalCoins = 0;
let frames = 0;
let baseSpeed = 5;
let speedMultiplier = 1;
let highScore = localStorage.getItem('neonRunnerHighScore') || 0;

// Systems & Entities
const audioManager = new AudioManager();
const particleSystem = new ParticleSystem();
let player;
let obstacleManager;
let collectibleManager;

function resize() {
    const container = document.getElementById('game-container');
    const rect = container.getBoundingClientRect();
    
    // Set logical canvas resolution
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;
    
    // Determine responsive ground level based on actual game height
    GROUND_Y = GAME_HEIGHT * 0.8;
}

function initGame() {
    resize();
    
    player = new Player(GAME_WIDTH, GAME_HEIGHT);
    obstacleManager = new ObstacleManager(GAME_WIDTH, GAME_HEIGHT, player.groundY);
    collectibleManager = new CollectibleManager(GAME_WIDTH, GAME_HEIGHT, player.groundY);
    
    highScoreEl.innerText = highScore;
    
    // Event listeners
    window.addEventListener('resize', resize);
    
    // Jump input handling
    const jumpAction = (e) => {
        if (!isPlaying) return;
        
        // Prevent default spacebar scrolling
        if (e.code === 'Space' || e.type === 'touchstart') {
             e.preventDefault();
        }
        
        if (!audioManager.initialized) {
            audioManager.init();
        }
        
        player.jump(audioManager, particleSystem);
    };

    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') jumpAction(e);
    });
    
    canvas.addEventListener('mousedown', jumpAction);
    canvas.addEventListener('touchstart', jumpAction, {passive: false});
    
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);
}

function startGame() {
    // Initialize audio on first user interaction
    audioManager.init();
    
    isPlaying = true;
    score = 0;
    totalCoins = 0;
    frames = 0;
    speedMultiplier = 1;
    
    scoreEl.innerText = score;
    coinsEl.innerText = totalCoins;
    
    startMenu.classList.add('hidden');
    gameOverMenu.classList.add('hidden');
    scoreContainer.classList.remove('hidden');
    
    player.reset();
    obstacleManager.reset();
    collectibleManager.reset();
    particleSystem.reset();
    
    if (animationId) cancelAnimationFrame(animationId);
    loop();
}

function gameOver() {
    isPlaying = false;
    audioManager.playHit();
    
    // Create explosion at player location
    particleSystem.emit(player.x + player.width/2, player.y + player.height/2, player.color, 30, 'burst');
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('neonRunnerHighScore', highScore);
    }
    
    finalScoreEl.innerText = score;
    highScoreEl.innerText = highScore;
    
    scoreContainer.classList.add('hidden');
    gameOverMenu.classList.remove('hidden');
}

function drawBackground() {
    // Fill deep dark background
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    
    // Draw ground line
    ctx.fillStyle = '#2a2a35';
    ctx.fillRect(0, player.groundY, GAME_WIDTH, GAME_HEIGHT - player.groundY);
    
    // Neon glow line for the ground
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#00eeff';
    ctx.strokeStyle = '#00eeff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, player.groundY);
    ctx.lineTo(GAME_WIDTH, player.groundY);
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Draw animated grid/speed lines on ground
    ctx.fillStyle = 'rgba(0, 238, 255, 0.2)';
    const lineXOffset = (frames * baseSpeed * speedMultiplier) % 50;
    for (let i = -50; i < GAME_WIDTH + 50; i += 50) {
        ctx.beginPath();
        // create angled lines for pseudo 3d effect or simple vertical lines
        ctx.moveTo(i - lineXOffset, player.groundY);
        ctx.lineTo(i - lineXOffset - 50, GAME_HEIGHT);
        ctx.stroke();
    }
}

function update() {
    if (!isPlaying) {
        // Even when dead, update particles for the explosion
        particleSystem.update();
        return;
    }
    
    frames++;
    
    // Increase speed slightly over time
    if (frames % 600 === 0) { // every 10 seconds approx
        speedMultiplier += 0.1;
    }
    
    // Score based on survival frames (every 10 frames = 1 point)
    if (frames % 10 === 0) {
        score++;
        scoreEl.innerText = score;
    }

    player.update(particleSystem);
    obstacleManager.update(baseSpeed, speedMultiplier);
    collectibleManager.update(baseSpeed, speedMultiplier, obstacleManager);
    particleSystem.update();
    
    // Check Collectibles
    const coinsCollected = collectibleManager.checkCollection(player, particleSystem, audioManager);
    if (coinsCollected > 0) {
        totalCoins += coinsCollected;
        score += coinsCollected * 10; // Bonus points for coins
        coinsEl.innerText = totalCoins;
        scoreEl.innerText = score;
    }

    // Check Obstacles Collisions
    if (obstacleManager.checkCollision(player)) {
        gameOver();
    }
}

function draw() {
    drawBackground();
    
    player.draw(ctx);
    obstacleManager.draw(ctx);
    collectibleManager.draw(ctx);
    particleSystem.draw(ctx);
}

function loop() {
    update();
    draw();
    
    // We continue looping even if not playing to render menu/death particles
    animationId = requestAnimationFrame(loop);
}

// Ensure fonts are loaded before starting
window.onload = () => {
    initGame();
    // Start initial loop to draw background and let things render under the menu
    drawBackground();
};
