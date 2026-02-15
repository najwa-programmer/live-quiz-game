const socket = io();

function join() {
  const name = document.getElementById("name").value;
  if (!name) return;

  socket.emit("join", name);

  document.getElementById("start").classList.add("hidden");
  document.getElementById("game").classList.remove("hidden");
}

function answer(choice) {
  socket.emit("answer", choice);
}

socket.on("newQuestion", (q) => {
  document.getElementById("image").src = q.image;
  document.getElementById("timer").textContent = q.time;
  document.getElementById("questionNumber").textContent =
    `Question ${q.number} / ${q.total}`;
  document.getElementById("result").textContent = "";
});

socket.on("timer", (t) => {
  document.getElementById("timer").textContent = t;
});

socket.on("reveal", (data) => {
  document.getElementById("result").textContent =
    "Correct answer: " + data.correct;
});

socket.on("scores", (ranking) => {
  const ul = document.getElementById("scores");
  ul.innerHTML = "";
  ranking.forEach((p, i) => {
    const li = document.createElement("li");
    li.textContent = `${i + 1}. ${p.name} — ${p.score} pts`;
    ul.appendChild(li);
  });
});

socket.on("gameOver", (ranking) => {
  document.getElementById("game").classList.add("hidden");
  document.getElementById("end").classList.remove("hidden");

  const ul = document.getElementById("final");
  ranking.forEach((p, i) => {
    const li = document.createElement("li");
    li.textContent = `${i + 1}. ${p.name} — ${p.score} pts`;
    ul.appendChild(li);
  });
});
