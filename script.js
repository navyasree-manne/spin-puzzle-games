const wheel = document.getElementById("wheel");
const spinButton = document.getElementById("spinButton");
const soundButton = document.getElementById("soundButton");

const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("highScore");
const livesElement = document.getElementById("lives");
const levelElement = document.getElementById("level");

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");

const resultElement = document.getElementById("result");
const restartButton = document.getElementById("restartButton");
const timerElement = document.getElementById("timer");


// =========================
// SOUNDS
// =========================

const spinSound = new Audio("sounds/spin.mp3");
const correctSound = new Audio("sounds/correct.mp3");
const wrongSound = new Audio("sounds/wrong.mp3");
const timeUpSound = new Audio("sounds/timeup.mp3");

spinSound.volume = 0.5;
correctSound.volume = 0.7;
wrongSound.volume = 0.7;
timeUpSound.volume = 0.7;


// =========================
// GAME VARIABLES
// =========================

let soundEnabled = true;

let score = 0;
let lives = 3;
let level = 1;

let highScore =
    Number(localStorage.getItem("highScore")) || 0;

let spinning = false;
let timeLeft = 15;
let timerInterval = null;

let doublePoints = false;


// =========================
// INITIAL DISPLAY
// =========================

scoreElement.textContent = score;
highScoreElement.textContent = highScore;
livesElement.textContent = lives;
levelElement.textContent = level;


// =========================
// PUZZLE QUESTIONS
// =========================

const puzzles = [

    {
        type: "puzzle",
        question: "What comes next? 2, 4, 6, 8, ?",
        options: ["9", "10", "11", "12"],
        answer: "10"
    },

    {
        type: "puzzle",
        question: "What is 5 × 5?",
        options: ["20", "25", "30", "35"],
        answer: "25"
    },

    {
        type: "puzzle",
        question: "What comes next? 5, 10, 15, 20, ?",
        options: ["22", "23", "25", "30"],
        answer: "25"
    },

    {
        type: "quiz",
        question: "What is the capital of India?",
        options: ["Mumbai", "Delhi", "Chennai", "Kolkata"],
        answer: "Delhi"
    },

    {
        type: "quiz",
        question: "Which planet is known as the Red Planet?",
        options: ["Earth", "Mars", "Venus", "Jupiter"],
        answer: "Mars"
    },

    {
        type: "quiz",
        question: "How many days are there in a week?",
        options: ["5", "6", "7", "8"],
        answer: "7"
    },

    {
        type: "quiz",
        question: "Which is the largest ocean?",
        options: ["Atlantic", "Indian", "Pacific", "Arctic"],
        answer: "Pacific"
    },

    {
        type: "challenge",
        question: "What is 12 × 8?",
        options: ["86", "96", "106", "108"],
        answer: "96"
    },

    {
        type: "challenge",
        question: "What is 144 ÷ 12?",
        options: ["10", "11", "12", "14"],
        answer: "12"
    }

];


// =========================
// WHEEL CATEGORIES
// =========================

const categories = [
    "PUZZLE",
    "QUIZ",
    "BONUS",
    "CHALLENGE",
    "DOUBLE",
    "TRY AGAIN"
];


// =========================
// SOUND BUTTON
// =========================

soundButton.addEventListener("click", function () {

    soundEnabled = !soundEnabled;

    if (soundEnabled) {

        soundButton.textContent = "🔊 Sound ON";

    } else {

        soundButton.textContent = "🔇 Sound OFF";

        spinSound.pause();
        correctSound.pause();
        wrongSound.pause();
        timeUpSound.pause();
    }

});


// =========================
// SPIN BUTTON
// =========================

spinButton.addEventListener(
    "click",
    spinWheel
);


// =========================
// SPIN WHEEL
// =========================

