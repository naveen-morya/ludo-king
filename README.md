# ludo king

README mobile application game first version

<!DOCTYPE html>

<html lang="en">

<head>

&#x20;   <meta charset="UTF-8">

&#x20;   <meta name="viewport" content="width=device-width, initial-scale=1.0">

&#x20;   <title>Fully Functional Ludo AI</title>

&#x20;   <style>

&#x20;       body {

&#x20;           font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;

&#x20;           background: #eef2f5;

&#x20;           display: flex;

&#x20;           justify-content: center;

&#x20;           align-items: flex-start;

&#x20;           padding: 20px;

&#x20;           gap: 20px;

&#x20;           flex-wrap: wrap;

&#x20;       }

&#x20;       canvas {

&#x20;           background: #fff;

&#x20;           box-shadow: 0 10px 30px rgba(0,0,0,0.15);

&#x20;           border-radius: 8px;

&#x20;           cursor: pointer;

&#x20;       }

&#x20;       #ui {

&#x20;           background: #fff;

&#x20;           padding: 20px;

&#x20;           border-radius: 8px;

&#x20;           box-shadow: 0 10px 30px rgba(0,0,0,0.15);

&#x20;           width: 300px;

&#x20;           display: flex;

&#x20;           flex-direction: column;

&#x20;           align-items: center;

&#x20;       }

&#x20;       h2 { margin: 0 0 10px 0; text-align: center; font-size: 24px; }

&#x20;       #dice-container {

&#x20;           width: 100px;

&#x20;           height: 100px;

&#x20;           background: #2c3e50;

&#x20;           color: #ecf0f1;

&#x20;           display: flex;

&#x20;           justify-content: center;

&#x20;           align-items: center;

&#x20;           font-size: 40px;

&#x20;           font-weight: bold;

&#x20;           border-radius: 16px;

&#x20;           margin: 20px 0;

&#x20;           cursor: pointer;

&#x20;           user-select: none;

&#x20;           box-shadow: 0 5px 15px rgba(0,0,0,0.2);

&#x20;           transition: transform 0.1s, background 0.2s;

&#x20;       }

&#x20;       #dice-container:active { transform: scale(0.95); }

&#x20;       .rolling { animation: shake 0.3s ease-in-out infinite; }

&#x20;       @keyframes shake {

&#x20;           0% { transform: rotate(0deg); }

&#x20;           25% { transform: rotate(15deg); }

&#x20;           50% { transform: rotate(0deg); }

&#x20;           75% { transform: rotate(-15deg); }

&#x20;           100% { transform: rotate(0deg); }

&#x20;       }

&#x20;       #msg { font-weight: bold; color: #333; text-align: center; min-height: 24px; margin-bottom: 15px; }

&#x20;       #log {

&#x20;           width: 100%; height: 150px; overflow-y: auto;

&#x20;           background: #f8f9fa; border: 1px solid #dee2e6;

&#x20;           border-radius: 4px; padding: 10px; font-size: 13px; box-sizing: border-box;

&#x20;       }

&#x20;       #log div { margin-bottom: 5px; border-bottom: 1px solid #eee; padding-bottom: 2px; }

&#x20;       .settings { width: 100%; margin-top: 20px; border-top: 2px solid #eee; padding-top: 15px; }

&#x20;       .settings h3 { margin: 0 0 10px 0; font-size: 16px; }

&#x20;       .checkbox-group { display: flex; flex-direction: column; gap: 8px; }

&#x20;   </style>

</head>

<body>



&#x20;   <canvas id="ludo" width="600" height="600"></canvas>

&#x20;   

&#x20;   <div id="ui">

&#x20;       <h2 id="turn-indicator">Red's Turn</h2>

&#x20;       <div id="msg">Roll the dice to start!</div>

&#x20;       

&#x20;       <div id="dice-container" onclick="humanRoll()">

&#x20;           <div id="dice-value">Roll</div>

&#x20;       </div>

&#x20;       

&#x20;       <div id="log"></div>



&#x20;       <div class="settings">

&#x20;           <h3>Player Settings (Bot Toggle)</h3>

&#x20;           <div class="checkbox-group">

