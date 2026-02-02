// Configurable options
const CONFIG = {
  // Pass criteria: 'allYes' requires all answers to be Yes; 'threshold' uses percentage
  passCriteria: "allYes", // 'allYes' | 'threshold'
  passThresholdPercent: 80,
  // Optional webhook to notify when quiz is completed (e.g., Discord, Formspree, Pipedream)
  // Example (Discord): https://discord.com/api/webhooks/XXX/YYY
  // Example (Formspree): https://formspree.io/f/yourFormId
  notifyWebhookUrl: "https://formspree.io/f/xojlngpz",
};

// Customize your questions here (Yes/No)
const QUESTIONS = [
  "Do you love me?",
  "Did you smile today because of something I did?",
  "Do you enjoy our goofy little adventures?",
  "Would you watch a cheesy rom-com with me?",
  "Do you think I'm funny (even when I'm not)?",
  "Would you want to go on a spontaneous road trip with me?",
  "Do you like it when I surprise you with little gifts?",
  "Can you see yourself with me for a long time?",
  "Do my hugs make you feel safe and loved?",
  "Would you want to try cooking together (even if it's a disaster)?",
  "Do you enjoy the music I share with you?",
  "Would you dance with me in the kitchen at midnight?",
  "Would you want to build a blanket fort and watch movies with me?",
  "Will you be my Valentine if you pass this quiz?",
];

// App state
let state = {
  name: "",
  index: 0,
  answers: [], // 'yes' | 'no'
  clickedNoOnCurrent: false, // Track if she clicked "no" on current question
};

// Elements
const el = {
  start: document.getElementById("start"),
  quiz: document.getElementById("quiz"),
  result: document.getElementById("result"),
  nameInput: document.getElementById("name"),
  startBtn: document.getElementById("startBtn"),
  yesBtn: document.getElementById("yesBtn"),
  noBtn: document.getElementById("noBtn"),
  question: document.getElementById("question"),
  progressBar: document.getElementById("progressBar"),
  progressText: document.getElementById("progressText"),
  resultTitle: document.getElementById("resultTitle"),
  resultMessage: document.getElementById("resultMessage"),
  retryBtn: document.getElementById("retryBtn"),
  valentineChoice: document.getElementById("valentineChoice"),
  yesBtn1: document.getElementById("yesBtn1"),
  yesBtn2: document.getElementById("yesBtn2"),
};

function show(view) {
  // Hide all
  [el.start, el.quiz, el.result].forEach((s) => {
    s.classList.remove("visible");
    s.setAttribute("aria-hidden", "true");
    s.style.display = "none";
  });
  // Show target
  view.classList.add("visible");
  view.removeAttribute("aria-hidden");
  view.style.display = "block";
}

function startQuiz() {
  state.name = (el.nameInput.value || "").trim();
  if (!state.name) {
    el.nameInput.focus();
    el.nameInput.style.borderColor = "#ff4d8d";
    setTimeout(() => {
      el.nameInput.style.borderColor = "";
    }, 1000);
    return;
  }
  state.index = 0;
  state.answers = [];
  show(el.quiz);
  renderQuestion();
}

function renderQuestion() {
  const total = QUESTIONS.length;
  const i = state.index;
  el.question.textContent = QUESTIONS[i] || "Question";
  const pct = Math.round((i / total) * 100);
  el.progressBar.style.width = pct + "%";
  el.progressText.textContent = `Question ${i + 1} / ${total}`;
  state.clickedNoOnCurrent = false; // Reset for each new question
}

function answer(val) {
  if (val === "no") {
    // Shake the page and re-ask the question
    state.clickedNoOnCurrent = true;
    document.body.classList.add("shake");
    setTimeout(() => {
      document.body.classList.remove("shake");
    }, 500);
    // Don't proceed, just stay on current question
    return;
  }

  // If she clicked "no" before and now clicked "yes", praise her
  if (state.clickedNoOnCurrent) {
    el.question.textContent = "Good girl! 💕";
    setTimeout(() => {
      state.clickedNoOnCurrent = false;
      proceedToNext(val);
    }, 1200);
  } else {
    proceedToNext(val);
  }
}

function proceedToNext(val) {
  state.answers.push(val);
  const next = state.index + 1;
  if (next >= QUESTIONS.length) {
    finish();
  } else {
    state.index = next;
    renderQuestion();
  }
}

