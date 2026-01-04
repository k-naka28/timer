const timeDisplay = document.getElementById("time-display");
const minutesInput = document.getElementById("minutes");
const secondsInput = document.getElementById("seconds");
const startButton = document.getElementById("start");
const pauseButton = document.getElementById("pause");
const resetButton = document.getElementById("reset");
const statusLabel = document.getElementById("status");
const modeLabel = document.getElementById("mode-label");
const ringProgress = document.querySelector(".ring-progress");
const presets = document.querySelectorAll("[data-preset]");
const modeButtons = document.querySelectorAll("[data-mode]");
const countdownControls = document.getElementById("countdown-controls");
const countdownHint = document.getElementById("countdown-hint");
const stopwatchHint = document.getElementById("stopwatch-hint");

const RING_LENGTH = 2 * Math.PI * 96;

let totalSeconds = 0;
let remainingSeconds = 0;
let elapsedSeconds = 0;
let intervalId = null;
let isRunning = false;
let mode = "countdown";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const updateRing = () => {
  if (mode === "stopwatch") {
    ringProgress.style.strokeDashoffset = "0";
    return;
  }
  if (totalSeconds <= 0) {
    ringProgress.style.strokeDashoffset = `${RING_LENGTH}`;
    return;
  }
  const progress = remainingSeconds / totalSeconds;
  ringProgress.style.strokeDashoffset = `${RING_LENGTH * (1 - progress)}`;
};

const updateDisplay = () => {
  const seconds = mode === "countdown" ? remainingSeconds : elapsedSeconds;
  timeDisplay.textContent = formatTime(seconds);
  updateRing();
};

const setStatus = (text, accent = false) => {
  statusLabel.textContent = text;
  statusLabel.style.background = accent
    ? "rgba(79, 127, 255, 0.15)"
    : "rgba(255, 106, 61, 0.15)";
  statusLabel.style.color = accent ? "#2947a4" : "#a53c20";
};

const syncInputs = () => {
  if (mode !== "countdown") return;
  const minutes = clamp(parseInt(minutesInput.value || "0", 10), 0, 180);
  const seconds = clamp(parseInt(secondsInput.value || "0", 10), 0, 59);
  minutesInput.value = minutes;
  secondsInput.value = seconds;
  totalSeconds = minutes * 60 + seconds;
  remainingSeconds = totalSeconds;
  updateDisplay();
  toggleButtons();
};

const toggleButtons = () => {
  if (mode === "countdown") {
    const hasTime = remainingSeconds > 0;
    startButton.disabled = isRunning || !hasTime;
    pauseButton.disabled = !isRunning;
    resetButton.disabled = totalSeconds === 0 && !isRunning;
    return;
  }
  startButton.disabled = isRunning;
  pauseButton.disabled = !isRunning;
  resetButton.disabled = elapsedSeconds === 0 && !isRunning;
};

const tick = () => {
  if (mode === "countdown") {
    if (remainingSeconds <= 0) {
      stopTimer();
      setStatus("Done", true);
      return;
    }
    remainingSeconds -= 1;
  } else {
    elapsedSeconds += 1;
  }
  updateDisplay();
};

const startTimer = () => {
  if (isRunning) return;
  if (mode === "countdown" && remainingSeconds <= 0) return;
  isRunning = true;
  setStatus(mode === "countdown" ? "Running" : "Timing", true);
  intervalId = window.setInterval(tick, 1000);
  toggleButtons();
};

const pauseTimer = () => {
  if (!isRunning) return;
  clearInterval(intervalId);
  isRunning = false;
  setStatus("Paused");
  toggleButtons();
};

const stopTimer = () => {
  clearInterval(intervalId);
  isRunning = false;
  toggleButtons();
};

const resetTimer = () => {
  stopTimer();
  if (mode === "countdown") {
    syncInputs();
    setStatus("Ready");
  } else {
    elapsedSeconds = 0;
    updateDisplay();
    setStatus("Stopwatch", true);
    toggleButtons();
  }
};

const setMode = (nextMode) => {
  if (mode === nextMode) return;
  stopTimer();
  mode = nextMode;
  document.body.classList.toggle("mode-stopwatch", mode === "stopwatch");
  modeButtons.forEach((button) => {
    const isActive = button.dataset.mode === mode;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  if (mode === "countdown") {
    countdownControls.classList.remove("is-hidden");
    countdownHint.classList.remove("is-hidden");
    stopwatchHint.classList.add("is-hidden");
    modeLabel.textContent = "カウントダウン";
    syncInputs();
    setStatus("Ready");
    return;
  }

  countdownControls.classList.add("is-hidden");
  countdownHint.classList.add("is-hidden");
  stopwatchHint.classList.remove("is-hidden");
  modeLabel.textContent = "ストップウォッチ";
  totalSeconds = 0;
  remainingSeconds = 0;
  elapsedSeconds = 0;
  updateDisplay();
  setStatus("Stopwatch", true);
  toggleButtons();
};

startButton.addEventListener("click", startTimer);
pauseButton.addEventListener("click", pauseTimer);
resetButton.addEventListener("click", resetTimer);

minutesInput.addEventListener("input", () => {
  if (isRunning) return;
  syncInputs();
});

secondsInput.addEventListener("input", () => {
  if (isRunning) return;
  syncInputs();
});

presets.forEach((button) => {
  button.addEventListener("click", () => {
    if (isRunning || mode !== "countdown") return;
    const preset = parseInt(button.dataset.preset, 10);
    const minutes = Math.floor(preset / 60);
    const seconds = preset % 60;
    minutesInput.value = minutes;
    secondsInput.value = seconds;
    syncInputs();
  });
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setMode(button.dataset.mode);
  });
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  }
});

syncInputs();