&#x20;               <label><input type="checkbox" id="bot0"> Player 1 (Red Bot)</label>

&#x20;               <label><input type="checkbox" id="bot1" checked> Player 2 (Green Bot)</label>

&#x20;               <label><input type="checkbox" id="bot2" checked> Player 3 (Yellow Bot)</label>

&#x20;               <label><input type="checkbox" id="bot3" checked> Player 4 (Blue Bot)</label>

&#x20;           </div>

&#x20;       </div>

&#x20;   </div>



<script>

&#x20;   const canvas = document.getElementById('ludo');

&#x20;   const ctx = canvas.getContext('2d');

&#x20;   const CELL = 40;



&#x20;   // Mathematical perimeter mapping for the 52 playable spaces around the board

&#x20;   const PATH = \[

&#x20;       \[1,6], \[2,6], \[3,6], \[4,6], \[5,6], // Red Left arm

&#x20;       \[6,5], \[6,4], \[6,3], \[6,2], \[6,1], \[6,0], // Top arm left

&#x20;       \[7,0], \[8,0], // Top arm top

&#x20;       \[8,1], \[8,2], \[8,3], \[8,4], \[8,5], // Top arm right

&#x20;       \[9,6], \[10,6], \[11,6], \[12,6], \[13,6], \[14,6], // Right arm top

&#x20;       \[14,7], \[14,8], // Right arm right

&#x20;       \[13,8], \[12,8], \[11,8], \[10,8], \[9,8], // Right arm bottom

&#x20;       \[8,9], \[8,10], \[8,11], \[8,12], \[8,13], \[8,14], // Bottom arm right

&#x20;       \[7,14], \[6,14], // Bottom arm bottom

&#x20;       \[6,13], \[6,12], \[6,11], \[6,10], \[6,9], // Bottom arm left

&#x20;       \[5,8], \[4,8], \[3,8], \[2,8], \[1,8], \[0,8], // Left arm bottom

&#x20;       \[0,7], \[0,6] // Left arm left

&#x20;   ];



&#x20;   const START\_INDICES = \[0, 13, 26, 39]; // Red, Green, Yellow, Blue

&#x20;   const SAFE\_ZONES = \[0, 8, 13, 21, 26, 34, 39, 47];

&#x20;   const HOME\_STRETCHES = \[

&#x20;       \[\[1,7], \[2,7], \[3,7], \[4,7], \[5,7]], // Red

&#x20;       \[\[7,1], \[7,2], \[7,3], \[7,4], \[7,5]], // Green

&#x20;       \[\[13,7], \[12,7], \[11,7], \[10,7], \[9,7]], // Yellow

&#x20;       \[\[7,13], \[7,12], \[7,11], \[7,10], \[7,9]]  // Blue

&#x20;   ];

&#x20;   const BASES = \[

&#x20;       \[\[2,2], \[2,3], \[3,2], \[3,3]], 

&#x20;       \[\[11,2], \[11,3], \[12,2], \[12,3]],

&#x20;       \[\[11,11], \[11,12], \[12,11], \[12,12]], 

&#x20;       \[\[2,11], \[2,12], \[3,11], \[3,12]]  

&#x20;   ];



&#x20;   const COLORS = \['#E53935', '#43A047', '#FDD835', '#1E88E5']; // R, G, Y, B

&#x20;   const PLAYER\_NAMES = \['Red', 'Green', 'Yellow', 'Blue'];



&#x20;   // Game State

&#x20;   let tokens = Array.from({length: 4}, () => 

&#x20;       Array.from({length: 4}, (\_, id) => ({ steps: 0, id: id }))

&#x20;   );

&#x20;   let currentPlayer = 0;

&#x20;   let diceValue = null;

&#x20;   let state = 'ROLLING'; // ROLLING, WAITING\_FOR\_MOVE, GAME\_OVER

&#x20;   let consecutiveSixes = 0;

&#x20;   let isBot = \[false, true, true, true]; // Default: Player vs 3 Bots



&#x20;   // Setup Bot Toggles

&#x20;   for(let i=0; i<4; i++) {

&#x20;       document.getElementById('bot'+i).addEventListener('change', (e) => {

