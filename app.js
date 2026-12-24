// ===== 1. HTML elements =====
var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");
var button = document.getElementById("start");
var message = document.getElementById("status");

// ===== 2. Settings (change these to tune the game) =====
var GROUND = 220;     // player's y position on the ground
var LOUDNESS = 30;    // smaller number = easier to jump
var GAME_TIME = 30;   // seconds
var SNACKS = ["🍕", "🍟", "🍩", "🍿"];

// ===== 3. Game values =====
var playerY = GROUND;
var speed = 0;
var item = {};
var score = 0;
var best = 0;
var timeLeft = GAME_TIME;
var volume = 0;
var holding = false;  // finger, mouse or Space held down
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