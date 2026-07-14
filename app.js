/* ================= CRAVLUSTMIC ================= */

/*
 * PAYMENTS — GitHub Pages is a static host, so there is no server here to
 * verify payments. Paste your Stripe Payment Link (a $10/month recurring
 * price) below and the Unlock button will send members there. Leave it
 * empty and the paywall runs in DEMO mode (unlocks instantly).
 * For real enforced access you need a backend (e.g. Stripe + a tiny API).
 */
const STRIPE_PAYMENT_LINK = ""; // e.g. "https://buy.stripe.com/xxxxxxxx"

/* ---------------- storage ---------------- */
const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem("clm_" + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem("clm_" + key, JSON.stringify(value));
  },
};

/* ---------------- seed data ---------------- */
const AVATAR_COLORS = [
  "linear-gradient(135deg,#ff2d78,#ff5e3a)",
  "linear-gradient(135deg,#4ca7e8,#2a5fb8)",
  "linear-gradient(135deg,#e8b64c,#c26a2e)",
  "linear-gradient(135deg,#9b5ef7,#5e2ab8)",
  "linear-gradient(135deg,#3ecf8e,#1d8a5f)",
  "linear-gradient(135deg,#ff5ea8,#c2338a)",
];

const SEED_THREADS = [
  { id: "t1", name: "Sasha", messages: [{ from: "them", text: "Hey you 😏 coming to the Lounge tonight?" }] },
  { id: "t2", name: "Marco", messages: [{ from: "them", text: "That last post was fire 🔥" }] },
  { id: "t3", name: "Jade", messages: [{ from: "them", text: "New drop just hit the Lounge… don't miss it" }] },
  { id: "t4", name: "Dee", messages: [{ from: "them", text: "You have great taste, I'll give you that" }] },
];

const REPLIES = [
  "😏",
  "Ha! Tell me more…",
  "You always know what to say.",
  "Meet me in the Lounge 🥂",
  "Careful, I might hold you to that.",
  "🔥🔥🔥",
];

const POSTS = {
  men: [
    { id: "m1", name: "Marco", handle: "@marco.afterdark", time: "2h", emoji: "🕴️", visual: "linear-gradient(135deg,#1a2c4e,#4ca7e8)", text: "Midnight suit, no occasion. Some nights you dress for the city, not the calendar." },
    { id: "m2", name: "Andre", handle: "@andre.noir", time: "5h", emoji: "🎷", visual: "linear-gradient(135deg,#241220,#9b5ef7)", text: "Playing the late set at Velvet Room tonight. Front row is for the brave." },
    { id: "m3", name: "Khalil", handle: "@khalil.kt", time: "9h", emoji: "🏋️", visual: "linear-gradient(135deg,#0e2e24,#3ecf8e)", text: "Morning lift, evening lounge. Balance is a lifestyle." },
    { id: "m4", name: "Dante", handle: "@dantevino", time: "14h", emoji: "🍷", visual: "linear-gradient(135deg,#3a0f1d,#ff5e3a)", text: "Opened the '09 tonight. Some things are worth the wait — you know who you are." },
    { id: "m5", name: "Luca", handle: "@luca.rides", time: "1d", emoji: "🏍️", visual: "linear-gradient(135deg,#111,#e8b64c)", text: "Coast road at golden hour. There's a seat on the back if you can keep up." },
    { id: "m6", name: "Ezra", handle: "@ezra.inked", time: "2d", emoji: "🎨", visual: "linear-gradient(135deg,#1c0e17,#ff2d78)", text: "New ink finished at 3am. The artist said it was their favorite canvas this year." },
  ],
  women: [
    { id: "w1", name: "Sasha", handle: "@sasha.velvet", time: "1h", emoji: "💃", visual: "linear-gradient(135deg,#3a0f2e,#ff5ea8)", text: "Red dress kind of night. The Lounge better be ready for me." },
    { id: "w2", name: "Jade", handle: "@jade.after11", time: "4h", emoji: "🥂", visual: "linear-gradient(135deg,#241220,#e8b64c)", text: "Champagne says what words can't. Cheers to the ones who stayed till close." },
    { id: "w3", name: "Noor", handle: "@noorlights", time: "8h", emoji: "📸", visual: "linear-gradient(135deg,#101c3a,#4ca7e8)", text: "Shot a rooftop set under neon rain tonight. The city was showing off — so was I." },
    { id: "w4", name: "Bianca", handle: "@bianca.b", time: "12h", emoji: "🎤", visual: "linear-gradient(135deg,#2e0f3a,#9b5ef7)", text: "Voice warm, lights low. Singing the midnight slot — requests taken, hearts not returned." },
    { id: "w5", name: "Amara", handle: "@amarasilk", time: "1d", emoji: "🌹", visual: "linear-gradient(135deg,#3a0f1d,#ff2d78)", text: "Silk and roses delivered to the studio. No card attached. I have my theories…" },
    { id: "w6", name: "Rina", handle: "@rina.moves", time: "2d", emoji: "🩰", visual: "linear-gradient(135deg,#0e2e24,#3ecf8e)", text: "Rehearsal ran till 2am. The new routine? Dangerous. You'll see it in the Lounge first." },
  ],
};

