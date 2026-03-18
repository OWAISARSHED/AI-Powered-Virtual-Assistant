# 🤖 ARIA – AI-Powered Virtual Assistant

> **Adaptive Response & Intelligent Assistant**  
> Developed by: **Hina** | Internship Task 2 – Hex Software (Remote)

---

## 📌 Project Overview

**ARIA** is a fully client-side, AI-powered virtual assistant web application inspired by smart assistants like Amazon Alexa and Google Assistant. It allows users to interact through **voice commands or text**, manage **reminders**, organize a **schedule**, perform **math calculations**, and receive personalized responses powered by a custom **Natural Language Processing (NLP)** engine.

The application requires **no backend server**, no API keys, and runs entirely in the browser using modern Web APIs.

---

## 🎯 Project Objectives

1. Build an AI-powered assistant that simulates real NLP capabilities
2. Support both **voice input** (speech-to-text) and **text input**
3. Enable **text-to-speech** output so ARIA speaks back to the user
4. Implement **reminder management** with priority levels
5. Implement **schedule/event management** with categories
6. Demonstrate **continuous learning** by remembering user preferences
7. Create a premium, modern UI using glassmorphism and dark aesthetics

---

## 📁 Project Structure

```
Task 2/
├── index.html       ← Main HTML structure & all UI panels
├── style.css        ← Full CSS styling (glassmorphism dark theme)
├── app.js           ← Core JavaScript logic (NLP, voice, reminders, schedule)
└── README.md        ← This documentation file
```

---

## 🚀 How to Run

### Method 1: Direct File Open
1. Navigate to the `Task 2` folder
2. Double-click `index.html`
3. The app opens in your default browser instantly — **no installation needed!**

### Method 2: VS Code Live Server
1. Open the folder in VS Code
2. Right-click `index.html` → **Open with Live Server**
3. The app will open at `http://127.0.0.1:5500`

> ⚠️ **Browser Note:** Voice features (microphone & speech) require Chrome or Edge. Firefox has limited Web Speech API support.

---

## 🖥️ User Interface

### Layout Overview

```
┌─────────────────────────────────────────────────────────────┐
│  SIDEBAR                │  TOP BAR (Title + Clock)           │
│  ─────────              │  ──────────────────────────────    │
│  🤖 ARIA (logo)         │                                    │
│                         │  ACTIVE PANEL CONTENT              │
│  💬 Chat    ← active    │  (Chat / Reminders / Schedule /    │
│  🔔 Reminders           │   Skills)                          │
│  📅 Schedule            │                                    │
│  ⭐ Skills              │                                    │
│                         │                                    │
│  [H] Hina  🟢 Online    │  INPUT AREA (text + voice + send)  │
└─────────────────────────────────────────────────────────────┘
```

### Visual Design Features
- **Aurora animated background** with shifting radial gradients
- **Floating particle network** rendered on HTML5 Canvas (80 particles)
- **Glassmorphism cards** with `backdrop-filter: blur()`
- **ARIA Orb** with 3 rotating animated rings (idle / listening / speaking states)
- **Gradient typography** using Orbitron (futuristic font) + Inter (body)
- **Message animations** with spring-easing entrance effects
- **Responsive design** for desktop and mobile screens

---

## 💬 Chat Panel – NLP Engine

### How NLP Works

ARIA uses a **keyword-matching intent detection** system. Every user message goes through:

```
User Input
    │
    ▼
detectIntent(text)
    │
    ├─ Math regex match?  ──────────► safeEval() calculator
    ├─ Reminder keywords? ──────────► reminder_request handler
    ├─ Schedule keywords? ──────────► schedule_request handler
    ├─ KB keyword arrays? ──────────► Response lookup table
    └─ No match?          ──────────► Fallback + learned facts
         │
         ▼
    processInput(text)
         │
         ▼
    appendMessage('aria', response)
         │
         ▼
    speakText(response)  ← Text-to-Speech
```

### Supported Intents & Trigger Keywords

