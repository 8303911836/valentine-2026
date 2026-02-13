// === EmailJS configuration (fill these after creating an EmailJS account) ===
// Go to https://www.emailjs.com/, create a free account,
// then create a service + template and get:
// - public key
// - service ID
// - template ID
// Put them below and the site will be able to send emails automatically.
const EMAILJS_PUBLIC_KEY = "r-b6qCtCiW3ZSj7_W";
const EMAILJS_SERVICE_ID = "service_09m12dd";
const EMAILJS_TEMPLATE_ID = "template_44y39eh";

if (window.emailjs && EMAILJS_PUBLIC_KEY) {
  window.emailjs.init(EMAILJS_PUBLIC_KEY);
}

// Read query parameters from URL, e.g. ?name=Aisha&msg=You%20are%20amazing&from=Tarun
function getQueryParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    name: params.get("name") || "",
    message: params.get("msg") || "",
    from: params.get("from") || "",
    to: params.get("to") || "",
    mode: params.get("mode") || "",
    gender: params.get("gender") || "",
    id: params.get("id") || "",
    email: params.get("email") || "",
  };
}

function applyPersonalization() {
  const { name, message, from } = getQueryParams();

  const nameEl = document.getElementById("valentine-name");
  const messageEl = document.getElementById("valentine-message");
  const fromWrapper = document.getElementById("from-name-wrapper");
  const fromNameEl = document.getElementById("from-name");

  if (name && nameEl) {
    nameEl.textContent = name;
  }

  if (message && messageEl) {
    messageEl.textContent = message;
  }

  if (from && fromNameEl && fromWrapper) {
    fromNameEl.textContent = from;
  }
}

function setupRevealButton() {
  const button = document.getElementById("reveal-btn");
  const note = document.getElementById("hidden-note");

  if (!button || !note) return;

  button.addEventListener("click", () => {
    note.classList.toggle("visible");
    if (note.classList.contains("visible")) {
      button.textContent = "Hide message";
    } else {
      button.textContent = "Tap for a surprise";
    }
  });
}

function buildShareLink({ id, from, to, msg, gender, email }) {
  const url = new URL(window.location.href);
  // Keep only the base path (remove existing params)
  url.search = "";

  url.searchParams.set("mode", "answer");
  if (id) url.searchParams.set("id", id);
  if (from) url.searchParams.set("from", from);
  if (to) url.searchParams.set("to", to);
  if (msg) url.searchParams.set("msg", msg);
  if (gender) url.searchParams.set("gender", gender);
  if (email) url.searchParams.set("email", email);

  return url.toString();
}

function setupShareForm() {
  const creatorNameInput = document.getElementById("creator-name-input");
  const crushNameInput = document.getElementById("crush-name-input");
  const msgInput = document.getElementById("custom-message-input");
  const creatorEmailInput = document.getElementById("creator-email-input");
  const generateBtn = document.getElementById("generate-link-btn");
  const copyBtn = document.getElementById("copy-link-btn");
  const output = document.getElementById("share-link-output");
  const copyStatus = document.getElementById("copy-status");
  const nameEl = document.getElementById("valentine-name");
  const messageEl = document.getElementById("valentine-message");
  const genderToggle = document.getElementById("gender-toggle");

  if (
    !creatorNameInput ||
    !crushNameInput ||
    !msgInput ||
    !generateBtn ||
    !copyBtn ||
    !output ||
    !copyStatus
  ) {
    return;
  }

  let currentGender = "boy";

  if (genderToggle) {
    genderToggle.addEventListener("click", (event) => {
      const target = event.target.closest("[data-gender]");
      if (!target) return;

      const gender = target.getAttribute("data-gender");
      if (!gender) return;

      currentGender = gender;

      const buttons = genderToggle.querySelectorAll(".toggle-btn");
      buttons.forEach((btn) => btn.classList.remove("toggle-btn--active"));
      target.classList.add("toggle-btn--active");

      document.body.classList.remove("boy-theme", "girl-theme");
      document.body.classList.add(
        gender === "boy" ? "boy-theme" : "girl-theme"
      );
    });
  }

  generateBtn.addEventListener("click", () => {
    const from = creatorNameInput.value.trim();
    const to = crushNameInput.value.trim();
    const msg = msgInput.value.trim();
    const email = creatorEmailInput ? creatorEmailInput.value.trim() : "";

    if (!from || !to) {
      copyStatus.textContent = "Please fill both names first.";
      return;
    }

    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

    const link = buildShareLink({
      id,
      from,
      to,
      msg,
      gender: currentGender,
      email,
    });
    output.value = link;
    copyStatus.textContent = "Link generated. Now tap Copy link.";

    // Also update what you see on the page right away
    if (to && nameEl) {
      nameEl.textContent = to;
    }
    if (msg && messageEl) {
      messageEl.textContent = msg;
    }

    saveProposalLocally({ id, from, to, gender: currentGender });
  });

  copyBtn.addEventListener("click", async () => {
    if (!output.value) {
      copyStatus.textContent = "Generate a link first.";
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      copyStatus.textContent = "Copied! Paste it in WhatsApp, Instagram, etc.";
    } catch (err) {
      copyStatus.textContent =
        "Could not copy automatically. Long-press/select and copy.";
    }
  });
}

