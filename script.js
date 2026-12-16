const canvas = document.getElementById("gameCanvas");
const typingScreen = document.getElementById("typingScreen");
const ctx = canvas.getContext("2d");
const healthFill = document.getElementById("healthFill");
const deathScreen = document.getElementById("deathScreen");
const restartButt = document.getElementById("restartButt");
const hitMessage = document.getElementById("hitMessage");

const winScreen = document.getElementById("winScreen");
const winRestart = document.getElementById("winRestart");

const song = new Audio("Hotcrossbuns.mp3")
song.volume = 0.5;

song.addEventListener("ended", function() {
    playing = false;
    winScreen.style.display = "flex";
});

const keys = ["d","f","j","k"];
let heldKeys = new Set();
let activeHolds = [];
let holdProgress = 0;

let travelTime = 2;

const startButt = document.getElementById("startButt");
const menu = document.getElementById("menu");
const game = document.getElementById("game");

const lanes = 4;
const laneWidth = 100;
const noteSize = 65;
const noteSpeed = 9;

const origNotes = [
    {time: 1.8, lane: 0, duration: 5},
    {time: 2.3, lane: 1, duration: 5},
    {time: 2.8, lane: 2, duration: 5},

    {time: 4.2, lane: 0, duration: 5},
    {time: 4.7, lane: 1, duration: 5},
    {time: 5.2, lane: 2, duration: 5},
    //Fast-ish Notes
    {time: 7, lane: 2},
    {time: 7.2, lane: 3},
    {time: 7.4, lane: 2},
    {time: 7.6, lane: 3},
        //higher
    {time: 8.4, lane: 0},
    {time: 8.6, lane: 1},
    {time: 8.8, lane: 0},
    {time: 9, lane: 1},
    //typing
    
];

let notes = origNotes.map(note => ({...note}));
let typing = [
    {time: 9, words:["HOT CROSS BUNS"]},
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
    travelTime = (canvas.height - 132.5) / (noteSpeed * 60);

    songTime = 0;
    song.currentTime = 0;
    health = 100;
    updateHP();
    playing = true;

    song.play()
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

    heldKeys.clear();
    activeHolds = [];
    holdProgress = 0;

    typingScreen.style.display = "none";
    deathScreen.style.display = "none";

    playing = true;
    typingComp = false;

    song.currentTime = 0;
    song.play();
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
            let holdHeight = note.duration*noteSpeed*5;

            if (activeHolds.includes(note)) {
                holdHeight = note.remaining * noteSpeed * 60;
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

        if (!activeHolds.includes(note)) {
            note.y += noteSpeed;
        }

        if (note.duration && !activeHolds.includes(note)) {
            let holdHeight = note.duration * noteSpeed * 5;

            if (note.y - holdHeight + 25 > hitPosition) {
                console.log("HOLD MISSED:", note.lane);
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
        song.pause();

        setTimeout(function name() {
            deathScreen.style.display = "block"
        },300);
    }
}

function gameLoop() {
    if (!playing) return;
    songTime = song.currentTime;
    for (let i = activeHolds.length - 1; i >= 0; i--) {
    let hold = activeHolds[i];

    if (heldKeys.has(hold.key)) {
        hold.remaining -= 1 / 60;

        if (hold.remaining <= 0) {
            showHitMessage("YOUR GOATED!");

            notes.splice(notes.indexOf(hold), 1);
            activeHolds.splice(i, 1);
        }
        } else {
            health -= 10;
            updateHP();

            notes.splice(notes.indexOf(hold), 1);
            activeHolds.splice(i, 1);
        }
    }

    if(typing.length > 0 && songTime >= typing[0].time && !typingActive && !typingComp) {
        typingActive = true;
        currentWord = 0;
        typingTime = 3;

        typingScreen.style.display = "block";
        letterTyped = 0;
        updateTypingDisplay();
    }

    if (typingActive) {
        typingTime -= 1/60;
        if(typingTime<=0) {
            health = 0;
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

document.addEventListener("keydown", function(event) {

    let key = event.key.toLowerCase();
    let lane = keys.indexOf(key);

    heldKeys.add(key);

    // Typing portion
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
                currentWord++;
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

    // Rhythm game portion
    if (lane === -1) return;
    if (event.repeat) return;

    let hitPosition = canvas.height - 120;
    let closestNote = -1;
    let smallestDistance = 40;

    for (let index = 0; index < notes.length; index++) {
        let note = notes[index];

        if (note.started || !note.spawned) continue;

        let noteCenter = note.y + 12.5;
        let distance = Math.abs(noteCenter - hitPosition);

        if (note.lane === lane && distance <= smallestDistance) {
            smallestDistance = distance;
            closestNote = index;
        }
    }

    if (closestNote !== -1) {
        let note = notes[closestNote];

        if (note.duration) {
            note.key = key;
            note.remaining = note.duration * 5 / 60;
            note.started = true;
            activeHolds.push(note);
        } else {
            let distance = Math.abs(note.y + 12.5 - hitPosition);

            if (distance <= 15) {
                showHitMessage("YOUR GOATED!");
            } else if (distance <= 30) {
                showHitMessage("YOUR COOL!");
            }

            notes.splice(closestNote, 1);
        }
    }
});

document.addEventListener("keyup", function(event) {
    let key = event.key.toLowerCase();
    heldKeys.delete(key);
});

winRestart.addEventListener("click", function() {
    winScreen.style.display = "none";
    restartButt.click();
});