| Intent | Example Keywords | Example Response |
|---|---|---|
| `greetings` | hello, hi, hey, good morning, hola | Personalized greeting by time of day |
| `farewells` | bye, goodbye, see you, take care | Warm farewell message |
| `thanks` | thank you, thanks, appreciate | Acknowledgement response |
| `identity` | who are you, your name, introduce | ARIA's self-introduction |
| `time` | time, what time, current time | Current local time |
| `date` | date, what day, today's date | Full formatted date |
| `weather` | weather, temperature, rain, sunny | Redirect to weather apps |
| `jokes` | joke, funny, make me laugh | Random joke from a pool of 7 |
| `facts` | fact, did you know, trivia | Random fact from a pool of 8 |
| `compliments` | amazing, good job, i love you | Cheerful response |
| `math` | calculate, compute, sqrt, 12*4 | Safe math evaluation |
| `reminder_request` | remind, set a reminder, notify me | Auto-parse & create reminder |
| `schedule_request` | schedule, event, meeting, calendar | Guide to Schedule tab |
| `view_schedule` | what's on my schedule | Lists today's events |
| `name` | my name is, call me, i am | Learns and saves your name |
| `learn` | remember that, note that | Saves a custom fact |
| `motivate` | motivate, i feel sad, inspire | Quote + encouragement |
| `tech` | AI, machine learning, python | Explains AI concepts |
| `music` | music, song, playlist | Music recommendations |
| `general` | *(anything else)* | Fallback with helpful hints |

---

## 🎤 Voice Features

### Voice Input (Speech Recognition)
- Uses the **Web Speech API** (`SpeechRecognition`)
- Click the 🎤 microphone button to start recording
- Real-time transcript shown in the input field as you speak
- Auto-submits when speech stops
- Click the ⏹️ stop button or speak "done" to finish early

```javascript
// How voice recognition is initialized (app.js)
state.recognition = new SpeechRecognition();
state.recognition.continuous = false;
state.recognition.interimResults = true;  // Shows interim results
state.recognition.lang = 'en-US';
```

### Voice Output (Speech Synthesis)
- ARIA speaks every response using **Web Speech Synthesis API**
- Prefers Google US English voice if available
- Rate: 1.0x speed | Pitch: 1.1 (slightly higher) | Volume: 80%
- The ARIA Orb animates while speaking

### Orb States

| State | Animation | Sublabel |
|---|---|---|
| **Idle** | Gentle pulse | "Ready to assist you" |
| **Listening** | Fast scale bounce + hue rotation | "🎤 Listening..." |
| **Thinking** | Standard ring rotation | "🧠 Processing..." |
| **Speaking** | Fast scale oscillation | "🔊 Speaking..." |

---

## ⏰ Reminders Panel

### Adding a Reminder (UI Form)
1. Enter a **title** (e.g., "Take medicine")
2. Select a **date** (defaults to today)
3. Select a **time**
4. Choose **priority**: 🟢 Low | 🟡 Medium | 🔴 High
5. Click **+ Add Reminder**

### Adding via Chat
```
You: "Remind me to take medicine at 3 PM"
ARIA: ⏰ Reminder set! I'll alert you about "take medicine" at 3 PM today.
```

### Reminder Data Structure
```javascript
{
  id:       1710000000000,   // Unix timestamp (unique ID)
  title:    "Team meeting",  // Reminder label
  date:     "2026-03-11",    // ISO date string
  time:     "14:30",         // 24-hour format
  priority: "high",          // "low" | "medium" | "high"
  triggered: false           // Becomes true once fired
}
```

### Automatic Alerts
- ARIA checks reminders **every 30 seconds**
- When a reminder's date+time is reached, a **toast notification** appears
- ARIA also **speaks the reminder aloud**
- All reminders are **persisted in localStorage** (survive page refreshes)

---

## 📅 Schedule Panel

### Adding an Event (UI Form)
1. Enter an **event title** (e.g., "Team Standup")
2. Select a **date**
3. Set **start time** and **end time**
4. Choose a **category**: 💼 Work | 🏠 Personal | 💪 Health | 👥 Social | 📚 Education
5. Click **+ Add Event**

### View Today's Events via Chat
```
You: "What's on my schedule today?"
ARIA: 📅 Here's your schedule for today, Hina:
     • Team Standup — 09:00 to 09:30 (work)
     • Gym — 18:00 to 19:00 (health)
```