&#x20;           isBot\[i] = e.target.checked;

&#x20;           if (isBot\[i] \&\& currentPlayer === i \&\& state === 'ROLLING') playBotRoll();

&#x20;       });

&#x20;   }



&#x20;   function logMsg(text) {

&#x20;       document.getElementById('msg').innerText = text;

&#x20;       const log = document.getElementById('log');

&#x20;       log.innerHTML += `<div><strong>\[${PLAYER\_NAMES\[currentPlayer]}]</strong> ${text}</div>`;

&#x20;       log.scrollTop = log.scrollHeight;

&#x20;   }



&#x20;   // Core Logical Algorithms

&#x20;   function getCoordinates(pIdx, tIdx) {

&#x20;       let steps = tokens\[pIdx]\[tIdx].steps;

&#x20;       if (steps === 0) return BASES\[pIdx]\[tIdx];

&#x20;       if (steps <= 51) return PATH\[(START\_INDICES\[pIdx] + steps - 1) % 52];

&#x20;       if (steps <= 56) return HOME\_STRETCHES\[pIdx]\[steps - 52];

&#x20;       

&#x20;       // Final position (Victory triangle offset)

&#x20;       if (pIdx === 0) return \[6, 7];

&#x20;       if (pIdx === 1) return \[7, 6];

&#x20;       if (pIdx === 2) return \[8, 7];

&#x20;       return \[7, 8];

&#x20;   }



&#x20;   function getMovableTokens(pIdx, dice) {

&#x20;       let movable = \[];

&#x20;       for (let i = 0; i < 4; i++) {

&#x20;           let steps = tokens\[pIdx]\[i].steps;

&#x20;           if (steps === 0 \&\& dice === 6) movable.push(i);

&#x20;           else if (steps > 0 \&\& steps + dice <= 57) movable.push(i);

&#x20;       }

&#x20;       return movable;

&#x20;   }



&#x20;   // AI Heuristic Algorithm 

&#x20;   function botChooseToken(movable) {

&#x20;       let bestToken = movable\[0];

&#x20;       let maxScore = -1;

&#x20;       

&#x20;       for (let tIdx of movable) {

&#x20;           let score = 0;

&#x20;           let token = tokens\[currentPlayer]\[tIdx];

&#x20;           let newSteps = token.steps + (token.steps === 0 ? 1 : diceValue);

&#x20;           

&#x20;           if (newSteps === 57) score += 100; // Prioritize winning pieces

&#x20;           if (token.steps === 0) score += 20; // Prioritize leaving base

&#x20;           

&#x20;           // Prioritize kills

&#x20;           if (newSteps <= 51 \&\& newSteps > 0) {

&#x20;               let globalIdx = (START\_INDICES\[currentPlayer] + newSteps - 1) % 52;

&#x20;               if (!SAFE\_ZONES.includes(globalIdx)) {

&#x20;                   let kills = 0;

&#x20;                   for (let i=0; i<4; i++) {

&#x20;                       if (i === currentPlayer) continue;

&#x20;                       for (let j=0; j<4; j++) {

&#x20;                           let ot = tokens\[i]\[j];

&#x20;                           if (ot.steps > 0 \&\& ot.steps <= 51) {

&#x20;                               if (((START\_INDICES\[i] + ot.steps - 1) % 52) === globalIdx) kills++;

&#x20;                           }

&#x20;                       }

&#x20;                   }

&#x20;                   if (kills > 0) score += 50 \* kills;

&#x20;               }

&#x20;               if (SAFE\_ZONES.includes(globalIdx)) score += 15; // Moving to safe zone

&#x20;           }



&#x20;           if (score > maxScore) { maxScore = score; bestToken = tIdx; }

&#x20;       }

&#x20;       return bestToken;

&#x20;   }



&#x20;   function moveToken(pIdx, tIdx) {

&#x20;       let token = tokens\[pIdx]\[tIdx];

&#x20;       token.steps += (token.steps === 0) ? 1 : diceValue;

&#x20;       

&#x20;       let extraTurn = (diceValue === 6) || (token.steps === 57);

&#x20;       if (token.steps === 57) logMsg("Token reached home!");