function saveProposalLocally({ id, from, to, gender }) {
  try {
    const key = "valentine_proposals";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    existing.push({ id, from, to, gender, createdAt: Date.now() });
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (_) {
    // ignore storage errors
  }
}

function saveResponseLocally({ id, from, to, song }) {
  try {
    const key = "valentine_responses";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    existing.push({ id, from, to, song, answer: "yes", at: Date.now() });
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (_) {
    // ignore storage errors
  }
}

// Send a real email using EmailJS if configured.
// This is optional and only works once you fill EMAILJS_* constants above.
function sendYesEmailViaEmailJS({ toEmail, fromName, toName, song }) {
  if (
    !window.emailjs ||
    !EMAILJS_PUBLIC_KEY ||
    !EMAILJS_SERVICE_ID ||
    !EMAILJS_TEMPLATE_ID ||
    !toEmail
  ) {
    return; // EmailJS not configured, skip
  }

  const templateParams = {
    to_email: toEmail,
    from_name: fromName || "",
    to_name: toName || "",
    song: song || "",
  };

  window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
}

function formatTime(ts) {
  try {
    const date = new Date(ts);
    return date.toLocaleString();
  } catch {
    return "";
  }
}

function renderResults() {
  const list = document.getElementById("results-list");
  if (!list) return;

  let items = [];
  try {
    const key = "valentine_responses";
    items = JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    items = [];
  }

  list.innerHTML = "";
  if (!items.length) {
    const li = document.createElement("li");
    li.textContent = "No answers yet. Create a link and share it 💌";
    li.className = "results-item-empty";
    list.appendChild(li);
    return;
  }

  items
    .slice()
    .reverse()
    .forEach((item) => {
      const li = document.createElement("li");
      li.className = "results-item";

      const main = document.createElement("span");
      main.className = "results-item-main";
      let text = `${item.to} said YES to ${item.from} 💖`;
      if (item.song) {
        text += ` • Song: ${item.song}`;
      }
      main.textContent = text;

      const time = document.createElement("span");
      time.className = "results-item-time";
      time.textContent = formatTime(item.at);

      li.appendChild(main);
      li.appendChild(time);
      list.appendChild(li);
    });
}

const QUESTION_SETS = {
  boy: [
    {
      emoji: "🎧",
      text: "Can we have a playlist that’s just 'our songs'?",
    },
    {
      emoji: "🍕",
      text: "Movie + pizza + talking about everything and nothing — deal?",
    },
    {
      emoji: "🚶",
      text: "One long walk with you or 100 short texts — which do you pick?",
    },
    {
      emoji: "🎮",
      text: "Can we have a game night where I definitely let you win at least once?",
    },
    {
      emoji: "🌅",
      text: "Sunset on the terrace with you and chai/coffee — yes or yes?",
    },
    {
      emoji: "💘",
      text: "If I promise to always try to make you smile, will you stay mine?",
    },
  ],
  girl: [
    {
      emoji: "🌙",
      text: "Late night talks with you or surprise daytime dates?",
    },
    {
      emoji: "📸",
      text: "Can we click lots of silly selfies together this year?",
    },
    {
      emoji: "💌",
      text: "If I send you more cheesy messages like this, will you read them all?",
    },
    {
      emoji: "🧋",
      text: "Can we share one drink with two straws like in the movies?",
    },
    {
      emoji: "🌧",
      text: "Rainy day, comfy clothes, and a long call with you — sounds nice, right?",
    },
    {
      emoji: "💫",
      text: "If I tell you you’re my favorite person, will you promise not to run away?",
    },
  ],
};

function setupQuestionFlow(gender, buttonsWrapper) {
  const flow = document.getElementById("question-flow");
  const progress = document.getElementById("question-progress");
  const emojiEl = document.getElementById("question-emoji");
  const textEl = document.getElementById("question-text");
  const nextBtn = document.getElementById("question-next-btn");

  if (!flow || !progress || !emojiEl || !textEl || !nextBtn) return;

  const set = QUESTION_SETS[gender] || QUESTION_SETS.girl;
  const total = 5;
  let index = 0;

  function render() {
    const q = set[index];
    if (!q) return;
    progress.textContent = `Question ${index + 1} of ${total}`;
    emojiEl.textContent = q.emoji;
    textEl.textContent = q.text;
  }

  render();

  if (buttonsWrapper) {
    buttonsWrapper.classList.add("hidden");
  }

  nextBtn.addEventListener("click", () => {
    if (index < total - 1) {
      index += 1;
      render();
    } else {
      // Finished all questions, now show final YES/NO section
      flow.classList.add("hidden");
      if (buttonsWrapper) {
        buttonsWrapper.classList.remove("hidden");
      }
    }
  });
}

function setupAnswerView() {
  const { mode, from, to, msg, gender, id, email } = getQueryParams();
  const creatorSection = document.getElementById("creator-section");
  const answerSection = document.getElementById("answer-section");
  const resultsSection = document.getElementById("results-section");

  if (mode !== "answer" || !answerSection) {
    // Creator/dashboard mode
    if (creatorSection) creatorSection.classList.remove("hidden");
    if (resultsSection) resultsSection.classList.remove("hidden");
    document.body.classList.add("girl-theme");
    renderResults();
    return;
  }

  // Answer mode (crush view)
  if (creatorSection) creatorSection.classList.add("hidden");
  if (resultsSection) resultsSection.classList.add("hidden");
  answerSection.classList.remove("hidden");

  const titleEl = document.getElementById("answer-title");
  const subEl = document.getElementById("answer-sub");
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const buttonsWrapper = document.getElementById("answer-buttons");
  const resultBox = document.getElementById("answer-result");
  const resultMain = document.getElementById("answer-result-main");
  const resultSub = document.getElementById("answer-result-sub");
  const emailBtn = document.getElementById("email-btn");
  const songInput = document.getElementById("song-input");

  if (gender === "boy") {
    document.body.classList.add("boy-theme");
  } else if (gender === "girl") {
    document.body.classList.add("girl-theme");
  }

  if (titleEl && to) {
    titleEl.textContent = `${to}, will you be my Valentine?`;
  }
  if (subEl && from) {
    subEl.textContent = `${from} gathered all their courage to send you this. Please be kind 🥺`;
  }
  if (msg && document.getElementById("valentine-message")) {
    document.getElementById("valentine-message").textContent = msg;
  }
  if (to && document.getElementById("valentine-name")) {
    document.getElementById("valentine-name").textContent = to;
  }

  if (yesBtn && resultBox && resultMain && resultSub && buttonsWrapper) {
    yesBtn.addEventListener("click", () => {
      buttonsWrapper.classList.add("hidden");
      resultBox.classList.remove("hidden");

      if (resultMain) {
        resultMain.textContent = "Yay! You said YES 💖";
      }
      if (resultSub) {
        resultSub.textContent =
          "Now send them a message and make some cute plans together!";
      }

      if (from && to && id) {
        const song = songInput ? songInput.value.trim() : "";
        saveResponseLocally({ id, from, to, song });
        // Try to send automatic email via EmailJS (if configured)
        if (email) {
          sendYesEmailViaEmailJS({
            toEmail: email,
            fromName: from,
            toName: to,
            song,
          });
        }
      }

      if (emailBtn && email) {
        emailBtn.classList.remove("hidden");
        const subject = encodeURIComponent("I said YES 💕");

        const rawSong = songInput ? songInput.value.trim() : "";
        const songBlock = rawSong
          ? `Song for our playlist:\n${rawSong}`
          : "";

        const bodyLines = [
          `Hi ${from || ""},`,
          "",
          "I opened your Valentine link and I said YES 💖",
          "",
          songBlock,
          "",
          "Now it's your turn to plan something cute 😉",
        ].filter(Boolean);

        const body = encodeURIComponent(bodyLines.join("\n"));

        emailBtn.onclick = () => {
          window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
        };
      }
    });
  }

  setupQuestionFlow(gender === "boy" ? "boy" : "girl", buttonsWrapper);

  // Make the "No" button hard to click (moves away)
  if (noBtn) {
    noBtn.addEventListener("mouseenter", () => {
      const parent = noBtn.parentElement;
      if (!parent) return;
      const bounds = parent.getBoundingClientRect();

      const maxX = bounds.width - noBtn.offsetWidth;
      const maxY = bounds.height - noBtn.offsetHeight;

      const x = Math.random() * maxX - maxX / 2;
      const y = Math.random() * maxY - maxY / 2;

      noBtn.style.transform = `translate(${x}px, ${y}px)`;
    });

    noBtn.addEventListener("click", (e) => {
      e.preventDefault();
    });
  }
}
document.addEventListener("DOMContentLoaded", () => {
  applyPersonalization();
  setupRevealButton();
  setupShareForm();
  setupAnswerView();
});


