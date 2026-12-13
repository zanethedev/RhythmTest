const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButt = document.getElementById("startButt");
const menu = document.getElementById("menu");
const game = document.getElementById("game");

const lanes = 4;
const laneWidth = 100;
const noteSize = 65;

let notes = [];
let noteTimer = 0;

const keys = ["d","f","j","k"];

let playing = false;

startButt.addEventListener("click", function() {
    menu.style.display ="none";
    game.style.display="block"

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    playing = true;;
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

    for (let note of notes) {
        let x = startX + note.lane * laneWidth +15;

        ctx.fillStyle = "#ffffff"
        ctx.fillRect(x,note.y,noteSize,25);
        
        note.y += 3;
    }
}

function gameLoop() {
    if (!playing) return;
    noteTimer++
    
    if (noteTimer >= 60) {
        createNote();
        noteTimer = 0;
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
