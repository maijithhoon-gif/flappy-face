// ================= ELEMENTS =================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startMenu = document.getElementById("startMenu");
const gameOverScreen = document.getElementById("gameOverScreen");

const scoreBox = document.getElementById("scoreBox");
const highScoreBox = document.getElementById("highScoreBox");
const prevScoreBox = document.getElementById("prevScoreBox");

const pauseBtn = document.getElementById("pauseBtn");
const instaBtn = document.getElementById("instaBtn");
const finalScoreText = document.getElementById("finalScoreText");

const bgMusic = document.getElementById("bgMusic");

// ================= CANVAS =================
canvas.width = 360;
canvas.height = 600;

// ================= IMAGE =================
const bird = new Image();
bird.src = "face.png";

// ================= GAME STATE =================
let gameMode = "pipe";
let gameOver = false;
let isPaused = false;

// ================= BIRD =================
let xPos = 60;
let yPos = 200;
let velocity = 0;

const gravity = 0.25;
const jump = -4;
const maxFallSpeed = 4;

// ================= TROLL =================
let trollTimer = 0;
let trollGravity = gravity;
let trollJump = jump;

// ================= OBJECTS =================
let pipes = [];
let blocks = [];
const gap = 150;

// ================= SCORE =================
let score = 0;

// PIPE
let pipeHighScore = parseInt(localStorage.getItem("pipeHighScore")) || 0;
let pipePrevScore = parseInt(localStorage.getItem("pipePrevScore")) || 0;

// BLOCK
let blockHighScore = parseInt(localStorage.getItem("blockHighScore")) || 0;
let blockPrevScore = parseInt(localStorage.getItem("blockPrevScore")) || 0;

// TROLL
let trollHighScore = parseInt(localStorage.getItem("trollHighScore")) || 0;
let trollPrevScore = parseInt(localStorage.getItem("trollPrevScore")) || 0;

// ================= START GAME =================
function startGame(mode) {
    gameMode = mode;

    startMenu.style.display = "none";
    gameOverScreen.style.display = "none";

    canvas.style.display = "block";
    scoreBox.style.display = "block";
    highScoreBox.style.display = "block";
    prevScoreBox.style.display = "block";
    pauseBtn.style.display = "block";

    xPos = 60;
    yPos = 200;
    velocity = 0;
    score = 0;
    gameOver = false;
    isPaused = false;

    pipes = [];
    blocks = [];

    if (mode === "pipe") {
        pipes.push(makePipe());
        highScoreBox.innerHTML = "High: " + pipeHighScore;
        prevScoreBox.innerHTML = "Prev: " + pipePrevScore;
    }
    else if (mode === "block") {
        blocks.push(makeBlock());
        highScoreBox.innerHTML = "High: " + blockHighScore;
        prevScoreBox.innerHTML = "Prev: " + blockPrevScore;
    }
    else {
        pipes.push(makePipe());
        trollTimer = 0;
        trollGravity = gravity;
        trollJump = jump;
        highScoreBox.innerHTML = "High: " + trollHighScore;
        prevScoreBox.innerHTML = "Prev: " + trollPrevScore;
    }

    scoreBox.innerHTML = score;

    bgMusic.currentTime = 0;
    bgMusic.play().catch(() => {});

    draw();
}

// ================= OBJECT MAKERS =================
function makePipe() {
    return { x: canvas.width, y: Math.random() * -200, scored: false };
}

function makeBlock() {
    return {
        x: canvas.width,
        y: Math.random() * 250 + 50,
        dir: Math.random() > 0.5 ? 1 : -1,
        scored: false
    };
}

