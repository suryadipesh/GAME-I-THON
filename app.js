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