### Event Data Structure
```javascript
{
  id:       1710000000001,   // Unix timestamp (unique ID)
  title:    "Team Standup",  // Event name
  date:     "2026-03-11",    // ISO date string
  start:    "09:00",         // Start time (24hr)
  end:      "09:30",         // End time (24hr)
  category: "work"           // Category slug
}
```

---

## 🔢 Math Calculator

ARIA can evaluate mathematical expressions directly in the chat.

### Supported Operations

| Expression | Example | Result |
|---|---|---|
| Addition | `calculate 25 + 75` | 100 |
| Subtraction | `what is 200 - 48` | 152 |
| Multiplication | `12 * 8` | 96 |
| Division | `100 / 4` | 25 |
| Power | `2^10` | 1024 |
| Square Root | `sqrt(144)` | 12 |
| Square Root (natural) | `square root of 81` | 9 |
| Trigonometry | `sin(0)` | 0 |
| Percentages | `15 % 100` | 15 |
| Pi | `2 * pi` | 6.283185 |

> ⚠️ **Security Note:** The `safeEval()` function only allows numeric characters and whitelisted Math functions. No arbitrary code execution is possible.

---

## 🧠 Continuous Learning

ARIA can learn and remember facts about the user across sessions.

### Teaching ARIA
```
You: "Remember that I prefer dark mode"
ARIA: ✅ Got it! I've noted that: "I prefer dark mode". I'll keep that in mind, Hina! 🧠
```

### Name Learning
```
You: "My name is Hina"
ARIA: Nice to meet you, Hina! 👋 I'll remember your name from now on.
```

### Persistence (localStorage)

| Key | Content |
|---|---|
| `aria_username` | User's preferred name |
| `aria_reminders` | JSON array of all reminders |
| `aria_schedule` | JSON array of all events |
| `aria_learned` | JSON object of learned facts (keyed by timestamp) |

---

## ⭐ Skills Panel

A visual showcase of ARIA's capabilities with animated progress bars:

| Skill | Description | Proficiency |
|---|---|---|
| 🧠 Natural Language Processing | Understands context & intent | 92% |
| 🎤 Voice Recognition | Web Speech API integration | 88% |
| ⏰ Reminder Management | Priority-based alert system | 96% |
| 📅 Schedule Management | Calendar & event organization | 94% |
| 💡 General Knowledge | Science, history, tech & more | 85% |
| 😄 Personality & Humor | Jokes, chat, motivational quotes | 90% |
| 🔢 Math & Calculations | Full expression evaluator | 98% |
| 📈 Continuous Learning | User preference adaptation | 78% |

---

## 🎨 Design System

### Color Palette

| Token | Value | Usage |
|---|---|---|
| `--accent-violet` | `#7c3aed` | Primary accent, buttons, highlights |
| `--accent-cyan` | `#06b6d4` | Secondary accent, gradients |
| `--accent-pink` | `#ec4899` | Warm accents, priority-high |
| `--accent-green` | `#10b981` | Status indicators, priority-low |
| `--accent-amber` | `#f59e0b` | Priority-medium, toast borders |
| `--bg-deep` | `#050812` | Page background |
| `--bg-card` | `rgba(15,20,45,0.6)` | Glassmorphism card background |
| `--text-primary` | `#f1f5f9` | Main text |
| `--text-secondary` | `#94a3b8` | Labels, hints |

