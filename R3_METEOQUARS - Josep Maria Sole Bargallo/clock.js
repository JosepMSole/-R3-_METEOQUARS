
// DISSENY DE L'APARTAT VISUAL
const PALETTE = {
  bg:    '#0b0f10',
  barOn: '#00ff66',
  barOff:'#191919',
  outline:'#00ff66',
  text:  '#ffffff',
  guide: 'rgba(160,160,160,0.7)'
};

let ROW = { left: 0, top: 0, width: 0, height: 0, gap: 2, corner: 2 };

const NUM_BARS = 60;

let fontSig = null;

let currentHourIdx = 0; // 0=12,1,...,11
let currentMinute  = 0; // 0..59
let currentSecond  = 0; // 0..59

function preload() {
  fontSig = null; 
}

function setup() {
  const cnv = createCanvas(260, 150);
  cnv.parent("clock-container");

  const placeholder = document.querySelector("#clock-container .mtb-clock-placeholder");
  if (placeholder) {
    placeholder.remove();
  }

  frameRate(60);
  noStroke();

  recomputeLayout();
}

function draw() {
  background(PALETTE.bg);

  const now = new Date();
  const hours   = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const millis  = now.getMilliseconds();

  currentHourIdx = hours % 12;
  currentMinute  = minutes;
  currentSecond  = seconds;

  drawQuarterLines();

  if (minutes === 59 && seconds >= 55) {
    const t = ((seconds - 55) + millis / 1000) / 5.0;
    drawDrainingRow(t);
  } else {
    drawMinuteRow(currentMinute, currentSecond);
  }

  drawHourDots(currentHourIdx);
}

// RESPONSIVE

function recomputeLayout() {
  const w = width;
  const h = height;

  const margin = round(w * 0.05);
  const rowH   = round(h * 0.28);
  const rowTop = round(h * 0.52);

  ROW.left   = margin;
  ROW.width  = w - margin * 2;
  ROW.height = rowH;
  ROW.top    = rowTop;

  ROW.gap    = constrain(round(ROW.width / NUM_BARS * 0.05), 1, 4);
  ROW.corner = round(min(4, ROW.height * 0.25));
}

function windowResized() {
}

// APARTAT VISUAL

function drawMinuteRow(minuteVal, secondVal) {
  const totalGaps = (NUM_BARS - 1) * ROW.gap;
  const barW = (ROW.width - totalGaps) / NUM_BARS;

  for (let i = 0; i < NUM_BARS; i++) {
    const x = ROW.left + i * (barW + ROW.gap);
    const y = ROW.top;

    if (i < minuteVal) {
      noStroke();
      fill(PALETTE.barOn);
      rect(x, y, barW, ROW.height, ROW.corner);

    } else if (i === minuteVal) {
      const blinkOn = (secondVal % 2 === 0);
      if (blinkOn) {
        noStroke();
        fill(PALETTE.barOn);
        rect(x, y, barW, ROW.height, ROW.corner);
      } else {
        noFill();
        stroke(PALETTE.outline);
        strokeWeight(1.5);
        rect(x, y, barW, ROW.height, ROW.corner);
      }

    } else {
      noStroke();
      fill(PALETTE.barOff);
      rect(x, y, barW, ROW.height, ROW.corner);
    }
  }
}

function drawDrainingRow(t) {
  const tt = constrain(t, 0, 1);
  const removed = floor(tt * NUM_BARS);
  const keepUpTo = NUM_BARS - removed - 1;

  const totalGaps = (NUM_BARS - 1) * ROW.gap;
  const barW = (ROW.width - totalGaps) / NUM_BARS;

  for (let i = 0; i < NUM_BARS; i++) {
    const x = ROW.left + i * (barW + ROW.gap);
    const y = ROW.top;

    if (i <= keepUpTo) {
      noStroke();
      fill(PALETTE.barOn);
      rect(x, y, barW, ROW.height, ROW.corner);
    } else {
      noStroke();
      fill(PALETTE.barOff);
      rect(x, y, barW, ROW.height, ROW.corner);
    }
  }
}

function drawQuarterLines() {
  const totalGaps = (NUM_BARS - 1) * ROW.gap;
  const barW = (ROW.width - totalGaps) / NUM_BARS;
  const marks = [15, 30, 45].map(n => ROW.left + n * (barW + ROW.gap));

  stroke(PALETTE.guide);
  strokeWeight(1);
  for (const x of marks) {
    line(x, 0, x, height);
  }
  noStroke();
}

function drawHourDots(hourIdx) {
  const count = 12;
  const labels = [12,1,2,3,4,5,6,7,8,9,10,11];
  const y = ROW.top - ROW.height * 0.7;
  const left = ROW.left;
  const right = ROW.left + ROW.width;
  const step = (right - left) / (count - 1);
  const rActive = 5;
  const rInactive = 3;

  textAlign(CENTER, BOTTOM);
  textSize(8);

  for (let i = 0; i < count; i++) {
    const x = left + i * step;
    const isActive = (i === hourIdx);

    if (isActive) {
      fill(255);
    } else {
      fill(200);
    }
    const ty = y - (isActive ? rActive : rInactive) - 3;
    text(labels[i], x, ty);

    if (isActive) {
      fill(255);
      noStroke();
      circle(x, y, rActive * 2);
    } else {
      noFill();
      stroke(255, 180);
      strokeWeight(1);
      circle(x, y, rInactive * 2);
    }
  }
}