&#x20;       // Collision / Kill Engine

&#x20;       if (token.steps <= 51) {

&#x20;           let globalIdx = (START\_INDICES\[pIdx] + token.steps - 1) % 52;

&#x20;           if (!SAFE\_ZONES.includes(globalIdx)) {

&#x20;               for (let i = 0; i < 4; i++) {

&#x20;                   if (i === pIdx) continue;

&#x20;                   for (let j = 0; j < 4; j++) {

&#x20;                       let ot = tokens\[i]\[j];

&#x20;                       if (ot.steps > 0 \&\& ot.steps <= 51) {

&#x20;                           if (((START\_INDICES\[i] + ot.steps - 1) % 52) === globalIdx) {

&#x20;                               ot.steps = 0; // Killed! Sent back to base

&#x20;                               extraTurn = true;

&#x20;                               logMsg(`Killed ${PLAYER\_NAMES\[i]}'s token!`);

&#x20;                           }

&#x20;                       }

&#x20;                   }

&#x20;               }

&#x20;           }

&#x20;       }

&#x20;       

&#x20;       // Win Condition Check

&#x20;       if (tokens\[pIdx].every(t => t.steps === 57)) {

&#x20;           logMsg(`${PLAYER\_NAMES\[pIdx]} WINS THE GAME!`);

&#x20;           state = 'GAME\_OVER';

&#x20;           draw();

&#x20;           return;

&#x20;       }

&#x20;       

&#x20;       diceValue = null;

&#x20;       draw();

&#x20;       extraTurn ? (state = 'ROLLING', updateUI()) : nextTurn();

&#x20;   }



&#x20;   function nextTurn() {

&#x20;       currentPlayer = (currentPlayer + 1) % 4;

&#x20;       state = 'ROLLING';

&#x20;       consecutiveSixes = 0;

&#x20;       updateUI();

&#x20;   }



&#x20;   function executeRoll() {

&#x20;       diceValue = Math.floor(Math.random() \* 6) + 1;

&#x20;       document.getElementById('dice-value').innerText = diceValue;

&#x20;       

&#x20;       if (diceValue === 6) {

&#x20;           consecutiveSixes++;

&#x20;           if (consecutiveSixes === 3) {

&#x20;               logMsg("Rolled three 6s! Turn forfeit.");

&#x20;               consecutiveSixes = 0;

&#x20;               diceValue = null;

&#x20;               state = 'WAITING\_FOR\_MOVE';

&#x20;               draw();

&#x20;               setTimeout(nextTurn, 1000);

&#x20;               return;

&#x20;           }

&#x20;       } else {

&#x20;           consecutiveSixes = 0;

&#x20;       }

&#x20;       

&#x20;       let movable = getMovableTokens(currentPlayer, diceValue);

&#x20;       if (movable.length === 0) {

&#x20;           logMsg(`Rolled ${diceValue}. No valid moves.`);

&#x20;           state = 'WAITING\_FOR\_MOVE';

&#x20;           draw();

&#x20;           setTimeout(() => { diceValue = null; nextTurn(); }, 1200);

&#x20;       } else {

&#x20;           state = 'WAITING\_FOR\_MOVE';

&#x20;           logMsg(`Rolled ${diceValue}. Choose token.`);

&#x20;           draw();

&#x20;           if (isBot\[currentPlayer]) {

&#x20;               setTimeout(() => { moveToken(currentPlayer, botChooseToken(movable)); }, 700);

&#x20;           }

&#x20;       }

&#x20;   }



&#x20;   function humanRoll() {

&#x20;       if (isBot\[currentPlayer] || state !== 'ROLLING') return;

&#x20;       animateDice(executeRoll);

&#x20;   }



&#x20;   function playBotRoll() {

&#x20;       if (state !== 'ROLLING') return;

&#x20;       animateDice(executeRoll);

&#x20;   }



&#x20;   function animateDice(callback) {

&#x20;       let el = document.getElementById('dice-container');

&#x20;       el.classList.add('rolling');

&#x20;       setTimeout(() => {

&#x20;           el.classList.remove('rolling');

&#x20;           callback();

&#x20;       }, 300);