### Typography
- **Headings / Logo**: [Orbitron](https://fonts.google.com/specimen/Orbitron) – futuristic monospace
- **Body / UI**: [Inter](https://fonts.google.com/specimen/Inter) – modern humanist sans-serif

### Glassmorphism Effect (CSS)
```css
background: rgba(15, 20, 45, 0.6);
backdrop-filter: blur(16px);
-webkit-backdrop-filter: blur(16px);
border: 1px solid rgba(124, 58, 237, 0.2);
```

---

## 🧩 Key JavaScript Functions

### `detectIntent(text)` → `string`
Analyzes user input and returns an intent label.

```javascript
detectIntent("what time is it?")   // → 'time'
detectIntent("tell me a joke")     // → 'jokes'
detectIntent("calculate 5 * 10")   // → 'math'
detectIntent("remind me to sleep") // → 'reminder_request'
```

### `processInput(text)` → `string`
Takes detected intent and returns ARIA's response string.

### `safeEval(expr)` → `number | null`
Safely evaluates a math expression string. Returns `null` on error.

### `appendMessage(role, text)`
Creates and animates a new message bubble into the chat area.
- `role`: `'user'` or `'aria'`
- `text`: Supports `**bold**`, `*italic*`, and `\n` newlines

### `sendMessage(text)`
Full pipeline: user message → typing delay → NLP process → ARIA response → TTS.

### `setOrbState(state)`
Controls the ARIA Orb animation: `'idle'` | `'listening'` | `'thinking'` | `'speaking'`

### `showToast(message, duration?)`
Displays an animated notification toast at the bottom-right of the screen.

### `initParticles()`
Initializes the canvas-based particle system with 80 nodes and connection lines.

### `checkReminders()`
Called every 30 seconds to fire overdue reminders as toasts + TTS alerts.

---

## 📱 Responsive Design

| Breakpoint | Behavior |
|---|---|
| Desktop (>768px) | Sidebar visible (260px) + main content fills rest |
| Mobile (≤768px) | Sidebar overlays as drawer (toggled by hamburger menu) |

---

## 🏆 Features Summary

| Feature | Status |
|---|---|
| NLP Intent Detection (15+ categories) | ✅ |
| Voice Input (Speech Recognition) | ✅ |
| Voice Output (Text-to-Speech) | ✅ |
| Reminder Manager (add/delete/alert) | ✅ |
| Schedule Manager (categorized events) | ✅ |
| Math Expression Evaluator | ✅ |
| Continuous Learning (name + facts) | ✅ |
| LocalStorage Persistence | ✅ |
| Animated Particle Background | ✅ |
| Glassmorphism Dark UI | ✅ |
| Responsive Layout | ✅ |
| Real-time Clock | ✅ |
| Toast Notification System | ✅ |
| ARIA Orb with State Animations | ✅ |
| Sidebar Collapse Toggle | ✅ |
| Suggestion Chip Shortcuts | ✅ |

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5** | Structure, semantic layout, accessibility |
| **CSS3** | Styling, animations, glassmorphism, responsive design |
| **Vanilla JavaScript (ES6+)** | NLP logic, DOM manipulation, state management |
| **Web Speech API** | Voice recognition (SpeechRecognition) |
| **Speech Synthesis API** | Text-to-speech output |
| **HTML5 Canvas API** | Particle animation system |
| **localStorage** | Client-side data persistence |
| **Google Fonts** | Orbitron + Inter typography |

---

## 📋 Example Conversations

```
Hina: hello
ARIA: Good morning, Hina! 👋 I'm ARIA, your intelligent assistant. How can I help you today?

Hina: what time is it?
ARIA: 🕐 The current time is 02:20:54 AM.

Hina: calculate sqrt(256)
ARIA: 🔢 calculate sqrt(256) = 16. Calculated instantly!

Hina: remind me to drink water at 8 AM
ARIA: ⏰ Reminder set! I'll alert you about "drink water" at 8 AM today.

Hina: tell me a fun fact
ARIA: 🌟 Fun Fact: The first computer bug was an actual bug – a moth found in a relay of the Harvard Mark II computer in 1947!

Hina: I feel stressed
ARIA: 💪 "The only way to do great work is to love what you do." – Steve Jobs. You've got this, Hina!

Hina: remember that I wake up at 6 AM
ARIA: ✅ Got it! I've noted that: "I wake up at 6 AM". I'll keep that in mind, Hina! 🧠

Hina: bye
ARIA: Goodbye, Hina! It was a pleasure assisting you. See you soon! 👋
```

---

## 👩‍💻 Developer Notes

- **No external API calls** are made — all intelligence is local
- **No build tools** required — pure HTML/CSS/JS
- **localStorage** is used instead of a database
- The NLP system can be extended by adding new entries to the `KB` (Knowledge Base) object and new handlers in `processInput()`
- Particle system uses `requestAnimationFrame` for smooth 60fps rendering

---

## 📝 Internship Details

| Field | Value |
|---|---|
| **Developer** | Hina |
| **Organization** | Hex Software (Remote) |
| **Task Number** | Task 2 |
| **Project Type** | AI-Powered Virtual Assistant |
| **Duration** | 1 Month |
| **Date** | March 2026 |

---

*ARIA – Always Ready, Intelligently Adaptive* 🤖✨
