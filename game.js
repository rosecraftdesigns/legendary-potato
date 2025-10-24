// Game state
let score = 0;
let timeLeft = 30;
let level = 1;
let gameInterval = null;
let timerInterval = null;
let potatoesInterval = null;
let isGameRunning = false;
let potatoesCaught = 0;

// DOM elements
const gameArea = document.getElementById('game-area');
const scoreElement = document.getElementById('score');
const timerElement = document.getElementById('timer');
const levelElement = document.getElementById('level');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');
const gameOverDiv = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');
const potatoesCaughtElement = document.getElementById('potatoes-caught');

// Game configuration
const GAME_DURATION = 30;
const POTATO_SPAWN_BASE_INTERVAL = 1000; // milliseconds
const POTATO_FALL_BASE_DURATION = 4; // seconds

// Initialize game
function initGame() {
    score = 0;
    timeLeft = GAME_DURATION;
    level = 1;
    potatoesCaught = 0;
    updateDisplay();
}

// Update display
function updateDisplay() {
    scoreElement.textContent = score;
    timerElement.textContent = timeLeft;
    levelElement.textContent = level;
}

// Create a falling potato
function createPotato() {
    if (!isGameRunning) return;

    const potato = document.createElement('div');
    potato.className = 'potato';
    
    // 15% chance of golden potato
    const isGolden = Math.random() < 0.15;
    potato.textContent = isGolden ? '✨🥔✨' : '🥔';
    
    if (isGolden) {
        potato.classList.add('golden');
    }
    
    // Random horizontal position
    const maxLeft = gameArea.clientWidth - 60;
    potato.style.left = Math.random() * maxLeft + 'px';
    
    // Calculate fall duration based on level (gets faster)
    const fallDuration = Math.max(POTATO_FALL_BASE_DURATION - (level - 1) * 0.3, 1.5);
    potato.style.animationDuration = `${fallDuration}s`;
    
    // Add click handler
    potato.addEventListener('click', () => catchPotato(potato, isGolden));
    
    gameArea.appendChild(potato);
    
    // Remove potato after animation
    setTimeout(() => {
        if (potato.parentElement === gameArea) {
            potato.remove();
        }
    }, fallDuration * 1000);
}

// Catch potato
function catchPotato(potato, isGolden) {
    if (!isGameRunning) return;
    
    const points = isGolden ? 15 : 10;
    score += points;
    potatoesCaught++;
    
    // Show score popup
    showScorePopup(potato, points);
    
    // Remove potato
    potato.remove();
    
    // Update level based on score
    const newLevel = Math.floor(score / 100) + 1;
    if (newLevel > level) {
        level = newLevel;
        // Increase spawn rate
        clearInterval(potatoesInterval);
        startPotatoSpawning();
    }
    
    updateDisplay();
}

// Show score popup
function showScorePopup(potato, points) {
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = `+${points}`;
    popup.style.left = potato.style.left;
    popup.style.top = potato.offsetTop + 'px';
    
    gameArea.appendChild(popup);
    
    setTimeout(() => popup.remove(), 1000);
}

// Start potato spawning
function startPotatoSpawning() {
    const spawnInterval = Math.max(POTATO_SPAWN_BASE_INTERVAL - (level - 1) * 100, 400);
    potatoesInterval = setInterval(createPotato, spawnInterval);
}

// Start game timer
function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        updateDisplay();
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// Start game
function startGame() {
    if (isGameRunning) return;
    
    initGame();
    isGameRunning = true;
    
    // Hide start button, show pause button
    startBtn.classList.add('hidden');
    pauseBtn.classList.remove('hidden');
    gameOverDiv.classList.add('hidden');
    
    // Clear any existing potatoes
    const existingPotatoes = gameArea.querySelectorAll('.potato');
    existingPotatoes.forEach(p => p.remove());
    
    // Start spawning potatoes and timer
    startPotatoSpawning();
    startTimer();
}

// Pause game
function pauseGame() {
    if (!isGameRunning) return;
    
    isGameRunning = false;
    clearInterval(potatoesInterval);
    clearInterval(timerInterval);
    
    // Pause all potato animations
    const potatoes = gameArea.querySelectorAll('.potato');
    potatoes.forEach(p => {
        p.style.animationPlayState = 'paused';
    });
    
    pauseBtn.textContent = 'Resume';
    pauseBtn.onclick = resumeGame;
}

// Resume game
function resumeGame() {
    if (isGameRunning) return;
    
    isGameRunning = true;
    startPotatoSpawning();
    startTimer();
    
    // Resume all potato animations
    const potatoes = gameArea.querySelectorAll('.potato');
    potatoes.forEach(p => {
        p.style.animationPlayState = 'running';
    });
    
    pauseBtn.textContent = 'Pause';
    pauseBtn.onclick = pauseGame;
}

// End game
function endGame() {
    isGameRunning = false;
    
    // Clear intervals
    clearInterval(potatoesInterval);
    clearInterval(timerInterval);
    
    // Remove all potatoes
    const potatoes = gameArea.querySelectorAll('.potato');
    potatoes.forEach(p => p.remove());
    
    // Show game over screen
    finalScoreElement.textContent = score;
    potatoesCaughtElement.textContent = potatoesCaught;
    gameOverDiv.classList.remove('hidden');
    
    // Reset buttons
    startBtn.classList.remove('hidden');
    pauseBtn.classList.add('hidden');
    pauseBtn.textContent = 'Pause';
    pauseBtn.onclick = pauseGame;
}

// Event listeners
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', startGame);

// Initialize display
updateDisplay();
