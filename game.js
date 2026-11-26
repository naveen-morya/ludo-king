const canvas = document.getElementById('ludo');
const ctx = canvas.getContext('2d');
const CELL = 40;



// Mathematical perimeter mapping for the 52 playable spaces around the board
const PATH = [
    [1,6], [2,6], [3,6], [4,6], [5,6], // Red Left arm
    [6,5], [6,4], [6,3], [6,2], [6,1], [6,0], // Top arm left
    [7,0], [8,0], // Top arm top
    [8,1], [8,2], [8,3], [8,4], [8,5], // Top arm right
    [9,6], [10,6], [11,6], [12,6], [13,6], [14,6], // Right arm top
    [14,7], [14,8], // Right arm right
    [13,8], [12,8], [11,8], [10,8], [9,8], // Right arm bottom
    [8,9], [8,10], [8,11], [8,12], [8,13], [8,14], // Bottom arm right
    [7,14], [6,14], // Bottom arm bottom
    [6,13], [6,12], [6,11], [6,10], [6,9], // Bottom arm left
    [5,8], [4,8], [3,8], [2,8], [1,8], [0,8], // Left arm bottom
    [0,7], [0,6] // Left arm left
];



const START_INDICES = [0, 13, 26, 39]; // Red, Green, Yellow, Blue
const SAFE_ZONES = [0, 8, 13, 21, 26, 34, 39, 47];
const HOME_STRETCHES = [
    [[1,7], [2,7], [3,7], [4,7], [5,7]], // Red
    [[7,1], [7,2], [7,3], [7,4], [7,5]], // Green
    [[13,7], [12,7], [11,7], [10,7], [9,7]], // Yellow
    [[7,13], [7,12], [7,11], [7,10], [7,9]]  // Blue
];
const BASES = [
    [[2,2], [2,3], [3,2], [3,3]], 
    [[11,2], [11,3], [12,2], [12,3]],
    [[11,11], [11,12], [12,11], [12,12]], 
    [[2,11], [2,12], [3,11], [3,12]]  
];



const COLORS = ['#E53935', '#43A047', '#FDD835', '#1E88E5']; // R, G, Y, B
const PLAYER_NAMES = ['Red', 'Green', 'Yellow', 'Blue'];



// Game State
let tokens = Array.from({length: 4}, () => 
    Array.from({length: 4}, (_, id) => ({ steps: 0, id: id }))
);
let currentPlayer = 0;
let diceValue = null;
let state = 'ROLLING'; // ROLLING, WAITING_FOR_MOVE, GAME_OVER
let consecutiveSixes = 0;
let isBot = [false, true, true, true]; // Default: Player vs 3 Bots



// Setup Bot Toggles
for(let i=0; i<4; i++) {
    document.getElementById('bot'+i).addEventListener('change', (e) => {
        isBot[i] = e.target.checked;
        if (isBot[i] && currentPlayer === i && state === 'ROLLING') playBotRoll();
    });
}



function logMsg(text) {
    document.getElementById('msg').innerText = text;
    const log = document.getElementById('log');
    log.innerHTML += `<div><strong>[${PLAYER_NAMES[currentPlayer]}]</strong> ${text}</div>`;
    log.scrollTop = log.scrollHeight;
}



// Core Logical Algorithms
function getCoordinates(pIdx, tIdx) {
    let steps = tokens[pIdx][tIdx].steps;
    if (steps === 0) return BASES[pIdx][tIdx];
    if (steps <= 51) return PATH[(START_INDICES[pIdx] + steps - 1) % 52];
    if (steps <= 56) return HOME_STRETCHES[pIdx][steps - 52];

    // Final position (Victory triangle offset)
    if (pIdx === 0) return [6, 7];
    if (pIdx === 1) return [7, 6];
    if (pIdx === 2) return [8, 7];
    return [7, 8];
}



function getMovableTokens(pIdx, dice) {
    let movable = [];
    for (let i = 0; i < 4; i++) {
        let steps = tokens[pIdx][i].steps;
        if (steps === 0 && dice === 6) movable.push(i);
        else if (steps > 0 && steps + dice <= 57) movable.push(i);
    }
    return movable;
}



