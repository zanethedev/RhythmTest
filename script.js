const canvas = document.getElementById("gameCanvas");
const typingScreen = document.getElementById("typingScreen");
const ctx = canvas.getContext("2d");
const healthFill = document.getElementById("healthFill");
const deathScreen = document.getElementById("deathScreen");
const restartButt = document.getElementById("restartButt");
const hitMessage = document.getElementById("hitMessage");

const keys = ["d","f","j","k"];
let heldKeys = [];
let activeHold = null;
let holdStartHeight = 0;
let holdProgress = 0;

const startButt = document.getElementById("startButt");
const menu = document.getElementById("menu");
const game = document.getElementById("game");

const lanes = 4;
const laneWidth = 100;
const noteSize = 65;
const noteSpeed = 9;
const travelTime = 2;

const origNotes = [
    {time: 3, lane: 0},
    {time: 3.5, lane: 1},
    {time: 4, lane: 2},
    {time: 4.5, lane: 3, duration: 5},
    {time: 5, lane: 2},
    {time: 6, lane: 3},
    //Type Break
    {time: 10, lane: 2},
    {time: 11, lane: 3},
    {time: 12, lane: 2},
    {time: 13, lane: 3},
    {time: 15, lane: 3}
];

let notes = origNotes.map(note => ({...note}));
let typing = [
    {time: 7, words:["LOCK IN BRO"]}
]

let noteTimer = 0;
let playing = false;
let songTime = 0;
let health = 100;

let typingActive = false;
let currentWord = 0;
let letterTyped = 0;
let typingComp = false;
let typingTime = 0;


startButt.addEventListener("click", function() {
    menu.style.display ="none";
    game.style.display="block"

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    songTime = 0;
    health = 100;
    updateHP();
    playing = true;
    gameLoop();
});

restartButt.addEventListener("click", function() {
    notes = origNotes.map(note => ({...note}));

    songTime = 0;
    health= 100;
    updateHP();

    typingActive = false;
    currentWord = 0;
    letterTyped = 0;
    typingTime = 0;

    heldKeys = [];
    activeHold = null;
    holdProgress = 0;

    typingScreen.style.display = "none";
    deathScreen.style.display = "none";

    playing = true;
    typingComp = false;
    gameLoop();
});


function drawGame() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let startX = (canvas.width-lanes*laneWidth)/2;

    for (let index = 0; index < lanes; index++) {
        let x = startX + index * laneWidth;

        ctx.fillStyle = "#151522";
        ctx.fillRect(x,0,laneWidth-5,canvas.height);

        ctx.fillStyle = "white";
        ctx.fillRect(x+15,canvas.height - 120,65,8);
    }

    for (let i = notes.length-1; i >= 0; i--) {
        let note = notes[i];

        if (!note.spawned) continue;

        let x = startX + note.lane * laneWidth + 15;
        let hitPosition = canvas.height - 120;

        if (note.duration) {
            let holdHeight;

            if (note === activeHold) {
                holdHeight = holdStartHeight * (note.remaining/note.duration);
            } else {
                holdHeight = note.duration * noteSpeed * 5;
            }

            ctx.fillStyle = "#70DDA0";
            ctx.fillRect(
                x,
                note.y - holdHeight + 25,
                noteSize,
                holdHeight
            );

            ctx.fillStyle = "#ffffff";
            ctx.fillRect(x,note.y,noteSize,25);

        } else {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(x,note.y,noteSize,25);
        }

        if (note !== activeHold) {
            note.y += noteSpeed;
        }

        if (note.duration && note !== activeHold) {
            let holdHeight = note.duration * noteSpeed * 5;

            if (note.y - holdHeight + 25 > hitPosition) {
                health -= 10;
                updateHP();
                notes.splice(i,1);
            }
        }

        else if (!note.duration && note.y > hitPosition+40) {
            health -= 10;
            updateHP();
            notes.splice(i,1);
        }
    }
}


function showHitMessage(message) {
    hitMessage.innerText = message
    hitMessage.style.display = "block";

    setTimeout(function() {
        hitMessage.style.display = "none";
    }, 700);
}