&#x20;   }



&#x20;   function updateUI() {

&#x20;       let ind = document.getElementById('turn-indicator');

&#x20;       ind.innerText = PLAYER\_NAMES\[currentPlayer] + "'s Turn";

&#x20;       ind.style.color = COLORS\[currentPlayer];

&#x20;       document.getElementById('dice-container').style.background = COLORS\[currentPlayer];

&#x20;       

&#x20;       if (diceValue === null) document.getElementById('dice-value').innerText = "Roll";

&#x20;       

&#x20;       if (isBot\[currentPlayer] \&\& state === 'ROLLING') {

&#x20;           setTimeout(playBotRoll, 600);

&#x20;       }

&#x20;   }



&#x20;   // Interactivity

&#x20;   canvas.addEventListener('click', (e) => {

&#x20;       if (state !== 'WAITING\_FOR\_MOVE' || diceValue === null || isBot\[currentPlayer]) return;

&#x20;       

&#x20;       let rect = canvas.getBoundingClientRect();

&#x20;       let gridX = Math.floor((e.clientX - rect.left) / CELL);

&#x20;       let gridY = Math.floor((e.clientY - rect.top) / CELL);

&#x20;       

&#x20;       let movable = getMovableTokens(currentPlayer, diceValue);

&#x20;       for (let tIdx of movable) {

&#x20;           let pos = getCoordinates(currentPlayer, tIdx);

&#x20;           if (pos\[0] === gridX \&\& pos\[1] === gridY) {

&#x20;               moveToken(currentPlayer, tIdx);

&#x20;               return; 

&#x20;           }

&#x20;       }

&#x20;   });



&#x20;   // Rendering Engine

&#x20;   function draw() {

&#x20;       ctx.clearRect(0, 0, 600, 600);

&#x20;       

&#x20;       // 1. Draw Grid

&#x20;       ctx.strokeStyle = '#ccc';

&#x20;       for (let x = 0; x < 15; x++) {

&#x20;           for (let y = 0; y < 15; y++) {

&#x20;               ctx.fillStyle = '#fff';

&#x20;               ctx.fillRect(x\*CELL, y\*CELL, CELL, CELL);

&#x20;               ctx.strokeRect(x\*CELL, y\*CELL, CELL, CELL);

&#x20;           }

&#x20;       }

&#x20;       

&#x20;       // 2. Draw Colored Bases

&#x20;       const baseCoords = \[\[0,0], \[360,0], \[360,360], \[0,360]];

&#x20;       for (let i=0; i<4; i++) {

&#x20;           ctx.fillStyle = COLORS\[i];

&#x20;           ctx.fillRect(baseCoords\[i]\[0], baseCoords\[i]\[1], 240, 240);

&#x20;           ctx.fillStyle = '#fff';

&#x20;           ctx.fillRect(baseCoords\[i]\[0]+40, baseCoords\[i]\[1]+40, 160, 160);

&#x20;       }

&#x20;       

&#x20;       // 3. Draw Paths, Home Stretches, and Safe Stars

&#x20;       for (let i = 0; i < 4; i++) {

&#x20;           ctx.fillStyle = COLORS\[i];

&#x20;           let sp = PATH\[START\_INDICES\[i]];

&#x20;           ctx.fillRect(sp\[0]\*CELL, sp\[1]\*CELL, CELL, CELL); // Starts

&#x20;           

&#x20;           for (let j = 0; j < 5; j++) {

&#x20;               let hp = HOME\_STRETCHES\[i]\[j];

&#x20;               ctx.fillRect(hp\[0]\*CELL, hp\[1]\*CELL, CELL, CELL); // Home Stretch

&#x20;           }

&#x20;       }



&#x20;       for (let idx of SAFE\_ZONES) {

&#x20;           let p = PATH\[idx];

&#x20;           if (!START\_INDICES.includes(idx)) {

&#x20;               ctx.fillStyle = '#ecf0f1';

&#x20;               ctx.fillRect(p\[0]\*CELL, p\[1]\*CELL, CELL, CELL);

&#x20;           }

&#x20;           ctx.fillStyle = '#555';

&#x20;           ctx.font = '22px Arial';