/* ---------------- state ---------------- */
let subscribed = store.get("subscribed", false);
let taste = store.get("taste", null); // "men" | "women" | null
let threads = store.get("dms", SEED_THREADS);
let likes = store.get("likes", {});
let activeThread = null;

/* ---------------- elements ---------------- */
const $ = (id) => document.getElementById(id);
const viewDms = $("view-dms");
const viewLounge = $("view-lounge");
const navDms = $("nav-dms");
const navLounge = $("nav-lounge");
const loungeBadge = $("lounge-badge");
const gate = $("lounge-gate");
const tastePicker = $("lounge-taste");
const feed = $("lounge-feed");

/* ---------------- navigation ---------------- */
function showView(which) {
  viewDms.classList.toggle("hidden", which !== "dms");
  viewLounge.classList.toggle("hidden", which !== "lounge");
  navDms.classList.toggle("active", which === "dms");
  navLounge.classList.toggle("active", which === "lounge");
  if (which === "lounge") renderLounge();
}
navDms.addEventListener("click", () => showView("dms"));
navLounge.addEventListener("click", () => showView("lounge"));

/* ================= DMs ================= */
function avatarFor(name, i) {
  return `<div class="avatar" style="background:${AVATAR_COLORS[i % AVATAR_COLORS.length]}">${name[0].toUpperCase()}</div>`;
}

function renderThreads() {
  const list = $("thread-list");
  list.innerHTML = '<div class="pane-title">Messages</div>';
  threads.forEach((t, i) => {
    const last = t.messages[t.messages.length - 1];
    const btn = document.createElement("button");
    btn.className = "thread" + (activeThread === t.id ? " active" : "");
    btn.innerHTML = `
      ${avatarFor(t.name, i)}
      <div class="thread-meta">
        <div class="thread-name">${t.name}</div>
        <div class="thread-last">${last ? (last.from === "me" ? "You: " : "") + last.text : "Say hi"}</div>
      </div>`;
    btn.addEventListener("click", () => openThread(t.id));
    list.appendChild(btn);
  });
}

function openThread(id) {
  activeThread = id;
  const t = threads.find((x) => x.id === id);
  $("chat-peer").textContent = t.name;
  $("chat-input").disabled = false;
  $("chat-send").disabled = false;
  document.querySelector(".dms-layout").classList.add("chat-open");
  renderMessages();
  renderThreads();
}

function renderMessages() {
  const box = $("chat-messages");
  const t = threads.find((x) => x.id === activeThread);
  if (!t) return;
  box.innerHTML = "";
  t.messages.forEach((m) => {
    const div = document.createElement("div");
    div.className = "msg " + (m.from === "me" ? "me" : "them");
    div.textContent = m.text;
    box.appendChild(div);
  });
  box.scrollTop = box.scrollHeight;
}