// ================= GAME LOOP =================
function draw() {
    if (gameOver || isPaused) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ----- PHYSICS -----
    if (gameMode === "troll") {
        trollTimer++;
        if (trollTimer % 180 === 0) {
            trollGravity = Math.random() > 0.5 ? 0.45 : 0.15;
            trollJump = Math.random() > 0.5 ? -6 : -3;
        }
        velocity += trollGravity;
    } else {
        velocity += gravity;
    }

    if (velocity > maxFallSpeed) velocity = maxFallSpeed;
    yPos += velocity;

    ctx.drawImage(bird, xPos, yPos, 40, 40);

    // ----- PIPE -----
    if (gameMode === "pipe" || gameMode === "troll") {
        for (let p of pipes) {
            ctx.fillStyle = "green";
            ctx.fillRect(p.x, p.y, 50, 300);
            ctx.fillRect(p.x, p.y + 300 + gap, 50, 600);

            p.x -= gameMode === "troll" ? 2 + Math.random() * 1.5 : 2;

            if (!p.scored && p.x + 50 < xPos) {
                score++;
                p.scored = true;
                scoreBox.innerHTML = score;
            }

            if (
                xPos + 40 > p.x &&
                xPos < p.x + 50 &&
                (yPos < p.y + 300 || yPos + 40 > p.y + 300 + gap)
            ) endGame();
        }

        if (pipes[pipes.length - 1].x < 150) pipes.push(makePipe());
    }

    // ----- BLOCK -----
    if (gameMode === "block") {
        for (let b of blocks) {
            b.y += b.dir * 1.5;
            if (b.y < 50 || b.y > 350) b.dir *= -1;

            ctx.fillStyle = "orange";
            ctx.fillRect(b.x, b.y, 60, 60);
            b.x -= 2;

            if (
                xPos + 40 > b.x &&
                xPos < b.x + 60 &&
                yPos + 40 > b.y &&
                yPos < b.y + 60
            ) endGame();

            if (!b.scored && b.x + 60 < xPos) {
                score++;
                b.scored = true;
                scoreBox.innerHTML = score;
            }
        }

        if (blocks[blocks.length - 1].x < 150) blocks.push(makeBlock());
    }

    if (yPos < 0 || yPos > canvas.height) endGame();

    requestAnimationFrame(draw);
}

// ================= GAME OVER =================
function endGame() {
    if (gameOver) return;
    gameOver = true;
    bgMusic.pause();

    if (gameMode === "pipe") {
        pipePrevScore = score;
        localStorage.setItem("pipePrevScore", score);
        if (score > pipeHighScore) {
            pipeHighScore = score;
            localStorage.setItem("pipeHighScore", score);
        }
        finalScoreText.innerHTML =
            `PIPE MODE<br>Score: ${score}<br>Prev: ${pipePrevScore}<br>High: ${pipeHighScore}`;
    }
    else if (gameMode === "block") {
        blockPrevScore = score;
        localStorage.setItem("blockPrevScore", score);
        if (score > blockHighScore) {
            blockHighScore = score;
            localStorage.setItem("blockHighScore", score);
        }
        finalScoreText.innerHTML =
            `BLOCK MODE<br>Score: ${score}<br>Prev: ${blockPrevScore}<br>High: ${blockHighScore}`;
    }
    else {
        trollPrevScore = score;
        localStorage.setItem("trollPrevScore", score);
        if (score > trollHighScore) {
            trollHighScore = score;
            localStorage.setItem("trollHighScore", score);
        }
        finalScoreText.innerHTML =
            `TROLL MODE 😈<br>Score: ${score}<br>Prev: ${trollPrevScore}<br>High: ${trollHighScore}`;
    }

    gameOverScreen.style.display = "flex";
}

// ================= CONTROLS =================
document.addEventListener("mousedown", jumpBird);
document.addEventListener("touchstart", jumpBird);

function jumpBird() {
    if (gameOver || isPaused) return;
    velocity = gameMode === "troll" ? trollJump : jump;
}

// ================= PAUSE =================
pauseBtn.onclick = () => {
    if (gameOver) return;
    isPaused = !isPaused;
    pauseBtn.innerText = isPaused ? "▶ Resume" : "⏸ Pause";
    if (!isPaused) draw();
};

// ================= RESTART =================
function restartGame() {
    gameOverScreen.style.display = "none";
    startGame(gameMode);
}

// ================= MENU =================
function goToMenu() {
    bgMusic.pause();
    gameOver = true;
    isPaused = false;

    canvas.style.display = "none";
    scoreBox.style.display = "none";
    highScoreBox.style.display = "none";
    prevScoreBox.style.display = "none";
    pauseBtn.style.display = "none";
    gameOverScreen.style.display = "none";

    startMenu.style.display = "flex";
}

// ================= INSTAGRAM =================
instaBtn.onclick = () => {
    window.open("https://www.instagram.com/jith__official__", "_blank");
};