function spinWheel() {

    if (spinning) {
        return;
    }

    if (lives <= 0) {
        return;
    }

    spinning = true;

    spinButton.disabled = true;

    clearInterval(timerInterval);

    optionsElement.innerHTML = "";

    resultElement.textContent = "";

    resultElement.className = "result";

    questionElement.textContent =
        "🎡 Spinning...";


    // SOUND

    if (soundEnabled) {

        spinSound.currentTime = 0;

        spinSound.play().catch(() => {});
    }


    // RANDOM CATEGORY

    const randomCategory =
        categories[
            Math.floor(
                Math.random() * categories.length
            )
        ];


    // RANDOM ROTATION

    const randomRotation =
        1800 +
        Math.floor(
            Math.random() * 1800
        );

    wheel.style.transform =
        `rotate(${randomRotation}deg)`;


    setTimeout(function () {

        handleCategory(randomCategory);

        spinning = false;

    }, 4000);
}


// =========================
// HANDLE CATEGORY
// =========================

function handleCategory(category) {

    if (category === "PUZZLE") {

        showQuestion("puzzle");

    }

    else if (category === "QUIZ") {

        showQuestion("quiz");

    }

    else if (category === "BONUS") {

        bonusRound();

    }

    else if (category === "CHALLENGE") {

        showQuestion("challenge");

    }

    else if (category === "DOUBLE") {

        doubleRound();

    }

    else if (category === "TRY AGAIN") {

        tryAgain();

    }
}


// =========================
// SHOW QUESTION
// =========================

function showQuestion(type) {

    const availableQuestions =
        puzzles.filter(function (puzzle) {

            return puzzle.type === type;

        });


    const puzzle =
        availableQuestions[
            Math.floor(
                Math.random() *
                availableQuestions.length
            )
        ];


    questionElement.textContent =
        puzzle.question;

    optionsElement.innerHTML = "";


    puzzle.options.forEach(function (option) {

        const button =
            document.createElement("button");

        button.className = "option";

        button.textContent = option;


        button.addEventListener(
            "click",
            function () {

                checkAnswer(
                    option,
                    puzzle.answer
                );

            }
        );


        optionsElement.appendChild(button);

    });


    startTimer();
}


// =========================
// BONUS
// =========================

function bonusRound() {

    clearInterval(timerInterval);

    const bonusPoints = 20;

    score += bonusPoints;

    scoreElement.textContent = score;

    updateHighScore();

    updateLevel();


    questionElement.textContent =
        "🎁 BONUS ROUND!";

    optionsElement.innerHTML = "";


    resultElement.textContent =
        "🎁 BONUS! +20 Points";

    resultElement.className =
        "result correct-result";


    if (soundEnabled) {

        correctSound.currentTime = 0;

        correctSound.play().catch(() => {});
    }


    celebrate();


    restartButton.style.display =
        "inline-block";

    spinButton.disabled = false;
}


// =========================
// DOUBLE ROUND
// =========================

function doubleRound() {

    clearInterval(timerInterval);

    doublePoints = true;


    questionElement.textContent =
        "✖️ DOUBLE POINTS!";

    optionsElement.innerHTML = "";


    resultElement.textContent =
        "🔥 Next correct answer gives DOUBLE points!";

    resultElement.className =
        "result correct-result";


    restartButton.style.display =
        "none";

    spinButton.disabled = false;
}


// =========================
// TRY AGAIN
// =========================

function tryAgain() {

    clearInterval(timerInterval);

    questionElement.textContent =
        "🔄 TRY AGAIN!";

    optionsElement.innerHTML = "";


    resultElement.textContent =
        "😊 No life lost! Spin again.";

    resultElement.className =
        "result correct-result";


    restartButton.style.display =
        "none";

    spinButton.disabled = false;
}


// =========================
// TIMER
// =========================

function startTimer() {

    clearInterval(timerInterval);

    timeLeft = 15;

    timerElement.textContent =
        timeLeft;


    document
        .querySelector(".timer")
        .classList.remove("warning");


    timerInterval =
        setInterval(function () {

            timeLeft--;

            timerElement.textContent =
                timeLeft;


            if (timeLeft <= 5) {

                document
                    .querySelector(".timer")
                    .classList.add("warning");
            }


            if (timeLeft <= 0) {

                clearInterval(timerInterval);

                timeUp();
            }

        }, 1000);
}


// =========================
// CHECK ANSWER
// =========================