function updateTypingDisplay() {
    let sentence = typing[0].words[currentWord];
    let display = "";

    for (let i = 0; i < sentence.length; i++) {
        if(sentence[i] === " ") {
            display += " ";
        } else if (i<letterTyped) {
            display += `<span class="typed">${sentence[i]}</span>`;
        } else {
            display += `<span>${sentence[i]}</span>`;
        }
    }
    typingScreen.innerHTML = display;
}

function updateHP() {
    health = Math.max(0,health);
    healthFill.style.width = health + "%"

    if (health <= 0) {
        playing = false;

        setTimeout(function name() {
            deathScreen.style.display = "block"
        },300);
    }
}

function gameLoop() {
    if (!playing) return;
    songTime+= 1/60;
    if(activeHold !== null) {
        if (heldKeys.includes(activeHold.key)) {
            activeHold.remaining -= noteSpeed/60;

            if(activeHold.remaining <= 0) {
                showHitMessage("YOUR GOATED");
                
                notes.splice(notes.indexOf(activeHold),1);
                activeHold = null;
            }
        } else {
            health -= 10;
            updateHP();

            notes.splice(notes.indexOf(activeHold),1);
            activeHold = null;
        }
    }

    if(typing.length > 0 && songTime >= typing[0].time && !typingActive && !typingComp) {
        typingActive = true;
        currentWord = 0;
        typingTime = 5;

        typingScreen.style.display = "block";
        letterTyped = 0;
        updateTypingDisplay();
    }

    if (typingActive) {
        typingTime -= 1/60;
        if(typingTime<=0) {
            health -= 20;
            updateHP();

            typingActive = false;
            typingComp = true;
            typingScreen.style.display = "none";
        }
    }

    for(let note of notes) {
        if(note.time - travelTime <= songTime && !note.spawned){
            note.y = 0;
            note.spawned = true;
        }
    }

    drawGame();
    requestAnimationFrame(gameLoop);
}

function createNote() {
    let randomLane = Math.floor(Math.random()*4);

    notes.push({
        lane: randomLane,
        y: 0
    });
}

document.addEventListener("keydown",function(event) {
    //typing portion
    if (typingActive) {
        let sentence = typing[0].words[currentWord];

        while (sentence[letterTyped] === " ") {
            letterTyped++;
        }
        
        if (event.key.toUpperCase() === sentence[letterTyped]) {
            letterTyped++;
            
            while (sentence[letterTyped] === " ") {
                letterTyped++;
            }

            if (letterTyped === sentence.length) {
                currentWord++
                letterTyped = 0;

                if (currentWord < typing[0].words.length) {
                    updateTypingDisplay();
                } else {
                    typingActive = false;
                    typingComp = true;
                    typingScreen.style.display = "none";
                }
            } else {
                updateTypingDisplay();
            }
        }
    }

    //normal rhythem game portion
    let key = event.key.toLowerCase();
    let lane = keys.indexOf(key);

    if(lane === -1) return;

    let hitPosition = canvas.height -120;

    let closetNote = -1;
    let smallestDistance = 40;

    for (let index = 0; index < notes.length; index++) {
        let note = notes[index]
        if(note.started) continue;
        let noteCenter = note.y + 12.5;

        let distance = Math.abs(noteCenter-hitPosition)

        if(note.lane === lane && 
            distance <= smallestDistance) {
            smallestDistance = distance;
            closetNote = index;
        }
    }

    if (closetNote !== -1) {
        let note = notes[closetNote];

        if (note.duration) {
            activeHold = note;
            activeHold.key= keys[note.lane];
            activeHold.remaining = note.duration;
            activeHold.started = true;

            holdStartHeight = note.duration * noteSpeed *5;
        } else {
            let noteCenter = note.y + 12.5;
            let distance = Math.abs(noteCenter-hitPosition);

            if(distance<=15) {
                showHitMessage("YOUR GOATED!");
            } else if(distance<=30) {
                showHitMessage("YOUR COOL!");
            }
            
            notes.splice(closetNote,1)
        }
    }
});

document.addEventListener("keydown", function (event){
    let key = event.key.toLowerCase();
    if (keys.includes(key) && !heldKeys.includes(key)) {
        heldKeys.push(key);
    }
})

document.addEventListener("keyup", function (event){
    let key = event.key.toLowerCase();
    heldKeys = heldKeys.filter(k=>k!==key);
})
