var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");
var button = document.getElementById("start");
var message = document.getElementById("status");
var GROUND = 220;   
var LOUDNESS = 30;    
var GAME_TIME = 30;  
var SNACKS = ["🍕", "🍟", "🍩", "🍿"];
var playerY = GROUND;
var speed = 0;
var item = {};
var score = 0;
var best = 0;
var timeLeft = GAME_TIME;
var volume = 0;
var holding = false;  
var playing = false;
var lastTime = 0;
var mic, data, audio;
var feedbackText = "";
var feedbackColor = "#ffffff";
var feedbackUntil = 0;
function showFeedback(text, color) {
  feedbackText = text;
  feedbackColor = color;
  feedbackUntil = Date.now() + 900;
}
var scoreboard = document.getElementById("scoreboard");
var finalScore = document.getElementById("finalScore");
var bestScoreText = document.getElementById("bestScore");
var continueButton = document.getElementById("continueButton");
function startMic() {
  button.disabled = true;
  audio = new AudioContext();
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(function (stream) {
      mic = audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(mic);
      data = new Uint8Array(mic.fftSize);
      startGame();
    })
    .catch(function () {
      button.disabled = false;
      message.textContent = "Microphone permission is required!";
    });
}
function getVolume() {
  if (!mic) return 0;
  mic.getByteTimeDomainData(data);
  var loudest = 0;
  for (var i = 0; i < data.length; i++) {
    loudest = Math.max(loudest, Math.abs(data[i] - 128));
  }
  return loudest;
}
function newItem() {
  var isChilli = Math.random() < 0.25;
  item.x = 600;
  item.y = 100 + Math.random() * 80;
  item.icon = isChilli ? "🌶️" : SNACKS[Math.floor(Math.random() * SNACKS.length)];
  item.points = isChilli ? -2 : 1;
}
function movePlayer(step) {
  var shouting = volume > LOUDNESS || holding;
  if (shouting && playerY == GROUND && speed == 0) {
    speed = -13;
  }
  var gravity = shouting ? 0.6 : 1.2;
  speed += gravity * step;
  playerY += speed * step;
  if (playerY >= GROUND) {
    playerY = GROUND;
    speed = 0;
  }
}
function moveItem(step) {
  item.x -= (5 + score / 5) * step;
  var touched = Math.abs(item.x - 100) < 35 &&
                Math.abs(item.y - (playerY + 20)) < 35;
  if (touched) {
    score = Math.max(0, score + item.points);
    if (item.points > 0) {
      showFeedback("✨ YUMMY! +1", "#16a34a");
      message.textContent = "🎉 Yummy! You caught a snack!";
    } else {
      showFeedback("⚠️ HOT! -2", "#dc2626");
      message.textContent = "🌶️ Ouch! That chilli was spicy!";
    }
  }
  if (touched || item.x < -20) {
    newItem();
  }
}

function draw() {
  ctx.clearRect(0, 0, 600, 300);
  ctx.fillStyle = "#3a9d23";
  ctx.fillRect(0, 260, 600, 40);
  ctx.fillStyle = "#ff7a00";
  ctx.fillRect(80, playerY, 40, 40);
  ctx.fillStyle = "#2b1400";
  ctx.fillRect(97, playerY + 8, 6, 6);
  ctx.fillRect(110, playerY + 8, 6, 6);
  var mouth = volume > LOUDNESS || holding ? 14 : 4;
  ctx.fillRect(100, playerY + 22, 14, mouth);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "34px sans-serif";
  if (playing) ctx.fillText(item.icon, item.x, item.y);
  if (Date.now() < feedbackUntil) {
    ctx.globalAlpha = Math.min(1, (feedbackUntil - Date.now()) / 300);
    ctx.fillStyle = feedbackColor;
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(feedbackText, 300, 90);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = "#2b1400";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("Score " + score, 70, 25);
  ctx.fillText("Time " + Math.ceil(timeLeft), 300, 25);
  ctx.fillText("Best " + best, 530, 25);
  ctx.fillStyle = "#ffd60a";
  ctx.fillRect(20, 272, Math.min(volume, 100) * 2, 16);
  ctx.fillStyle = "white";
  ctx.fillRect(20 + LOUDNESS * 2, 268, 3, 24);
}
function loop(now) {
  if (!playing) return;

  var step = Math.min((now - lastTime) / 16.7, 3);
  lastTime = now;
  volume = getVolume();

  movePlayer(step);
  moveItem(step);
  timeLeft = Math.max(0, timeLeft - step / 60);
  draw();

  if (timeLeft <= 0) {
    endGame();
    return;
  }

  requestAnimationFrame(loop);
}
function startGame() {
  score = 0;
  timeLeft = GAME_TIME;
  playerY = GROUND;
  speed = 0;
  playing = true;
  newItem();
  lastTime = performance.now();
  requestAnimationFrame(loop);

  scoreboard.style.display = "none";
  button.style.display = "none";
  message.textContent = "🎤 Speak loudly to jump!";
}
function endGame() {
  playing = false;
  best = Math.max(best, score);
  finalScore.textContent = score;
  bestScoreText.textContent = "🏆 Best Score: " + best;
  scoreboard.style.display = "block";
  button.disabled = false;
  message.textContent = "🎉 Game completed!";
}
button.onclick = function () {
  startMic();
};
continueButton.onclick = function () {
  startGame();
};
canvas.onpointerdown = function () {
  if (playing) holding = true;
};
window.onpointerup = function () { holding = false; };
window.onpointercancel = function () { holding = false; };
window.onkeydown = function (e) {
  if (e.code == "Space" && playing) {
    e.preventDefault();
    holding = true;
  }
};
window.onkeyup = function (e) {
  if (e.code == "Space") holding = false;
};
draw();