const questions = [
  {
    question: "What is the capital of France?",
    options: ["Berlin", "Madrid", "Paris", "Rome"],
    answer: 2
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answer: 1
  },
  {
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    answer: 3
  },
  {
    question: "Who wrote 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Leo Tolstoy"],
    answer: 1
  },
  {
    question: "What is the chemical symbol for Gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    answer: 2
  },
  {
    question: "Which country is the largest by land area?",
    options: ["Canada", "China", "United States", "Russia"],
    answer: 3
  },
  {
    question: "How many sides does a hexagon have?",
    options: ["5", "6", "7", "8"],
    answer: 1
  },
  {
    question: "What is the speed of light (approximately)?",
    options: ["300,000 km/s", "150,000 km/s", "450,000 km/s", "100,000 km/s"],
    answer: 0
  },
  {
    question: "Which element has the atomic number 1?",
    options: ["Helium", "Oxygen", "Hydrogen", "Carbon"],
    answer: 2
  },
  {
    question: "In which year did World War II end?",
    options: ["1943", "1944", "1945", "1946"],
    answer: 2
  }
];

const OPTION_LABELS = ["A", "B", "C", "D"];

let currentIndex = 0;
let userAnswers = new Array(questions.length).fill(null);
let score = 0;

// --- DOM References ---
const startScreen     = document.getElementById("start-screen");
const quizScreen      = document.getElementById("quiz-screen");
const resultScreen    = document.getElementById("result-screen");
const reviewScreen    = document.getElementById("review-screen");

const startBtn        = document.getElementById("start-btn");
const prevBtn         = document.getElementById("prev-btn");
const nextBtn         = document.getElementById("next-btn");
const restartBtn      = document.getElementById("restart-btn");
const reviewBtn       = document.getElementById("review-btn");
const backBtn         = document.getElementById("back-btn");

const questionCounter = document.getElementById("question-counter");
const progressFill    = document.getElementById("progress-fill");
const scoreDisplay    = document.getElementById("score-display");
const questionNumber  = document.getElementById("question-number");
const questionText    = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");

const resultEmoji     = document.getElementById("result-emoji");
const resultTitle     = document.getElementById("result-title");
const resultScore     = document.getElementById("result-score");
const resultMessage   = document.getElementById("result-message");
const resultBreakdown = document.getElementById("result-breakdown");
const reviewContent   = document.getElementById("review-content");

// --- Screen Helpers ---
function showScreen(screen) {
  [startScreen, quizScreen, resultScreen, reviewScreen].forEach(s => s.classList.add("hidden"));
  screen.classList.remove("hidden");
}

// --- Start Quiz ---
startBtn.addEventListener("click", () => {
  currentIndex = 0;
  userAnswers = new Array(questions.length).fill(null);
  score = 0;
  scoreDisplay.textContent = "Score: 0";
  showScreen(quizScreen);
  renderQuestion();
});

// --- Render Question ---
function renderQuestion() {
  const q = questions[currentIndex];

  questionCounter.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
  progressFill.style.width = `${((currentIndex + 1) / questions.length) * 100}%`;
  questionNumber.textContent = `Q${currentIndex + 1}`;
  questionText.textContent = q.question;

  prevBtn.disabled = currentIndex === 0;
  nextBtn.textContent = currentIndex === questions.length - 1 ? "Submit 🏁" : "Next →";

  optionsContainer.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerHTML = `<span class="option-label">${OPTION_LABELS[i]}</span>${opt}`;

    const saved = userAnswers[currentIndex];

    if (saved !== null) {
      // Re-render with feedback
      btn.disabled = true;
      if (i === q.answer) {
        btn.classList.add("correct");
      } else if (i === saved && saved !== q.answer) {
        btn.classList.add("wrong");
      }
    }

    if (saved === null) {
      btn.addEventListener("click", () => selectAnswer(i));
    }

    optionsContainer.appendChild(btn);
  });
}

// --- Select Answer ---
function selectAnswer(selectedIndex) {
  const q = questions[currentIndex];
  userAnswers[currentIndex] = selectedIndex;

  if (selectedIndex === q.answer) {
    score++;
    scoreDisplay.textContent = `Score: ${score}`;
  }

  // Disable all and show feedback
  const buttons = optionsContainer.querySelectorAll(".option-btn");
  buttons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.answer) {
      btn.classList.add("correct");
    } else if (i === selectedIndex && selectedIndex !== q.answer) {
      btn.classList.add("wrong");
    }
  });
}

// --- Navigation ---
prevBtn.addEventListener("click", () => {
  if (currentIndex > 0) {
    currentIndex--;
    renderQuestion();
  }
});