&#x20;           ctx.textAlign = 'center';

&#x20;           ctx.textBaseline = 'middle';

&#x20;           ctx.fillText('★', p\[0]\*CELL + CELL/2, p\[1]\*CELL + CELL/2);

&#x20;       }



&#x20;       // Center Home Triangle

&#x20;       ctx.beginPath(); ctx.moveTo(240,240); ctx.lineTo(360,240); ctx.lineTo(300,300); ctx.fillStyle = COLORS\[1]; ctx.fill(); // Top Green

&#x20;       ctx.beginPath(); ctx.moveTo(360,240); ctx.lineTo(360,360); ctx.lineTo(300,300); ctx.fillStyle = COLORS\[2]; ctx.fill(); // Right Yellow

&#x20;       ctx.beginPath(); ctx.moveTo(360,360); ctx.lineTo(240,360); ctx.lineTo(300,300); ctx.fillStyle = COLORS\[3]; ctx.fill(); // Bottom Blue

&#x20;       ctx.beginPath(); ctx.moveTo(240,360); ctx.lineTo(240,240); ctx.lineTo(300,300); ctx.fillStyle = COLORS\[0]; ctx.fill(); // Left Red

&#x20;       ctx.strokeRect(240, 240, 120, 120);



&#x20;       // 4. Draw Tokens (Handling overlaps dynamically)

&#x20;       let positions = {};

&#x20;       for(let p=0; p<4; p++) {

&#x20;           for(let t=0; t<4; t++) {

&#x20;               let pos = getCoordinates(p, t);

&#x20;               let key = pos\[0] + ',' + pos\[1];

&#x20;               if(!positions\[key]) positions\[key] = \[];

&#x20;               positions\[key].push({p, t});

&#x20;           }

&#x20;       }

&#x20;       

&#x20;       let movable = (state === 'WAITING\_FOR\_MOVE' \&\& diceValue) ? getMovableTokens(currentPlayer, diceValue) : \[];



&#x20;       for(let key in positions) {

&#x20;           let group = positions\[key];

&#x20;           let \[x, y] = key.split(',').map(Number);

&#x20;           let cx = x \* CELL + CELL/2;

&#x20;           let cy = y \* CELL + CELL/2;

&#x20;           

&#x20;           if(group.length === 1) {

&#x20;               drawTokenObj(group\[0], cx, cy, movable);

&#x20;           } else {

&#x20;               let offsets = \[\[-8,-8], \[8,-8], \[-8,8], \[8,8]];

&#x20;               for(let i=0; i<group.length; i++) {

&#x20;                   let off = offsets\[i % 4];

&#x20;                   drawTokenObj(group\[i], cx + off\[0], cy + off\[1], movable, 9);

&#x20;               }

&#x20;           }

&#x20;       }

&#x20;   }



&#x20;   function drawTokenObj(tokenInfo, x, y, movable, radius=14) {

&#x20;       let {p, t} = tokenInfo;

&#x20;       ctx.beginPath();

&#x20;       ctx.arc(x, y, radius, 0, Math.PI \* 2);

&#x20;       ctx.fillStyle = COLORS\[p];

&#x20;       ctx.fill();

&#x20;       ctx.lineWidth = 2;

&#x20;       ctx.strokeStyle = '#222';

&#x20;       ctx.stroke();



&#x20;       ctx.beginPath();

&#x20;       ctx.arc(x, y, radius \* 0.4, 0, Math.PI \* 2);

&#x20;       ctx.fillStyle = '#fff';

&#x20;       ctx.fill();



&#x20;       // Highlight if human player can move it

&#x20;       if (!isBot\[currentPlayer] \&\& p === currentPlayer \&\& movable.includes(t)) {

&#x20;           ctx.beginPath();

&#x20;           ctx.arc(x, y, radius + 4, 0, Math.PI \* 2);

&#x20;           ctx.strokeStyle = '#00ff00';

&#x20;           ctx.lineWidth = 3;

&#x20;           ctx.stroke();

&#x20;       }

&#x20;   }



&#x20;   // Initialize Game

&#x20;   draw();

&#x20;   updateUI();

</script>

</body>

</html>