// AI Heuristic Algorithm 
function botChooseToken(movable) {
    let bestToken = movable[0];
    let maxScore = -1;

    for (let tIdx of movable) {
        let score = 0;
        let token = tokens[currentPlayer][tIdx];
        let newSteps = token.steps + (token.steps === 0 ? 1 : diceValue);

        if (newSteps === 57) score += 100; // Prioritize winning pieces
        if (token.steps === 0) score += 20; // Prioritize leaving base

        // Prioritize kills
        if (newSteps <= 51 && newSteps > 0) {
            let globalIdx = (START_INDICES[currentPlayer] + newSteps - 1) % 52;
            if (!SAFE_ZONES.includes(globalIdx)) {
                let kills = 0;
                for (let i=0; i<4; i++) {
                    if (i === currentPlayer) continue;
                    for (let j=0; j<4; j++) {
                        let ot = tokens[i][j];
                        if (ot.steps > 0 && ot.steps <= 51) {
                            if (((START_INDICES[i] + ot.steps - 1) % 52) === globalIdx) kills++;
                        }
                    }
                }
                if (kills > 0) score += 50 * kills;
            }
            if (SAFE_ZONES.includes(globalIdx)) score += 15; // Moving to safe zone
        }



        if (score > maxScore) { maxScore = score; bestToken = tIdx; }
    }
    return bestToken;
}



function moveToken(pIdx, tIdx) {
    let token = tokens[pIdx][tIdx];
    token.steps += (token.steps === 0) ? 1 : diceValue;

    let extraTurn = (diceValue === 6) || (token.steps === 57);
    if (token.steps === 57) logMsg("Token reached home!");



    // Collision / Kill Engine
    if (token.steps <= 51) {
        let globalIdx = (START_INDICES[pIdx] + token.steps - 1) % 52;
        if (!SAFE_ZONES.includes(globalIdx)) {
            for (let i = 0; i < 4; i++) {
                if (i === pIdx) continue;
                for (let j = 0; j < 4; j++) {
                    let ot = tokens[i][j];
                    if (ot.steps > 0 && ot.steps <= 51) {
                        if (((START_INDICES[i] + ot.steps - 1) % 52) === globalIdx) {
                            ot.steps = 0; // Killed! Sent back to base
                            extraTurn = true;
                            logMsg(`Killed ${PLAYER_NAMES[i]}'s token!`);
                        }
                    }
                }
            }
        }
    }

    // Win Condition Check
    if (tokens[pIdx].every(t => t.steps === 57)) {
        logMsg(`${PLAYER_NAMES[pIdx]} WINS THE GAME!`);
        state = 'GAME_OVER';
        draw();
        return;
    }

    diceValue = null;
    draw();
    extraTurn ? (state = 'ROLLING', updateUI()) : nextTurn();
}



function nextTurn() {
    currentPlayer = (currentPlayer + 1) % 4;
    state = 'ROLLING';
    consecutiveSixes = 0;
    updateUI();
}



function executeRoll() {
    diceValue = Math.floor(Math.random() * 6) + 1;
    document.getElementById('dice-value').innerText = diceValue;

    if (diceValue === 6) {
        consecutiveSixes++;
        if (consecutiveSixes === 3) {
            logMsg("Rolled three 6s! Turn forfeit.");
            consecutiveSixes = 0;
            diceValue = null;
            state = 'WAITING_FOR_MOVE';
            draw();
            setTimeout(nextTurn, 1000);
            return;
        }
    } else {
        consecutiveSixes = 0;
    }

    let movable = getMovableTokens(currentPlayer, diceValue);
    if (movable.length === 0) {
        logMsg(`Rolled ${diceValue}. No valid moves.`);
        state = 'WAITING_FOR_MOVE';
        draw();
        setTimeout(() => { diceValue = null; nextTurn(); }, 1200);
    } else {
        state = 'WAITING_FOR_MOVE';
        logMsg(`Rolled ${diceValue}. Choose token.`);
        draw();
        if (isBot[currentPlayer]) {
            setTimeout(() => { moveToken(currentPlayer, botChooseToken(movable)); }, 700);
        }
    }
}



function humanRoll() {
    if (isBot[currentPlayer] || state !== 'ROLLING') return;
    animateDice(executeRoll);
}



function playBotRoll() {
    if (state !== 'ROLLING') return;
    animateDice(executeRoll);
}



function animateDice(callback) {
    let el = document.getElementById('dice-container');
    el.classList.add('rolling');
    setTimeout(() => {
        el.classList.remove('rolling');
        callback();
    }, 300);
}



function updateUI() {
    let ind = document.getElementById('turn-indicator');
    ind.innerText = PLAYER_NAMES[currentPlayer] + "'s Turn";
    ind.style.color = COLORS[currentPlayer];
    document.getElementById('dice-container').style.background = COLORS[currentPlayer];

    if (diceValue === null) document.getElementById('dice-value').innerText = "Roll";

    if (isBot[currentPlayer] && state === 'ROLLING') {
        setTimeout(playBotRoll, 600);
    }
}



