// ===== 1. Cover Screen & Ambient Chime Music =====
const coverScreen = document.getElementById("cover-screen");
const mainContent = document.getElementById("main-content");
const openBtn = document.getElementById("open-invitation");
const musicBtn = document.getElementById("music-toggle");
const musicLabel = musicBtn.querySelector(".music-label");

let audioCtx = null;
let musicInterval = null;
let isPlaying = false;

function playChimeNote() {
  if (!audioCtx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99];
  const freq = notes[Math.floor(Math.random() * notes.length)];
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 2.4);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 2.5);
}

function startMusic() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  if (!musicInterval) {
    playChimeNote();
    musicInterval = setInterval(playChimeNote, 2200);
  }
  isPlaying = true;
  musicLabel.textContent = "ON";
}

function stopMusic() {
  clearInterval(musicInterval);
  musicInterval = null;
  isPlaying = false;
  musicLabel.textContent = "OFF";
}

openBtn.addEventListener("click", () => {
  coverScreen.classList.add("fade-out");
  mainContent.classList.remove("hidden");
  startMusic();
  setTimeout(() => {
    coverScreen.classList.add("hidden");
  }, 600);
});

musicBtn.addEventListener("click", () => {
  if (isPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});

// ===== 2. Countdown Timer =====
const weddingDate = new Date("2027-02-14T09:00:00+06:30").getTime();

function updateCountdown() {
  const now = Date.now();
  const diff = weddingDate - now;
  if (diff <= 0) {
    document.getElementById("countdown").innerHTML =
      "<p style='grid-column:1/-1;color:#f3e5ab;'>မင်္ဂလာနေ့ရက်မြတ်သို့ ရောက်ရှိပါပြီ!</p>";
    return;
  }
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent = String(d).padStart(2, "0");
  document.getElementById("hours").textContent = String(h).padStart(2, "0");
  document.getElementById("minutes").textContent = String(m).padStart(2, "0");
  document.getElementById("seconds").textContent = String(s).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ===== 3. Download Calendar (.ics) =====
document.getElementById("download-ics").addEventListener("click", () => {
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ZMH Graphic Design Studio//Wedding Invitation//EN",
    "BEGIN:VEVENT",
    "DTSTART:20270214T023000Z",
    "DTEND:20270214T063000Z",
    "SUMMARY:Aung Ko & Su Myat Wedding Reception",
    "LOCATION:Grand Ballroom, Sedona Hotel Yangon",
    "DESCRIPTION:မင်္ဂလာဧည့်ခံပွဲ ဖိတ်ကြားလွှာ",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "aung-ko-su-myat-wedding.ics";
  a.click();
  URL.revokeObjectURL(url);
});

// ===== 4. Gallery Lightbox =====
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxClose = document.getElementById("lightbox-close");

document.querySelectorAll(".gallery-img").forEach((img) => {
  img.addEventListener("click", () => {
    lightboxImg.src = img.src;
    lightbox.classList.remove("hidden");
  });
});

lightboxClose.addEventListener("click", () => lightbox.classList.add("hidden"));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.classList.add("hidden");
});

// ===== 5. RSVP & Wishes Wall (localStorage) =====
const STORAGE_KEY = "wedding_wishes_v1";
const rsvpForm = document.getElementById("rsvp-form");
const wishesList = document.getElementById("wishes-list");
const feedback = document.getElementById("form-feedback");

const defaultWishes = [
  {
    name: "ကိုထက်နှင့် မဆု",
    attendance: "attending",
    guests: 2,
    wish: "သက်ဆုံးတိုင် ပျော်ရွှင်ချမ်းမြေ့ပြီး ရာသက်ပန် ရိုးမြေကျပါစေလို့ ဆုတောင်းပေးပါတယ်။"
  }
];

function getWishes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : defaultWishes;
  } catch {
    return defaultWishes;
  }
}

function renderWishes() {
  const wishes = getWishes();
  wishesList.innerHTML = "";
  wishes.forEach((item) => {
    const card = document.createElement("div");
    card.className = "wish-card";
    const statusText =
      item.attendance === "attending"
        ? `တက်ရောက်မည် (${item.guests} ဦး)`
        : "မတက်ရောက်နိုင်ပါ";
    card.innerHTML = `
      <div class="wish-card-header">
        <span class="wish-name">${escapeHtml(item.name)}</span>
        <span class="wish-badge">${statusText}</span>
      </div>
      <p>${escapeHtml(item.wish)}</p>
    `;
    wishesList.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

rsvpForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("guest-name").value.trim();
  const attendance = document.getElementById("attendance").value;
  const guests = parseInt(document.getElementById("guest-count").value, 10) || 1;
  const wish = document.getElementById("guest-wish").value.trim();
  if (!name || !wish) return;

  const updated = [{ name, attendance, guests, wish }, ...getWishes()];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  renderWishes();
  rsvpForm.reset();

  feedback.textContent = "ကျေးဇူးတင်ပါတယ်။ သင့်ဆုတောင်းစကားကို လက်ခံရရှိပါပြီ။";
  feedback.classList.remove("hidden");
  setTimeout(() => feedback.classList.add("hidden"), 4000);
});

renderWishes();

// ===== 6. Floating Golden Sparkles Canvas =====
const canvas = document.getElementById("sparkle-canvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function initParticles() {
  particles = Array.from({ length: 42 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.8,
    vy: Math.random() * 0.45 + 0.15,
    alpha: Math.random() * 0.65 + 0.2
  }));
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p) => {
    p.y -= p.vy;
    if (p.y < -5) {
      p.y = canvas.height + 5;
      p.x = Math.random() * canvas.width;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(243, 229, 171, ${p.alpha})`;
    ctx.fill();
  });
  requestAnimationFrame(animateParticles);
}

resizeCanvas();
initParticles();
animateParticles();
window.addEventListener("resize", () => {
  resizeCanvas();
  initParticles();
});
