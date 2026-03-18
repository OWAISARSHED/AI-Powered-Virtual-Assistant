/* =============================================
   ARIA – AI Virtual Assistant | app.js
   Full NLP + Voice + Reminder + Schedule logic
   ============================================= */

'use strict';

// ─── State ────────────────────────────────────────────
const state = {
  reminders:  JSON.parse(localStorage.getItem('aria_reminders')  || '[]'),
  schedule:   JSON.parse(localStorage.getItem('aria_schedule')   || '[]'),
  messages:   [],
  isListening: false,
  isSpeaking:  false,
  recognition: null,
  synth: window.speechSynthesis || null,
  userName: 'Hina',
  learnedFacts: JSON.parse(localStorage.getItem('aria_learned') || '{}'),
};

// ─── DOM Refs ─────────────────────────────────────────
const $ = id => document.getElementById(id);
const DOM = {
  msgArea:       $('messages-area'),
  chatInput:     $('chat-input'),
  sendBtn:       $('send-btn'),
  voiceBtn:      $('voice-btn'),
  typingIndi:    $('typing-indicator'),
  suggestions:   $('suggestions'),
  orbEl:         $('aria-orb'),
  orbSublabel:   $('orb-sublabel'),
  clearBtn:      $('clear-chat-btn'),
  datetimeEl:    $('datetime-display'),
  reminderBadge: $('reminder-badge'),
  remindersList: $('reminders-list'),
  scheduleList:  $('schedule-list'),
  toast:         $('toast'),
  toastText:     $('toast-text'),
  toastClose:    $('toast-close'),
  sidebarToggle: $('sidebar-toggle'),
  sidebar:       document.querySelector('.sidebar'),
  pageTitle:     $('page-title'),
  micIcon:       document.querySelector('.icon-mic'),
  stopIcon:      document.querySelector('.icon-stop'),
  panels: {
    chat:      $('panel-chat'),
    reminders: $('panel-reminders'),
    schedule:  $('panel-schedule'),
    skills:    $('panel-skills'),
  }
};

// ─── NLP Brain ────────────────────────────────────────
const KB = {
  greetings: ['hello','hi','hey','good morning','good afternoon','good evening','howdy','sup','what\'s up','hola'],
  farewells:  ['bye','goodbye','see you','later','take care','farewell','cya','good night'],
  thanks:     ['thank you','thanks','thx','ty','appreciate','grateful'],
  identity:   ['who are you','what are you','your name','what\'s your name','tell me about yourself','introduce yourself'],
  time:       ['time','what time','current time','tell me the time'],
  date:       ['date','what date','today\'s date','current date','what day'],
  weather:    ['weather','temperature','forecast','rain','sunny','cloudy'],
  joke:       ['joke','funny','make me laugh','tell me a joke','humor'],
  fact:       ['fact','did you know','interesting','random fact','fun fact','trivia'],
  compliment: ['you are great','you are amazing','good job','well done','i love you','awesome','brilliant'],
  math:       ['calculate','compute','what is','equals','plus','minus','times','divided','sqrt','power','='],
  remindMe:   ['remind','reminder','set a reminder','alert me','notify me'],
  schedule:   ['schedule','event','add event','calendar','meeting','appointment'],
  help:       ['help','what can you do','capabilities','commands','features','how do i','guide'],
  motivate:   ['motivate','inspire','quote','i feel','sad','depressed','lonely','stressed','anxious','encourage'],
  tech:       ['ai','artificial intelligence','machine learning','python','code','programming','software','hardware'],
  news:       ['news','latest','current events','headlines','update'],
  name:       ['my name is','i am','call me','remember my name'],
  music:      ['music','song','playlist','play','tune','beat'],
  learn:      ['remember that','don\'t forget','note that','keep in mind'],
};