function computeResult() {
  const total = QUESTIONS.length;
  const yesCount = state.answers.filter((a) => a === "yes").length;
  const percent = Math.round((yesCount / total) * 100);
  let passed = false;
  if (CONFIG.passCriteria === "allYes") passed = yesCount === total;
  else if (CONFIG.passCriteria === "threshold")
    passed = percent >= CONFIG.passThresholdPercent;
  return { total, yesCount, percent, passed };
}

async function finish() {
  const { total, yesCount, percent, passed } = computeResult();
  const nameText = state.name ? `${state.name}, ` : "";
  el.resultTitle.textContent = passed ? "Well! 💞" : "Hmm… 🫣";
  el.resultMessage.textContent = passed
    ? `${nameText}you passed with ${percent}% Yes.
			 So… will you be my Valentine?`
    : `${nameText}you got ${percent}% Yes. I still adore you.
			 Want to try again?`;

  show(el.result);

  // Trigger confetti if 100%
  if (percent === 100) {
    createConfetti();
    el.retryBtn.style.display = "none";
    el.valentineChoice.style.display = "block";
    el.resultMessage.textContent = `${nameText}you got ${percent}% Yes! You know me so well! 😍`;
  } else {
    el.retryBtn.style.display = "inline-block";
    el.valentineChoice.style.display = "none";
  }

  // Fire a notification if configured
  if (CONFIG.notifyWebhookUrl) {
    try {
      console.log("Sending notification...");
      await sendNotification({
        name: state.name || null,
        total,
        yesCount,
        percent,
        passed,
        answers: state.answers,
        userAgent: navigator.userAgent,
        finishedAt: new Date().toISOString(),
      });
      console.log("Notification sent successfully!");
    } catch (err) {
      console.error("Notification failed:", err);
      alert("Could not send notification. Check console for details.");
    }
  }
}

async function sendNotification(payload) {
  const target = CONFIG.notifyWebhookUrl;
  const isDiscord = /discord\.com\/api\/webhooks\//.test(target);
  const isFormspree = /formspree\.io/.test(target);

  let body;
  let headers = { "Content-Type": "application/json" };

  if (isDiscord) {
    const text =
      `Valentine Quiz Completed\n` +
      `Name: ${payload.name || "Unknown"}\n` +
      `Score: ${payload.percent}% (Yes: ${payload.yesCount}/${payload.total})\n` +
      `Passed: ${payload.passed ? "Yes" : "No"}\n` +
      `Time: ${payload.finishedAt}`;
    body = { content: text };
  } else if (isFormspree) {
    // Formspree expects named fields
    body = {
      name: payload.name || "Unknown",
      score: `${payload.percent}%`,
      yesCount: `${payload.yesCount}/${payload.total}`,
      passed: payload.passed ? "Yes" : "No",
      answers: payload.answers.join(", "),
      timestamp: payload.finishedAt,
      message: `${payload.name || "Someone"} completed the Valentine quiz with ${payload.percent}%!`,
    };
    headers["Accept"] = "application/json";
  } else {
    body = payload;
  }

  const res = await fetch(target, {
    method: "POST",
    headers: headers,
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(
      `Webhook responded with status ${res.status}: ${errorText}`,
    );
  }

  return res;
}

function retry() {
  show(el.start);
}

function acceptValentine() {
  el.resultTitle.textContent = "You said YES! 💖🎉";
  el.resultMessage.textContent = `${state.name}, you've made me the happiest person! Can't wait to spend Valentine's Day with you! 💕💋`;
  el.valentineChoice.style.display = "none";
  createConfetti();
}

function createConfetti() {
  const colors = [
    "#ff4d8d",
    "#ff6fa3",
    "#ffd6e6",
    "#fff4f8",
    "#ffe9f1",
    "#ffb3d1",
  ];
  const container = document.createElement("div");
  container.className = "confetti-container";
  document.body.appendChild(container);

  // Create 100 confetti pieces
  for (let i = 0; i < 100; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    confetti.style.left = Math.random() * 100 + "%";
    confetti.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = Math.random() * 0.5 + "s";
    confetti.style.animationDuration = Math.random() * 2 + 2 + "s";
    container.appendChild(confetti);
  }

  // Remove confetti after animation
  setTimeout(() => {
    container.remove();
  }, 5000);
}

// Wire up events
el.startBtn.addEventListener("click", startQuiz);
el.yesBtn.addEventListener("click", () => answer("yes"));
el.noBtn.addEventListener("click", () => answer("no"));
el.retryBtn.addEventListener("click", retry);
el.yesBtn1.addEventListener("click", acceptValentine);
el.yesBtn2.addEventListener("click", acceptValentine);

// Initial view
show(el.start);