function checkAnswer(
    selected,
    correct
) {

    clearInterval(timerInterval);


    const allOptions =
        document.querySelectorAll(".option");


    allOptions.forEach(function (button) {

        button.disabled = true;


        if (button.textContent === correct) {

            button.classList.add("correct");
        }


        if (
            button.textContent === selected &&
            selected !== correct
        ) {

            button.classList.add("wrong");
        }

    });


    // CORRECT

    if (selected === correct) {

        if (soundEnabled) {

            correctSound.currentTime = 0;

            correctSound.play().catch(() => {});
        }


        let points = 10;


        if (doublePoints) {

            points = 20;

            doublePoints = false;
        }


        score += points;

        scoreElement.textContent =
            score;


        updateHighScore();

        updateLevel();

        celebrate();


        resultElement.textContent =
            `🎉 Correct Answer! +${points} Points`;

        resultElement.className =
            "result correct-result";

    }


    // WRONG

    else {

        if (soundEnabled) {

            wrongSound.currentTime = 0;

            wrongSound.play().catch(() => {});
        }


        doublePoints = false;

        loseLife();


        if (lives > 0) {

            resultElement.textContent =
                "❌ Wrong Answer! ❤️ Life Lost! Correct answer is " +
                correct;

            resultElement.className =
                "result wrong-result";
        }

    }


    if (lives > 0) {

        restartButton.style.display =
            "inline-block";

        spinButton.disabled = false;
    }
}


// =========================
// TIME UP
// =========================

function timeUp() {

    const allOptions =
        document.querySelectorAll(".option");


    allOptions.forEach(function (button) {

        button.disabled = true;

    });


    if (soundEnabled) {

        timeUpSound.currentTime = 0;

        timeUpSound.play().catch(() => {});
    }


    doublePoints = false;

    loseLife();


    if (lives > 0) {

        resultElement.textContent =
            "⏰ Time Up! ❤️ Life Lost";

        resultElement.className =
            "result wrong-result";

        restartButton.style.display =
            "inline-block";

        spinButton.disabled = false;
    }
}


// =========================
// LOSE LIFE
// =========================

function loseLife() {

    lives--;

    livesElement.textContent =
        lives;


    if (lives <= 0) {

        gameOver();
    }
}


// =========================
// GAME OVER
// =========================

function gameOver() {

    clearInterval(timerInterval);

    spinButton.disabled = true;


    const allOptions =
        document.querySelectorAll(".option");


    allOptions.forEach(function (button) {

        button.disabled = true;

    });


    resultElement.textContent =
        "💀 GAME OVER!";

    resultElement.className =
        "result wrong-result";


    restartButton.style.display =
        "inline-block";
}


// =========================
// HIGH SCORE
// =========================

function updateHighScore() {

    if (score > highScore) {

        highScore = score;

        localStorage.setItem(
            "highScore",
            highScore
        );

        highScoreElement.textContent =
            highScore;
    }
}


// =========================
// LEVEL SYSTEM
// =========================

function updateLevel() {

    const newLevel =
        Math.floor(score / 30) + 1;


    if (newLevel > level) {

        level = newLevel;

        levelElement.textContent =
            level;


        resultElement.textContent =
            `🚀 LEVEL UP! Level ${level}!`;

        resultElement.className =
            "result correct-result";


        celebrate();
    }
}


// =========================
// CONFETTI
// =========================

function celebrate() {

    if (typeof confetti === "function") {

        confetti({

            particleCount: 100,

            spread: 90,

            origin: {
                y: 0.6
            }

        });
    }
}


// =========================
// PLAY AGAIN
// =========================

restartButton.addEventListener(
    "click",
    restartGame
);


function restartGame() {

    clearInterval(timerInterval);

    score = 0;

    lives = 3;

    level = 1;

    doublePoints = false;


    scoreElement.textContent =
        score;

    livesElement.textContent =
        lives;

    levelElement.textContent =
        level;


    timeLeft = 15;

    timerElement.textContent =
        timeLeft;


    document
        .querySelector(".timer")
        .classList.remove("warning");


    questionElement.textContent =
        "Spin the wheel to get a puzzle!";


    optionsElement.innerHTML = "";


    resultElement.textContent = "";

    resultElement.className =
        "result";


    restartButton.style.display =
        "none";


    spinButton.disabled = false;

    spinning = false;


    wheel.style.transform =
        "rotate(0deg)";
}