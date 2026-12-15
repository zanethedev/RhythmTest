const canvas = document.getElementById("gameCanvas");
const typingScreen = document.getElementById("typingScreen");
const ctx = canvas.getContext("2d");

const keys = ["d","f","j","k"];

const startButt = document.getElementById("startButt");
const menu = document.getElementById("menu");
const game = document.getElementById("game");

const lanes = 4;
const laneWidth = 100;
const noteSize = 65;
const noteSpeed = 9;
const travelTime = 2;

let notes = [
    {time: 3, lane: 0},
    {time: 3.5, lane: 1},
    {time: 4, lane: 2},
    {time: 4.5, lane: 3},
    {time: 5, lane: 2}
];

let typing = [
    {time: 7, words:["LOCK IN BRO"]}
]

let noteTimer = 0;
let playing = false;
let songTime = 0;
let typingActive = false;
let currentWord = 0;
let letterTyped = 0;


startButt.addEventListener("click", function() {
    menu.style.display ="none";
    game.style.display="block"

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    songTime = 0;
    playing = true;
    gameLoop();
});

function drawGame() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let startX = (canvas.width-lanes*laneWidth)/2

    for (let index = 0; index < lanes; index++) {
        let x = startX + index * laneWidth;

        ctx.fillStyle = "#151522"
        ctx.fillRect(x,0,laneWidth-5,canvas.height);

        ctx.fillStyle = "white";
        ctx.fillRect(x+15,canvas.height - 120,65,8);
    }

    for (let i = notes.length-1; i >= 0; i--) {

        let note = notes[i];
        if(!note.spawned) continue;

        let x = startX + note.lane * laneWidth +15;

        ctx.fillStyle = "#ffffff"
        ctx.fillRect(x,note.y,noteSize,25);
        
        note.y += noteSpeed;

        if(note.y > canvas.height) {
            notes.splice(i,1);
        }
    }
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




function gameLoop() {
    if (!playing) return;
    songTime+= 1/60;

    if(typing.length > 0 && songTime >= typing[0].time && !typingActive) {
        typingActive = true;
        currentWord = 0;

        typingScreen.style.display = "block";
        letterTyped = 0;
        updateTypingDisplay();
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
                    typingScreen.style.display = "none";
                }
            } else {
                updateTypingDisplay();
            }
        }
        return;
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
        let noteCenter = note.y + 12.5;

        let distance = Math.abs(noteCenter-hitPosition)

        if(note.lane === lane && 
            distance <= smallestDistance) {
            smallestDistance = distance;
            closetNote = index;
        }
    }

    if (closetNote !== -1) {
        notes.splice(closetNote,1)
    }
})