$("chat-compose").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("chat-input");
  const text = input.value.trim();
  const t = threads.find((x) => x.id === activeThread);
  if (!text || !t) return;
  t.messages.push({ from: "me", text });
  input.value = "";
  store.set("dms", threads);
  renderMessages();
  renderThreads();
  // demo auto-reply so the conversation feels alive
  setTimeout(() => {
    t.messages.push({ from: "them", text: REPLIES[Math.floor(Math.random() * REPLIES.length)] });
    store.set("dms", threads);
    if (activeThread === t.id) renderMessages();
    renderThreads();
  }, 1200);
});

$("chat-back").addEventListener("click", () => {
  document.querySelector(".dms-layout").classList.remove("chat-open");
  activeThread = null;
  renderThreads();
});

/* ================= LOUNGE ================= */
function renderLounge() {
  loungeBadge.textContent = subscribed ? "member" : "$10/mo";
  loungeBadge.classList.toggle("member", subscribed);
  gate.classList.toggle("hidden", subscribed);
  tastePicker.classList.toggle("hidden", !(subscribed && !taste));
  feed.classList.toggle("hidden", !(subscribed && taste));
  if (subscribed && taste) renderFeed();
}

$("btn-subscribe").addEventListener("click", () => {
  if (STRIPE_PAYMENT_LINK) {
    window.open(STRIPE_PAYMENT_LINK, "_blank");
    if (confirm("Complete your $10/month payment in the new tab, then press OK to activate your Lounge access.")) {
      subscribed = true;
      store.set("subscribed", true);
      renderLounge();
    }
  } else {
    // Demo mode — no payment link configured yet
    if (confirm("DEMO MODE: no payment link is configured yet, so this unlocks the Lounge for free. Continue?")) {
      subscribed = true;
      store.set("subscribed", true);
      renderLounge();
    }
  }
});

document.querySelectorAll(".taste-card").forEach((card) => {
  card.addEventListener("click", () => {
    taste = card.dataset.taste;
    store.set("taste", taste);
    renderLounge();
  });
});

$("btn-change-taste").addEventListener("click", () => {
  taste = null;
  store.set("taste", null);
  renderLounge();
});

function renderFeed() {
  const pill = $("feed-taste-pill");
  pill.textContent = taste;
  pill.className = "feed-taste-pill " + taste;

  const box = $("feed-posts");
  box.innerHTML = "";
  POSTS[taste].forEach((p, i) => {
    const liked = !!likes[p.id];
    const el = document.createElement("article");
    el.className = "post";
    el.innerHTML = `
      <div class="post-head">
        ${avatarFor(p.name, i)}
        <div class="post-who">
          <div class="post-name">${p.name}</div>
          <div class="post-handle">${p.handle}</div>
        </div>
        <div class="post-time">${p.time}</div>
      </div>
      <div class="post-visual" style="background:${p.visual}">${p.emoji}</div>
      <div class="post-body">${p.text}</div>
      <div class="post-actions">
        <button class="like-btn ${liked ? "liked" : ""}" data-post="${p.id}">
          ${liked ? "♥" : "♡"} <span>${(p.id.charCodeAt(1) * 7 % 90) + 12 + (liked ? 1 : 0)}</span>
        </button>
      </div>`;
    el.querySelector(".like-btn").addEventListener("click", (e) => {
      likes[p.id] = !likes[p.id];
      store.set("likes", likes);
      renderFeed();
    });
    box.appendChild(el);
  });
}

/* ---------------- reset ---------------- */
$("btn-reset").addEventListener("click", () => {
  if (!confirm("Reset the demo? This clears your subscription, taste, likes, and DMs on this device.")) return;
  ["subscribed", "taste", "dms", "likes"].forEach((k) => localStorage.removeItem("clm_" + k));
  location.reload();
});

/* ---------------- init ---------------- */
renderThreads();
renderLounge();
