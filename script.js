const startScreen = document.getElementById('startScreen');
const startButton = document.getElementById('startButton');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
// CORREGIDO: El ID debe coincidir con el HTML
const gameOverScreen = document.getElementById('gameOverScreen'); 
const restartButton = document.getElementById('restartButton');

// --- Configuración del juego ---
const playerWidth = 50;
const playerHeight = 70;
let playerY = canvas.height - playerHeight - 10; 
const gravity = 0.5;
const jumpStrength = -10;
let isJumping = false;
let yVelocity = 0;

const obstacleWidth = 30;
const obstacleHeight = 60;
const obstacleSpeed = 5;
const obstacles = [];
let frame = 0;
const obstacleSpawnRate = 120; 

let score = 0;
let gameOver = false;

// --- Carga de imágenes ---
const playerImg = new Image();
playerImg.src = 'player_running.png'; 

const playerJumpImg = new Image();
playerJumpImg.src = 'player_jumping.png'; 

const obstacleImg = new Image();
obstacleImg.src = 'obstacle.png'; 

const finalImage = new Image();
finalImage.src = 'final_together.png'; 

function startGame() {
    startScreen.innerHTML = '<h1 id="countdownDisplay" style="font-size: 80px; color: #ff69b4;">3</h1>';
    const countdownDisplay = document.getElementById('countdownDisplay');

    let count = 3;
    let countdown = setInterval(() => {
        count--;
        if (count > 0) {
            countdownDisplay.textContent = count;
        } else {
            clearInterval(countdown);
            startScreen.classList.add('hidden'); 
            resetGame(); 
        }
    }, 1000);
}

startButton.addEventListener('click', startGame);

function gameLoop() {
    if (gameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    updatePlayer();
    drawPlayer();

    if (frame % obstacleSpawnRate === 0) {
        spawnObstacle();
    }
    updateObstacles();
    drawObstacles();

    // Suelo
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 10);
    ctx.lineTo(canvas.width, canvas.height - 10);
    ctx.stroke();

    checkCollisions();

    score++; 
    frame++;

    if (score >= 2000) { 
        endGame(true); 
        return;
    }

    requestAnimationFrame(gameLoop);
}

function updatePlayer() {
    yVelocity += gravity;
    playerY += yVelocity;

    if (playerY > canvas.height - playerHeight - 10) {
        playerY = canvas.height - playerHeight - 10;
        yVelocity = 0;
        isJumping = false;
    }
}

function drawPlayer() {
    if (isJumping) {
        ctx.drawImage(playerJumpImg, 50, playerY, playerWidth, playerHeight);
    } else {
        ctx.drawImage(playerImg, 50, playerY, playerWidth, playerHeight);
    }
}

function jump() {
    if (!isJumping) {
        yVelocity = jumpStrength;
        isJumping = true;
    }
}

function spawnObstacle() {
    obstacles.push({
        x: canvas.width,
        y: canvas.height - obstacleHeight - 10,
        width: obstacleWidth,
        height: obstacleHeight
    });
}

function updateObstacles() {
    for (let i = 0; i < obstacles.length; i++) {
        let obs = obstacles[i];
        obs.x -= obstacleSpeed;
        if (obs.x + obs.width < 0) {
            obstacles.splice(i, 1);
            i--;
        }
    }
}

function drawObstacles() {
    for (let obs of obstacles) {
        ctx.drawImage(obstacleImg, obs.x, obs.y, obs.width, obs.height);
    }
}

function checkCollisions() {
    const playerX1 = 50;
    const playerY1 = playerY;
    const playerX2 = playerX1 + playerWidth;
    const playerY2 = playerY1 + playerHeight;

    for (let obs of obstacles) {
        const obsX1 = obs.x;
        const obsY1 = obs.y;
        const obsX2 = obsX1 + obs.width;
        const obsY2 = obsY1 + obs.height;

        if (playerX1 < obsX2 && playerX2 > obsX1 && playerY1 < obsY2 && playerY2 > obsY1) {
            endGame(false);
            return;
        }
    }
}

function endGame(win) {
    gameOver = true;
    if (win) {
      // 1. Ocultar el título principal (h1)
        document.querySelector('h1').style.display = 'none';
        
        // 2. Ocultar el contenedor del juego (canvas y bordes)
        document.querySelector('.game-container').style.display = 'none';
      
        gameOverScreen.querySelector('h2').textContent = '¡Lo lograste!';
        gameOverScreen.querySelector('p').textContent = '¡Llegaste hasta mí! ¿Quieres ser mi san valentín? ❤️';
      // 3. OCULTAR EL BOTÓN DE REINICIAR
        restartButton.style.display = 'none';
        gameOverScreen.style.backgroundImage = "url('final_together.png')";
    } else {
        gameOverScreen.style.backgroundImage = "none";
        gameOverScreen.querySelector('h2').textContent = '¡Oh no!';
        gameOverScreen.querySelector('p').textContent = 'Una fresa malvada te detuvo, ¡siempre te esperaré!';
    }
    gameOverScreen.classList.remove('hidden');
}

function resetGame() {
    gameOver = false;
    score = 0;
    obstacles.length = 0;
    playerY = canvas.height - playerHeight - 10;
    yVelocity = 0;
    isJumping = false;
    frame = 0;
    gameOverScreen.classList.add('hidden');
    gameLoop();
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !gameOver) jump();
});

// Soporte para tocar la pantalla
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault(); 
    if (!gameOver) jump();
}, {passive: false});

restartButton.addEventListener('click', resetGame);

let assetsLoaded = 0;
const totalAssets = 4;

function assetLoaded() {
    assetsLoaded++;
    if (assetsLoaded === totalAssets) {
        console.log('Todo listo.');
    }
}

playerImg.onload = assetLoaded;
playerJumpImg.onload = assetLoaded;
obstacleImg.onload = assetLoaded;
finalImage.onload = assetLoaded;