const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

let players = {};
let currentQuestion = 0;

const questions = [
  { image: "images/1.png", correct: "C" },
  { image: "images/2.png", correct: "B" },
  { image: "images/3.png", correct: "B" },
  { image: "images/4.png", correct: "C" },
  { image: "images/5.png", correct: "B" },
  { image: "images/6.png", correct: "B" },
  { image: "images/7.png", correct: "C" },
  { image: "images/8.png", correct: "C" },
  { image: "images/9.png", correct: "B" },
  { image: "images/10.png", correct: "C" },
];

let timer = 10;
let interval = null;

io.on("connection", (socket) => {
  socket.on("join", (name) => {
    players[socket.id] = { name, score: 0, answered: false };
    updateScores();
  });

  socket.on("answer", (choice) => {
    const player = players[socket.id];
    if (!player || player.answered) return;

    player.answered = true;

    if (choice === questions[currentQuestion].correct) {
      player.score++;
    }

    updateScores();
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    updateScores();
  });
});

function startQuestion() {
  if (currentQuestion >= questions.length) {
    endGame();
    return;
  }

  timer = Math.max(3, 10 - currentQuestion);

  Object.values(players).forEach((p) => (p.answered = false));

  io.emit("newQuestion", {
    image: questions[currentQuestion].image,
    time: timer,
    number: currentQuestion + 1,
    total: questions.length,
  });

  interval = setInterval(() => {
    timer--;
    io.emit("timer", timer);

    if (timer <= 0) {
      clearInterval(interval);
      showAnswer();
    }
  }, 1000);
}

function showAnswer() {
  io.emit("reveal", {
    correct: questions[currentQuestion].correct,
    players,
  });

  setTimeout(() => {
    currentQuestion++;
    startQuestion();
  }, 4000);
}

function updateScores() {
  const ranking = Object.values(players).sort((a, b) => b.score - a.score);
  io.emit("scores", ranking);
}

function endGame() {
  const ranking = Object.values(players).sort((a, b) => b.score - a.score);
  io.emit("gameOver", ranking);
}

http.listen(3000, () => console.log("Server running on port 3000"));