// Interactivity
canvas.addEventListener('click', (e) => {
    if (state !== 'WAITING_FOR_MOVE' || diceValue === null || isBot[currentPlayer]) return;

    let rect = canvas.getBoundingClientRect();
    let gridX = Math.floor((e.clientX - rect.left) / CELL);
    let gridY = Math.floor((e.clientY - rect.top) / CELL);

    let movable = getMovableTokens(currentPlayer, diceValue);
    for (let tIdx of movable) {
        let pos = getCoordinates(currentPlayer, tIdx);
        if (pos[0] === gridX && pos[1] === gridY) {
            moveToken(currentPlayer, tIdx);
            return; 
        }
    }
});



// Rendering Engine
function draw() {
    ctx.clearRect(0, 0, 600, 600);

    // 1. Draw Grid
    ctx.strokeStyle = '#ccc';
    for (let x = 0; x < 15; x++) {
        for (let y = 0; y < 15; y++) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(x*CELL, y*CELL, CELL, CELL);
            ctx.strokeRect(x*CELL, y*CELL, CELL, CELL);
        }
    }

    // 2. Draw Colored Bases
    const baseCoords = [[0,0], [360,0], [360,360], [0,360]];
    for (let i=0; i<4; i++) {
        ctx.fillStyle = COLORS[i];
        ctx.fillRect(baseCoords[i][0], baseCoords[i][1], 240, 240);
        ctx.fillStyle = '#fff';
        ctx.fillRect(baseCoords[i][0]+40, baseCoords[i][1]+40, 160, 160);
    }

    // 3. Draw Paths, Home Stretches, and Safe Stars
    for (let i = 0; i < 4; i++) {
        ctx.fillStyle = COLORS[i];
        let sp = PATH[START_INDICES[i]];
        ctx.fillRect(sp[0]*CELL, sp[1]*CELL, CELL, CELL); // Starts

        for (let j = 0; j < 5; j++) {
            let hp = HOME_STRETCHES[i][j];
            ctx.fillRect(hp[0]*CELL, hp[1]*CELL, CELL, CELL); // Home Stretch
        }
    }



    for (let idx of SAFE_ZONES) {
        let p = PATH[idx];
        if (!START_INDICES.includes(idx)) {
            ctx.fillStyle = '#ecf0f1';
            ctx.fillRect(p[0]*CELL, p[1]*CELL, CELL, CELL);
        }
        ctx.fillStyle = '#555';
        ctx.font = '22px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', p[0]*CELL + CELL/2, p[1]*CELL + CELL/2);
    }



    // Center Home Triangle
    ctx.beginPath(); ctx.moveTo(240,240); ctx.lineTo(360,240); ctx.lineTo(300,300); ctx.fillStyle = COLORS[1]; ctx.fill(); // Top Green
    ctx.beginPath(); ctx.moveTo(360,240); ctx.lineTo(360,360); ctx.lineTo(300,300); ctx.fillStyle = COLORS[2]; ctx.fill(); // Right Yellow
    ctx.beginPath(); ctx.moveTo(360,360); ctx.lineTo(240,360); ctx.lineTo(300,300); ctx.fillStyle = COLORS[3]; ctx.fill(); // Bottom Blue
    ctx.beginPath(); ctx.moveTo(240,360); ctx.lineTo(240,240); ctx.lineTo(300,300); ctx.fillStyle = COLORS[0]; ctx.fill(); // Left Red
    ctx.strokeRect(240, 240, 120, 120);



    // 4. Draw Tokens (Handling overlaps dynamically)
    let positions = {};
    for(let p=0; p<4; p++) {
        for(let t=0; t<4; t++) {
            let pos = getCoordinates(p, t);
            let key = pos[0] + ',' + pos[1];
            if(!positions[key]) positions[key] = [];
            positions[key].push({p, t});
        }
    }

    let movable = (state === 'WAITING_FOR_MOVE' && diceValue) ? getMovableTokens(currentPlayer, diceValue) : [];



    for(let key in positions) {
        let group = positions[key];
        let [x, y] = key.split(',').map(Number);
        let cx = x * CELL + CELL/2;
        let cy = y * CELL + CELL/2;

        if(group.length === 1) {
            drawTokenObj(group[0], cx, cy, movable);
        } else {
            let offsets = [[-8,-8], [8,-8], [-8,8], [8,8]];
            for(let i=0; i<group.length; i++) {
                let off = offsets[i % 4];
                drawTokenObj(group[i], cx + off[0], cy + off[1], movable, 9);
            }
        }
    }
}



function drawTokenObj(tokenInfo, x, y, movable, radius=14) {
    let {p, t} = tokenInfo;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = COLORS[p];
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#222';
    ctx.stroke();



    ctx.beginPath();
    ctx.arc(x, y, radius * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();



    // Highlight if human player can move it
    if (!isBot[currentPlayer] && p === currentPlayer && movable.includes(t)) {
        ctx.beginPath();
        ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 3;
        ctx.stroke();
    }
}



// Initialize Game
draw();
updateUI();
