const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const startScreen = document.getElementById("start-screen");
const gameOverScreen = document.getElementById("overlay");

let score, snake, dx, dy, food, changingDirection, gameId, glowPower;
let currentSpeed = 200; // Default
let particles = [];

// New: Function to start game with a specific speed
function startGame(speed) {
    currentSpeed = speed;
    startScreen.classList.add("hidden");
    resetGame();
}

function showStartScreen() {
    gameOverScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
}

function resetGame() {
    score = 0;
    snake = [{x: 160, y: 160}, {x: 140, y: 160}, {x: 120, y: 160}];
    dx = 20; dy = 0;
    food = {x: 300, y: 300};
    glowPower = 10;
    changingDirection = false;
    scoreElement.innerHTML = score;
    gameOverScreen.classList.add("hidden");
    clearTimeout(gameId);
    main();
}

function main() {
    if (didGameEnd()) {
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        gameOverScreen.classList.remove("hidden");
        return;
    }

    changingDirection = false;
    gameId = setTimeout(() => {
        clearCanvas();
        drawParticles();
        drawFood();
        advanceSnake();
        drawSnake();
        main();
    }, currentSpeed); // Uses the speed chosen by the user
}
// ... Keep all other helper functions (drawSnake, advanceSnake, etc.) from the previous version ...

// Initialize listeners for movement (Keep these the same)
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener("touchstart", (e) => { e.preventDefault(); handleInput(btn.id); });
    btn.addEventListener("mousedown", () => handleInput(btn.id));
});
document.addEventListener("keydown", e => {
    const keyMap = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
    if (keyMap[e.key]) handleInput(keyMap[e.key]);
});

function clearCanvas() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((part, index) => {
        const isHead = index === 0;
        
        // 1. Set the Glow
        ctx.shadowBlur = isHead ? glowPower + 8 : glowPower;
        ctx.shadowColor = "#00ffcc";

        // 2. Body Gradient
        let gradient = ctx.createRadialGradient(
            part.x + 10, part.y + 10, 2, 
            part.x + 10, part.y + 10, 15
        );
        gradient.addColorStop(0, isHead ? "#e6fffa" : "#00ffcc");
        gradient.addColorStop(1, "#008866");

        ctx.fillStyle = gradient;
        
        // 3. Draw Body
        ctx.beginPath();
        ctx.roundRect(part.x, part.y, 20, 20, isHead ? 12 : 5);
        ctx.fill();

        // 4. NEW: Realistic Eyes & Hissing
        if (isHead) {
            ctx.shadowBlur = 0; // Turn off glow for facial features
            
            // Draw Eyes (Positioned based on movement)
            ctx.fillStyle = "white";
            const eyeOffset = 5;
            
            // Calculate eye placement so they look "forward"
            // If moving right (dx=20), eyes move toward right edge
            let eyeLX = part.x + 6 + (dx / 5);
            let eyeLY = part.y + 6 + (dy / 5);
            let eyeRX = part.x + 14 + (dx / 5);
            let eyeRY = part.y + 14 + (dy / 5);

            // Left Eye
            ctx.beginPath();
            ctx.arc(eyeLX, eyeLY, 3, 0, Math.PI * 2);
            ctx.fill();
            // Right Eye
            ctx.beginPath();
            ctx.arc(eyeRX, eyeRY, 3, 0, Math.PI * 2);
            ctx.fill();

            // Pupil (Tiny black dots in eyes)
            ctx.fillStyle = "black";
            ctx.beginPath();
            ctx.arc(eyeLX, eyeLY, 1, 0, Math.PI * 2);
            ctx.arc(eyeRX, eyeRY, 1, 0, Math.PI * 2);
            ctx.fill();

            // --- HISSING TONGUE ---
            // Only flick the tongue occasionally
            if (Math.random() > 0.7) { 
                ctx.strokeStyle = "#ff0000";
                ctx.lineWidth = 2;
                ctx.beginPath();
                
                // Start tongue at the tip of the head
                let tongueStartX = part.x + 10 + (dx / 2);
                let tongueStartY = part.y + 10 + (dy / 2);
                
                ctx.moveTo(tongueStartX, tongueStartY);
                // Draw a little "Y" shape for the forked tongue
                ctx.lineTo(tongueStartX + (dx / 1.5), tongueStartY + (dy / 1.5));
                ctx.stroke();
            }
        }
    });
    ctx.shadowBlur = 0;
}

function advanceSnake() {
    const head = {x: snake[0].x + dx, y: snake[0].y + dy};
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        glowPower += 2;
        scoreElement.innerHTML = score;
        if (navigator.vibrate) navigator.vibrate(40);
        createParticles(food.x, food.y);
        createFood();
    } else {
        snake.pop();
    }
}

function didGameEnd() {
    for (let i = 4; i < snake.length; i++) {
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) return true;
    }
    return snake[0].x < 0 || snake[0].x > canvas.width - 20 ||
           snake[0].y < 0 || snake[0].y > canvas.height - 20;
}

function createFood() {
    food.x = Math.floor(Math.random() * 20) * 20;
    food.y = Math.floor(Math.random() * 20) * 20;
}

function drawFood() {
    ctx.fillStyle = "#ff0066";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff0066";
    ctx.beginPath();
    ctx.arc(food.x + 10, food.y + 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function createParticles(x, y) {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: x + 10, y: y + 10,
            xv: (Math.random() - 0.5) * 8,
            yv: (Math.random() - 0.5) * 8,
            life: 20
        });
    }
}

function drawParticles() {
    particles.forEach((p, i) => {
        p.x += p.xv; p.y += p.yv; p.life--;
        ctx.fillStyle = `rgba(0, 255, 204, ${p.life / 20})`;
        ctx.fillRect(p.x, p.y, 3, 3);
        if (p.life <= 0) particles.splice(i, 1);
    });
}

function handleInput(dir) {
    if (changingDirection) return;
    changingDirection = true;
    if (dir === "up" && dy === 0) { dx = 0; dy = -20; }
    if (dir === "down" && dy === 0) { dx = 0; dy = 20; }
    if (dir === "left" && dx === 0) { dx = -20; dy = 0; }
    if (dir === "right" && dx === 0) { dx = 20; dy = 0; }
}

// Note: Removed the automatic resetGame() call at the bottom so it waits for the user to click a level.

resetGame();