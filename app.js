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