const responses = {
  greetings: () => {
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const msgs = [
      `${greet}, ${state.userName}! 👋 I'm ARIA, your intelligent assistant. How can I help you today?`,
      `Hey ${state.userName}! Great to see you. I'm ready and at your service! ✨`,
      `${greet}! I'm ARIA – Adaptive Response & Intelligent Assistant. What shall we tackle today? 🚀`,
    ];
    return msgs[Math.floor(Math.random() * msgs.length)];
  },

  farewells: () => {
    const msgs = [
      `Goodbye, ${state.userName}! It was a pleasure assisting you. See you soon! 👋`,
      `Take care! I'll be right here whenever you need me. 💫`,
      `Farewell! Have a wonderful day, ${state.userName}! 🌟`,
    ];
    return msgs[Math.floor(Math.random() * msgs.length)];
  },

  thanks: () => {
    const msgs = [
      `You're very welcome, ${state.userName}! Always happy to help. 😊`,
      `Anytime! That's what I'm here for. 🤝`,
      `It's my pleasure! Is there anything else I can do for you? ✨`,
    ];
    return msgs[Math.floor(Math.random() * msgs.length)];
  },

  identity: () =>
    `I'm **ARIA** – Adaptive Response & Intelligent Assistant. 🤖\n\nI'm an AI-powered virtual assistant designed to:\n• 💬 Answer your questions using NLP\n• ⏰ Set and manage reminders\n• 📅 Organize your schedule\n• 🎤 Understand voice commands\n• 🧠 Learn from our conversations\n\nI'm continually learning to serve you better!`,

  time: () => {
    const now = new Date();
    return `🕐 The current time is **${now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}**.`;
  },

  date: () => {
    const now = new Date();
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return `📅 Today is **${now.toLocaleDateString('en-US', opts)}**.`;
  },

  weather: () =>
    `☁️ I don't have live weather data yet, but I can tell you that it's a perfect day to get things done! Try checking weather.com or Google for live forecasts, ${state.userName}.`,

  jokes: () => {
    const jokes = [
      `Why don't scientists trust atoms? **Because they make up everything!** 😄`,
      `I told my computer I needed a break. Now it won't stop sending me **Kit-Kat ads!** 🍫`,
      `Why do programmers prefer dark mode? **Because light attracts bugs!** 🐛`,
      `What do you call a fish without eyes? **A fsh!** 🐟`,
      `Why did the AI break up with the chatbot? **Because it had too many issues!** 💔`,
      `How many programmers does it take to change a light bulb? **None – it's a hardware problem!** 💡`,
      `What's a computer's favorite snack? **Microchips!** 🍟`,
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  },

  facts: () => {
    const facts = [
      `🌟 **Fun Fact:** The first computer bug was an actual bug – a moth found in a relay of the Harvard Mark II computer in 1947!`,
      `🧠 **Did you know?** Your brain generates about 23 watts of power – enough to power a light bulb!`,
      `🌍 **Amazing:** There are more possible chess game positions than atoms in the observable universe!`,
      `🤖 **AI Fact:** The term "Artificial Intelligence" was coined by John McCarthy in 1956 at the Dartmouth Conference.`,
      `⚡ **Cool:** A bolt of lightning contains enough energy to toast 100,000 slices of bread!`,
      `🐦 **Nature:** Hummingbirds are the only birds that can fly backwards!`,
      `🎵 **Music:** Music triggers the same brain regions as food and sex – it literally makes you feel good!`,
      `🌙 **Space:** There are more stars in the universe than grains of sand on all Earth's beaches!`,
    ];
    return facts[Math.floor(Math.random() * facts.length)];
  },

  compliments: () => {
    const msgs = [
      `Aww, you're making me blush (if AIs could blush)! 😊 Thank you, ${state.userName}!`,
      `That means a lot! I'm here to be the best assistant I can be! 💙`,
      `You're pretty amazing yourself, ${state.userName}! 🌟`,
    ];
    return msgs[Math.floor(Math.random() * msgs.length)];
  },

  help: () =>
    `Here's what I can do for you, ${state.userName}:\n\n` +
    `**💬 Conversation**\n• Answer questions on any topic\n• Tell jokes & fun facts\n• Motivational quotes\n\n` +
    `**⏰ Reminders**\n• "Set a reminder for [task] at [time]"\n• Navigate to the Reminders tab\n\n` +
    `**📅 Schedule**\n• "Add an event [name] on [date]"\n• Navigate to the Schedule tab\n\n` +
    `**🔢 Math**\n• "Calculate 25 * 4" or "What is sqrt(144)?"\n\n` +
    `**🎤 Voice**\n• Click the microphone button to speak!\n\nJust type or speak naturally – I understand you! 🤗`,

  motivate: () => {
    const quotes = [
      `💪 **"The only way to do great work is to love what you do."** – Steve Jobs\n\nYou've got this, ${state.userName}! Every step forward counts.`,
      `🌟 **"Believe you can and you're halfway there."** – Theodore Roosevelt\n\nI believe in you! Keep pushing forward!`,
      `🚀 **"Success is not final; failure is not fatal: It is the courage to continue that counts."** – Winston Churchill\n\nYou're stronger than you think, ${state.userName}!`,
      `✨ **"The secret of getting ahead is getting started."** – Mark Twain\n\nTake that first step today – your future self will thank you!`,
      `🔥 **"Don't watch the clock; do what it does. Keep going."** – Sam Levenson\n\nYou're doing amazing! Keep going!`,
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  },

  tech: () =>
    `🤖 Great topic! **AI & Technology** is advancing at an incredible pace!\n\n• **Machine Learning** teaches computers to learn from data\n• **NLP** (Natural Language Processing) helps AI understand human language – that's how I work!\n• **Neural Networks** mimic the human brain's structure\n• **Deep Learning** enables AI to recognize images, speech, and patterns\n\nWant to know more about any specific tech topic?`,

  music: () =>
    `🎵 I love music! While I can't play music directly, I recommend:\n• **Spotify** for personalized playlists\n• **YouTube Music** for any song\n• **Last.fm** for music discovery\n\nWhat genre are you in the mood for?`,
};

// ─── Intent Detection ─────────────────────────────────
function detectIntent(input) {
  const txt = input.toLowerCase().trim();

  // Math detection
  const mathMatch = txt.match(/(?:what(?:'s|\s+is)?|calculate|compute)\s*([\d\s\+\-\*\/\.\(\)\^%]+(?:sqrt|pi|sin|cos|tan)?[\d\s\+\-\*\/\.\(\)]*)/i) ||
                    txt.match(/^([\d\s\+\-\*\/\.\(\)\^%]+)$/);
  if (mathMatch || (txt.includes('sqrt') || txt.includes('square root') || txt.match(/\d+\s*[\+\-\*\/]\s*\d+/))) {
    return 'math';
  }

  // Reminder
  if (KB.remindMe.some(k => txt.includes(k))) return 'reminder_request';

  // Schedule
  if (KB.schedule.some(k => txt.includes(k)) && !txt.includes('what')) return 'schedule_request';

  // What's on my schedule
  if (txt.includes('schedule') || txt.includes('my events') || txt.includes('my calendar')) return 'view_schedule';

  // Learn facts
  if (KB.learn.some(k => txt.includes(k))) return 'learn';

  // Name learning
  if (KB.name.some(k => txt.includes(k))) return 'name';

  // Check intents in order
  const intentMap = [
    ['greetings', KB.greetings],
    ['farewells', KB.farewells],
    ['thanks',    KB.thanks],
    ['identity',  KB.identity],
    ['time',      KB.time],
    ['date',      KB.date],
    ['weather',   KB.weather],
    ['jokes',     KB.joke],
    ['facts',     KB.fact],
    ['compliments',KB.compliment],
    ['help',      KB.help],
    ['motivate',  KB.motivate],
    ['tech',      KB.tech],
    ['music',     KB.music],
  ];

  for (const [intent, keywords] of intentMap) {
    if (keywords.some(k => txt.includes(k))) return intent;
  }

  return 'general';
}

// ─── Safe Math Evaluator ──────────────────────────────
function safeEval(expr) {
  try {
    let e = expr
      .replace(/square root of\s*/gi, 'Math.sqrt(')
      .replace(/sqrt\(([^)]+)\)/gi, 'Math.sqrt($1)')
      .replace(/sqrt\s*(\d+)/gi, 'Math.sqrt($1)')
      .replace(/\^/g, '**')
      .replace(/pi/gi, 'Math.PI')
      .replace(/\bsin\(/gi, 'Math.sin(')
      .replace(/\bcos\(/gi, 'Math.cos(')
      .replace(/\btan\(/gi, 'Math.tan(');

    // close unclosed sqrt parens
    const opens = (e.match(/\(/g) || []).length;
    const closes = (e.match(/\)/g) || []).length;
    if (opens > closes) e += ')'.repeat(opens - closes);

    // Only allow safe chars
    if (!/^[\d\s\+\-\*\/\.\(\)Math\.sqrtsincosPItanpow%]*$/.test(e.replace(/Math\.\w+/g, ''))) {
      return null;
    }
    const result = Function('"use strict"; return (' + e + ')')();
    return isFinite(result) ? result : null;
  } catch { return null; }
}

// ─── Process Input ────────────────────────────────────
function processInput(text) {
  const intent = detectIntent(text);
  const txt = text.toLowerCase().trim();

  switch (intent) {

    case 'math': {
      // Extract expression
      let expr = text
        .replace(/what(?:'s|\s+is)?/i, '')
        .replace(/calculate|compute|equals?/gi, '')
        .replace(/\?/g, '')
        .trim();
      const result = safeEval(expr);
      if (result !== null) {
        const rounded = Number.isInteger(result) ? result : +result.toFixed(6);
        return `🔢 **${text.trim()}**\n\n= **${rounded}**\n\n*Calculated instantly!*`;
      }
      return `🔢 I couldn't compute that expression. Try something like "calculate 12 * 8" or "what is sqrt(144)?"`;
    }

    case 'greetings':     return responses.greetings();
    case 'farewells':     return responses.farewells();
    case 'thanks':        return responses.thanks();
    case 'identity':      return responses.identity();
    case 'time':          return responses.time();
    case 'date':          return responses.date();
    case 'weather':       return responses.weather();
    case 'jokes':         return responses.jokes();
    case 'facts':         return responses.facts();
    case 'compliments':   return responses.compliments();
    case 'help':          return responses.help();
    case 'motivate':      return responses.motivate();
    case 'tech':          return responses.tech();
    case 'music':         return responses.music();

    case 'name': {
      const nameMatch = text.match(/(?:my name is|i am|call me|i'm)\s+([A-Z][a-z]+)/i);
      if (nameMatch) {
        state.userName = nameMatch[1];
        localStorage.setItem('aria_username', state.userName);
        return `Nice to meet you, **${state.userName}**! 👋 I'll remember your name from now on. How can I assist you today?`;
      }
      return responses.identity();
    }

    case 'learn': {
      const fact = text.replace(/remember that|don't forget|note that|keep in mind/gi, '').trim();
      if (fact.length > 3) {
        state.learnedFacts[Date.now()] = fact;
        localStorage.setItem('aria_learned', JSON.stringify(state.learnedFacts));
        return `✅ Got it! I've noted that: "*${fact}*". I'll keep that in mind, ${state.userName}! 🧠`;
      }
      return `What would you like me to remember? Try: "Remember that I prefer dark mode."`;
    }

    case 'reminder_request': {
      // Try to parse from text: "remind me to [task] at [time] on [date]"
      const taskMatch = text.match(/remind(?:er)?\s*(?:me)?\s*(?:to|about)?\s*(.+?)(?:\s+at\s+|\s+on\s+|$)/i);
      const timeMatch = text.match(/at\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
      const task = taskMatch ? taskMatch[1].trim() : null;

      if (task) {
        // Auto-add if time found
        if (timeMatch) {
          const autoTime = parseTimeString(timeMatch[1]);
          addReminderFromChat(task, autoTime);
          return `⏰ Reminder set! I'll alert you about "**${task}**" at **${timeMatch[1]}** today. ✅\n\nCheck the Reminders tab to manage it.`;
        }
        return `⏰ I'd love to set a reminder for "**${task}**"!\nPlease head to the **Reminders tab** to set the exact time, or say: "Remind me to ${task} at 3:00 PM"`;
      }
      return `⏰ Sure! Head to the **Reminders** tab to set a reminder, or tell me: "Remind me to [task] at [time]"`;
    }

    case 'schedule_request': {
      return `📅 I'll help you schedule that! Head to the **Schedule** tab to add events, or tell me something like: "Add an event called Team Meeting on Friday at 2 PM"`;
    }

    case 'view_schedule': {
      const today = new Date().toDateString();
      const todayEvents = state.schedule.filter(e => {
        return new Date(e.date).toDateString() === today;
      });
      if (todayEvents.length === 0) {
        return `📅 Your schedule for today is clear, ${state.userName}! No events planned.\n\nWould you like to add one? Head to the **Schedule** tab.`;
      }
      let resp = `📅 Here's your schedule for today, ${state.userName}:\n\n`;
      todayEvents.sort((a,b)=>a.start.localeCompare(b.start)).forEach(e => {
        resp += `• **${e.title}** — ${e.start} to ${e.end} (${e.category})\n`;
      });
      return resp;
    }

    default: {
      // Check learned facts
      const learnedKeys = Object.keys(state.learnedFacts);
      for (const k of learnedKeys) {
        const fact = state.learnedFacts[k].toLowerCase();
        if (txt.split(' ').some(w => w.length > 3 && fact.includes(w))) {
          return `🧠 Based on what you told me earlier: "*${state.learnedFacts[k]}*"\n\nDoes that help answer your question?`;
        }
      }

      // Fallback thoughtful responses
      const fallbacks = [
        `🤔 That's an interesting question, ${state.userName}! I'm still learning but I'll do my best. Could you rephrase or ask something more specific?`,
        `💭 Hmm, I'm not entirely sure about that one. I'm continuously learning from our conversations! Could you be more specific?`,
        `🌟 Great question! While I process that, here's a tip: I can help with reminders, schedules, calculations, facts & jokes. Type **"help"** to see all my capabilities!`,
        `🔍 I'm working on understanding that better. In the meantime, I excel at **reminders, schedules, calculations, and general knowledge**. Try asking me something in those areas!`,
      ];
      return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }
  }
}

// ─── Time Parsing ─────────────────────────────────────
function parseTimeString(timeStr) {
  try {
    const match = timeStr.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (!match) return '12:00';
    let h = parseInt(match[1]);
    const m = match[2] ? parseInt(match[2]) : 0;
    const meridian = match[3]?.toLowerCase();
    if (meridian === 'pm' && h < 12) h += 12;
    if (meridian === 'am' && h === 12) h = 0;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  } catch { return '12:00'; }
}

// ─── Message Rendering ────────────────────────────────
function formatText(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g,     '<em>$1</em>')
    .replace(/\n/g,            '<br>');
}

function appendMessage(role, text, animate = true) {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${role}`;
  if (!animate) wrapper.style.animation = 'none';

  const now = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});

  wrapper.innerHTML = `
    <div class="msg-avatar">${role === 'user' ? state.userName[0].toUpperCase() : '🤖'}</div>
    <div>
      <div class="msg-bubble">${formatText(text)}</div>
      <div class="msg-time">${now}</div>
    </div>
  `;

  DOM.msgArea.appendChild(wrapper);
  DOM.msgArea.scrollTop = DOM.msgArea.scrollHeight;

  state.messages.push({ role, text, time: now });

  // Speak ARIA's responses
  if (role === 'aria') speakText(text.replace(/\*\*/g,'').replace(/\*/g,'').replace(/<[^>]+>/g,'').split('\n')[0]);
}

// ─── Send Message Flow ────────────────────────────────
async function sendMessage(text) {
  if (!text.trim()) return;
  DOM.chatInput.value = '';
  DOM.chatInput.style.height = 'auto';

  appendMessage('user', text);
  DOM.suggestions.style.opacity = '0.3';

  // Show typing
  DOM.typingIndi.classList.remove('hidden');
  DOM.msgArea.scrollTop = DOM.msgArea.scrollHeight;
  setOrbState('thinking');

  // Simulate thinking delay (NLP processing)
  const delay = 600 + Math.random() * 900;
  await sleep(delay);

  DOM.typingIndi.classList.add('hidden');

  const response = processInput(text);
  appendMessage('aria', response);
  setOrbState('idle');
  DOM.suggestions.style.opacity = '1';
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ─── Orb States ───────────────────────────────────────
function setOrbState(state_) {
  DOM.orbEl.classList.remove('listening', 'speaking');
  switch (state_) {
    case 'listening':
      DOM.orbEl.classList.add('listening');
      DOM.orbSublabel.textContent = '🎤 Listening...';
      break;
    case 'thinking':
      DOM.orbSublabel.textContent = '🧠 Processing...';
      break;
    case 'speaking':
      DOM.orbEl.classList.add('speaking');
      DOM.orbSublabel.textContent = '🔊 Speaking...';
      break;
    default:
      DOM.orbSublabel.textContent = 'Ready to assist you';
  }
}

// ─── Speech Synthesis ─────────────────────────────────
function speakText(text) {
  if (!state.synth) return;
  state.synth.cancel();
  const utter = new SpeechSynthesisUtterance(text.substring(0, 200));
  utter.rate = 1.0;
  utter.pitch = 1.1;
  utter.volume = 0.8;

  // Pick a good voice
  const voices = state.synth.getVoices();
  const preferred = voices.find(v => v.name.includes('Google') && v.lang === 'en-US')
    || voices.find(v => v.lang === 'en-US')
    || voices[0];
  if (preferred) utter.voice = preferred;

  utter.onstart = ()  => setOrbState('speaking');
  utter.onend   = ()  => setOrbState('idle');
  utter.onerror = ()  => setOrbState('idle');

  state.synth.speak(utter);
}

// ─── Speech Recognition ───────────────────────────────
function initVoiceRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    DOM.voiceBtn.title = 'Voice not supported in this browser';
    DOM.voiceBtn.style.opacity = '0.4';
    return;
  }

  state.recognition = new SR();
  state.recognition.continuous = false;
  state.recognition.interimResults = true;
  state.recognition.lang = 'en-US';

  state.recognition.onstart = () => {
    state.isListening = true;
    DOM.voiceBtn.classList.add('recording');
    DOM.micIcon.classList.add('hidden');
    DOM.stopIcon.classList.remove('hidden');
    setOrbState('listening');
    DOM.chatInput.placeholder = 'Listening...';
  };

  state.recognition.onresult = e => {
    let interim = '', final = '';
    for (const r of e.results) {
      if (r.isFinal) final += r[0].transcript;
      else interim += r[0].transcript;
    }
    DOM.chatInput.value = final || interim;
    autoGrowTextarea(DOM.chatInput);
  };

  state.recognition.onend = () => {
    state.isListening = false;
    DOM.voiceBtn.classList.remove('recording');
    DOM.micIcon.classList.remove('hidden');
    DOM.stopIcon.classList.add('hidden');
    setOrbState('idle');
    DOM.chatInput.placeholder = 'Ask ARIA anything...';

    const final = DOM.chatInput.value.trim();
    if (final) sendMessage(final);
  };

  state.recognition.onerror = e => {
    state.isListening = false;
    DOM.voiceBtn.classList.remove('recording');
    DOM.micIcon.classList.remove('hidden');
    DOM.stopIcon.classList.add('hidden');
    setOrbState('idle');
    if (e.error !== 'no-speech') {
      showToast('🎤 Voice error: ' + e.error);
    }
    DOM.chatInput.placeholder = 'Ask ARIA anything...';
  };
}

// ─── Reminders ────────────────────────────────────────
function saveReminders() { localStorage.setItem('aria_reminders', JSON.stringify(state.reminders)); }

function addReminderFromChat(title, time) {
  const today = new Date().toISOString().split('T')[0];
  const reminder = {
    id: Date.now(),
    title,
    date: today,
    time,
    priority: 'medium',
    triggered: false,
  };
  state.reminders.unshift(reminder);
  saveReminders();
  renderReminders();
  updateReminderBadge();
}

function renderReminders() {
  const list = DOM.remindersList;
  list.innerHTML = '';

  if (state.reminders.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">⏰</div><p>No reminders yet. Add one above or ask ARIA!</p></div>`;
    return;
  }

  state.reminders
    .sort((a,b) => `${a.date}T${a.time}` < `${b.date}T${b.time}` ? -1 : 1)
    .forEach(r => {
      const el = document.createElement('div');
      el.className = 'reminder-item';
      el.dataset.id = r.id;
      el.innerHTML = `
        <div class="reminder-priority-dot priority-${r.priority}"></div>
        <div class="reminder-content">
          <div class="reminder-title">${escHtml(r.title)}</div>
          <div class="reminder-meta">
            <span>📅 ${formatDate(r.date)}</span>
            <span>🕐 ${formatTime12(r.time)}</span>
            <span class="event-category-badge priority-${r.priority}">${r.priority.toUpperCase()}</span>
          </div>
        </div>
        <button class="btn-delete" onclick="deleteReminder(${r.id})">✕ Delete</button>
      `;
      list.appendChild(el);
    });
}

function deleteReminder(id) {
  state.reminders = state.reminders.filter(r => r.id !== id);
  saveReminders();
  renderReminders();
  updateReminderBadge();
}
window.deleteReminder = deleteReminder;

function updateReminderBadge() {
  const count = state.reminders.length;
  DOM.reminderBadge.textContent = count;
  DOM.reminderBadge.style.display = count ? 'inline-block' : 'none';
}

function checkReminders() {
  const now = new Date();
  const nowStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}T${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

  state.reminders.forEach(r => {
    if (!r.triggered && `${r.date}T${r.time}` <= nowStr) {
      r.triggered = true;
      showToast(`⏰ Reminder: ${r.title}`);
      speakText(`Reminder! ${r.title}`);
    }
  });
  saveReminders();
}

// ─── Schedule ─────────────────────────────────────────
function saveSchedule() { localStorage.setItem('aria_schedule', JSON.stringify(state.schedule)); }

function renderSchedule() {
  const list = DOM.scheduleList;
  list.innerHTML = '';

  if (state.schedule.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">📅</div><p>No events yet. Add one above or ask ARIA!</p></div>`;
    return;
  }

  const catEmoji = { work:'💼', personal:'🏠', health:'💪', social:'👥', education:'📚' };

  state.schedule
    .sort((a,b) => `${a.date}T${a.start}` < `${b.date}T${b.start}` ? -1 : 1)
    .forEach(ev => {
      const el = document.createElement('div');
      el.className = 'event-item';
      el.dataset.id = ev.id;
      el.innerHTML = `
        <div class="event-content">
          <div class="event-title">${catEmoji[ev.category]||'📌'} ${escHtml(ev.title)}</div>
          <div class="event-meta">
            <span>📅 ${formatDate(ev.date)}</span>
            <span>🕐 ${formatTime12(ev.start)} – ${formatTime12(ev.end)}</span>
            <span class="event-category-badge cat-${ev.category}">${ev.category}</span>
          </div>
        </div>
        <button class="btn-delete" onclick="deleteEvent(${ev.id})">✕ Delete</button>
      `;
      list.appendChild(el);
    });
}

function deleteEvent(id) {
  state.schedule = state.schedule.filter(e => e.id !== id);
  saveSchedule();
  renderSchedule();
}
window.deleteEvent = deleteEvent;

// ─── Helpers ──────────────────────────────────────────
function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' });
}

function formatTime12(t) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2,'0')} ${period}`;
}

function autoGrowTextarea(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

// ─── Toast ────────────────────────────────────────────
function showToast(msg, duration = 5000) {
  DOM.toastText.textContent = msg;
  DOM.toast.classList.add('show');
  setTimeout(() => DOM.toast.classList.remove('show'), duration);
}

// ─── Particle System ──────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let W, H;
  const particles = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const colors = ['rgba(124,58,237,', 'rgba(6,182,212,', 'rgba(236,72,153,', 'rgba(16,185,129,'];

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 2 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.alpha = Math.random() * 0.4 + 0.05;
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color + this.alpha + ')';
      ctx.fill();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(124,58,237,${0.07 * (1 - d/100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(loop);
  }
  loop();
}

// ─── DateTime Clock ───────────────────────────────────
function updateClock() {
  const now = new Date();
  DOM.datetimeEl.textContent =
    now.toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'}) + '  ' +
    now.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'});
}

// ─── Panel Navigation ─────────────────────────────────
const panelTitles = {
  chat:      'Chat with ARIA',
  reminders: 'Reminders',
  schedule:  'Schedule',
  skills:    'ARIA\'s Skills',
};

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const panel = btn.dataset.panel;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    Object.values(DOM.panels).forEach(p => p.classList.remove('active'));
    DOM.panels[panel].classList.add('active');
    DOM.pageTitle.textContent = panelTitles[panel] || panel;
  });
});

// ─── Event Listeners ─────────────────────────────────
DOM.sendBtn.addEventListener('click', () => sendMessage(DOM.chatInput.value));

DOM.chatInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage(DOM.chatInput.value);
  }
});

DOM.chatInput.addEventListener('input', () => autoGrowTextarea(DOM.chatInput));

DOM.voiceBtn.addEventListener('click', () => {
  if (!state.recognition) { showToast('🎤 Voice not supported in this browser'); return; }
  if (state.isListening) state.recognition.stop();
  else state.recognition.start();
});

DOM.clearBtn.addEventListener('click', () => {
  DOM.msgArea.innerHTML = '';
  state.messages = [];
  setTimeout(() => appendMessage('aria', responses.greetings()), 300);
});

DOM.toastClose.addEventListener('click', () => DOM.toast.classList.remove('show'));

DOM.sidebarToggle.addEventListener('click', () => {
  DOM.sidebar.classList.toggle('collapsed');
});

document.querySelectorAll('.suggestion-chip').forEach(chip => {
  chip.addEventListener('click', () => sendMessage(chip.dataset.text));
});

// Reminder form
$('add-reminder-btn').addEventListener('click', () => {
  const title    = $('reminder-title').value.trim();
  const date     = $('reminder-date').value;
  const time     = $('reminder-time').value;
  const priority = $('reminder-priority').value;

  if (!title || !date || !time) {
    showToast('⚠️ Please fill in title, date, and time.');
    return;
  }

  state.reminders.unshift({ id: Date.now(), title, date, time, priority, triggered: false });
  saveReminders();
  renderReminders();
  updateReminderBadge();

  $('reminder-title').value = '';
  $('reminder-date').value  = '';
  $('reminder-time').value  = '';

  showToast(`✅ Reminder set: "${title}"`);
});

// Schedule form
$('add-event-btn').addEventListener('click', () => {
  const title    = $('event-title').value.trim();
  const date     = $('event-date').value;
  const start    = $('event-start').value;
  const end      = $('event-end').value;
  const category = $('event-category').value;

  if (!title || !date || !start || !end) {
    showToast('⚠️ Please fill in all event fields.');
    return;
  }

  state.schedule.unshift({ id: Date.now(), title, date, start, end, category });
  saveSchedule();
  renderSchedule();

  $('event-title').value = '';
  $('event-date').value  = '';
  $('event-start').value = '';
  $('event-end').value   = '';

  showToast(`✅ Event added: "${title}"`);
});

// ─── Init ─────────────────────────────────────────────
function init() {
  // Load username
  const storedName = localStorage.getItem('aria_username');
  if (storedName) state.userName = storedName;

  // Set date defaults
  const today = new Date().toISOString().split('T')[0];
  $('reminder-date').value = today;
  $('event-date').value    = today;

  initParticles();
  initVoiceRecognition();
  renderReminders();
  renderSchedule();
  updateReminderBadge();
  updateClock();

  setInterval(updateClock, 1000);
  setInterval(checkReminders, 30000);

  // Welcome message
  setTimeout(() => {
    appendMessage('aria',
      `👋 Hello ${state.userName}! I'm **ARIA**, your AI-powered virtual assistant.\n\n` +
      `I can help you with:\n• 💬 Answering questions using NLP\n• ⏰ Setting reminders\n• 📅 Managing your schedule\n• 🎤 Voice commands\n• 🧠 And much more!\n\n` +
      `Try clicking a suggestion below or ask me anything!`
    );
  }, 500);
}

document.addEventListener('DOMContentLoaded', init);
