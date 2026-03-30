// ══════════════════════════════
//  NAVIGATION
// ══════════════════════════════
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function goBack(fromScreen) {
  // Stop any running timers before going back
  if (fromScreen === 'stopwatch-screen' && swRunning) swClear();
  if (fromScreen === 'countdown-screen' && cdRunning) cdStop();
  showScreen('menu-screen');
}

// ══════════════════════════════
//  STOPWATCH
// ══════════════════════════════
let swStartTime = 0;
let swElapsed   = 0;
let swInterval  = null;
let swRunning   = false;

const swDisplay   = document.getElementById('sw-display');
const swMs        = document.getElementById('sw-ms');
const swStartBtn  = document.getElementById('sw-start-btn');

function pad(n, len) { return String(n).padStart(len, '0'); }

function formatMs(ms) {
  const total = Math.floor(ms / 1000);
  return {
    hh:  pad(Math.floor(total / 3600), 2),
    mm:  pad(Math.floor((total % 3600) / 60), 2),
    ss:  pad(total % 60, 2),
    mmm: pad(ms % 1000, 3)
  };
}

function swUpdate() {
  const now = Date.now() - swStartTime + swElapsed;
  const { hh, mm, ss, mmm } = formatMs(now);
  swDisplay.textContent = `${hh}:${mm}:${ss}`;
  swMs.textContent = mmm;
}

function swToggle() {
  if (!swRunning) {
    swStartTime = Date.now();
    swInterval  = setInterval(swUpdate, 10);
    swRunning   = true;
    swStartBtn.textContent = 'Stop';
    swStartBtn.classList.add('running');
  } else {
    swElapsed += Date.now() - swStartTime;
    clearInterval(swInterval);
    swInterval = null;
    swRunning  = false;
    swStartBtn.textContent = 'Start';
    swStartBtn.classList.remove('running');
  }
}

function swClear() {
  if (swInterval) { clearInterval(swInterval); swInterval = null; }
  swRunning  = false;
  swElapsed  = 0;
  swStartTime = 0;
  swStartBtn.textContent = 'Start';
  swStartBtn.classList.remove('running');
  swDisplay.textContent = '00:00:00';
  swMs.textContent = '000';
}

// ══════════════════════════════
//  COUNTDOWN
// ══════════════════════════════
// Input buffer: stores up to 6 digits typed by the user (HHMMSS)
let cdBuffer   = [];          // e.g. [1,2,3,0,0,0] → 12:30:00
let cdTotalMs  = 0;           // milliseconds to count down from
let cdRemainMs = 0;           // remaining ms
let cdStartTime = 0;
let cdInterval  = null;
let cdRunning   = false;
let cdSet_flag  = false;      // true after Set pressed, timer ready/running

const cdDisplay  = document.getElementById('cd-display');
const cdMsEl     = document.getElementById('cd-ms');

function cdBufferToDisplay() {
  // Pad buffer to 6 digits
  const b = cdBuffer.slice(-6);
  while (b.length < 6) b.unshift(0);
  const hh  = pad(b[0] * 10 + b[1], 2);
  const mm  = pad(b[2] * 10 + b[3], 2);
  const ss  = pad(b[4] * 10 + b[5], 2);
  cdDisplay.textContent = `${hh}:${mm}:${ss}`;
  cdMsEl.textContent = '000';
}

function cdMsToDisplay(ms) {
  const total = Math.floor(ms / 1000);
  cdDisplay.textContent =
    `${pad(Math.floor(total / 3600), 2)}:${pad(Math.floor((total % 3600) / 60), 2)}:${pad(total % 60, 2)}`;
  cdMsEl.textContent = pad(ms % 1000, 3);
}

function cdBufferToMs() {
  const b = cdBuffer.slice(-6);
  while (b.length < 6) b.unshift(0);
  const hh = b[0] * 10 + b[1];
  const mm = b[2] * 10 + b[3];
  const ss = b[4] * 10 + b[5];
  return ((hh * 3600) + (mm * 60) + ss) * 1000;
}

function cdKey(digit) {
  if (cdRunning) return;          // ignore keypresses while running
  if (cdSet_flag) {               // if already set, reset first
    cdStop();
    cdSet_flag = false;
  }
  if (cdBuffer.length >= 6) return;
  cdBuffer.push(digit);
  cdBufferToDisplay();
}

function cdSet() {
  if (cdRunning) {
    // Pause
    cdRemainMs -= Date.now() - cdStartTime;
    if (cdRemainMs < 0) cdRemainMs = 0;
    clearInterval(cdInterval);
    cdInterval = null;
    cdRunning  = false;
    // Keep display as-is
    return;
  }

  // Start / Resume
  const ms = cdSet_flag ? cdRemainMs : cdBufferToMs();
  if (ms <= 0) return;

  cdTotalMs  = cdSet_flag ? cdTotalMs  : ms;
  cdRemainMs = ms;
  cdSet_flag = true;
  cdStartTime = Date.now();
  cdRunning   = true;

  cdInterval = setInterval(() => {
    const elapsed = Date.now() - cdStartTime;
    const remain  = cdRemainMs - elapsed;
    if (remain <= 0) {
      clearInterval(cdInterval);
      cdInterval = null;
      cdRunning  = false;
      cdRemainMs = 0;
      cdMsToDisplay(0);
      cdSet_flag = false;
      cdBuffer   = [];
    } else {
      cdMsToDisplay(remain);
    }
  }, 10);
}

function cdStop() {
  if (cdInterval) { clearInterval(cdInterval); cdInterval = null; }
  cdRunning  = false;
  cdSet_flag = false;
  cdRemainMs = 0;
  cdBuffer   = [];
  cdDisplay.textContent = '00:00:00';
  cdMsEl.textContent = '000';
}

function cdClear() {
  if (cdInterval) { clearInterval(cdInterval); cdInterval = null; }
  cdRunning  = false;
  cdSet_flag = false;
  cdRemainMs = 0;
  cdBuffer   = [];
  cdDisplay.textContent = '00:00:00';
  cdMsEl.textContent = '000';
}