nextBtn.addEventListener("click", () => {
  if (currentIndex < questions.length - 1) {
    currentIndex++;
    renderQuestion();
  } else {
    showResults();
  }
});

// --- Show Results ---
function showResults() {
  let correct = 0;
  let wrong = 0;
  let skipped = 0;

  questions.forEach((q, i) => {
    if (userAnswers[i] === null) {
      skipped++;
    } else if (userAnswers[i] === q.answer) {
      correct++;
    } else {
      wrong++;
    }
  });

  const pct = Math.round((correct / questions.length) * 100);

  resultScore.textContent = correct;

  if (pct === 100) {
    resultEmoji.textContent = "🏆";
    resultTitle.textContent = "Perfect Score!";
    resultMessage.textContent = "Outstanding! You got every question right. You're a true champion!";
  } else if (pct >= 70) {
    resultEmoji.textContent = "🎉";
    resultTitle.textContent = "Great Job!";
    resultMessage.textContent = `You scored ${pct}% — well done! Keep it up and aim for perfection next time.`;
  } else if (pct >= 40) {
    resultEmoji.textContent = "👍";
    resultTitle.textContent = "Good Effort!";
    resultMessage.textContent = `You scored ${pct}%. A solid attempt — review the answers and try again!`;
  } else {
    resultEmoji.textContent = "📚";
    resultTitle.textContent = "Keep Practicing!";
    resultMessage.textContent = `You scored ${pct}%. Don't give up — review the material and try again!`;
  }

  resultBreakdown.innerHTML = `
    <div class="breakdown-item correct-item">
      <span class="breakdown-value">${correct}</span>
      <span class="breakdown-label">Correct</span>
    </div>
    <div class="breakdown-item wrong-item">
      <span class="breakdown-value">${wrong}</span>
      <span class="breakdown-label">Wrong</span>
    </div>
    <div class="breakdown-item skip-item">
      <span class="breakdown-value">${skipped}</span>
      <span class="breakdown-label">Skipped</span>
    </div>
  `;

  showScreen(resultScreen);
}

// --- Restart ---
restartBtn.addEventListener("click", () => {
  currentIndex = 0;
  userAnswers = new Array(questions.length).fill(null);
  score = 0;
  scoreDisplay.textContent = "Score: 0";
  showScreen(quizScreen);
  renderQuestion();
});

// --- Review ---
reviewBtn.addEventListener("click", () => {
  reviewContent.innerHTML = "";

  questions.forEach((q, i) => {
    const ua = userAnswers[i];
    let status, badgeClass;

    if (ua === null) {
      status = "Skipped";
      badgeClass = "badge-skip";
    } else if (ua === q.answer) {
      status = "Correct";
      badgeClass = "badge-correct";
    } else {
      status = "Wrong";
      badgeClass = "badge-wrong";
    }

    const optionsHTML = q.options.map((opt, j) => {
      let cls = "neutral";
      let icon = "";
      if (j === q.answer) {
        cls = "correct-ans";
        icon = "✓ ";
      } else if (j === ua && ua !== q.answer) {
        cls = "user-wrong";
        icon = "✗ ";
      }
      return `<div class="review-option ${cls}">${icon}${OPTION_LABELS[j]}. ${opt}</div>`;
    }).join("");

    reviewContent.innerHTML += `
      <div class="review-item">
        <div class="review-item-header">
          <span class="review-badge ${badgeClass}">${status}</span>
          <span style="color:#808090;font-size:0.85rem;">Question ${i + 1}</span>
        </div>
        <p class="review-question">${q.question}</p>
        <div class="review-options">${optionsHTML}</div>
      </div>
    `;
  });

  showScreen(reviewScreen);
});

// --- Back to Results ---
backBtn.addEventListener("click", () => {
  showScreen(resultScreen);
});

// --- Keyboard Navigation ---
document.addEventListener("keydown", (e) => {
  // Only active on the quiz screen
  if (quizScreen.classList.contains("hidden")) return;

  const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, "a": 0, "b": 1, "c": 2, "d": 3 };
  const key = e.key.toLowerCase();

  if (key in keyMap) {
    const idx = keyMap[key];
    if (userAnswers[currentIndex] === null && idx < questions[currentIndex].options.length) {
      selectAnswer(idx);
    }
  } else if (e.key === "ArrowRight" || e.key === "Enter") {
    if (!nextBtn.disabled) nextBtn.click();
  } else if (e.key === "ArrowLeft") {
    if (!prevBtn.disabled) prevBtn.click();
  }
});
