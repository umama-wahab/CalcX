# ⬡ CalcX – Smart Scientific Calculator

> A premium Glassmorphism Full Stack Calculator built with Vanilla JS, Node.js, Express, and MongoDB.

![CalcX Banner](https://img.shields.io/badge/CalcX-Smart%20Scientific%20Calculator-38bdf8?style=for-the-badge&logo=calculator)
![Node](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?style=flat-square&logo=mongodb)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

---

## ✨ Features

### 🧮 Calculator
- Basic operations: `+`, `−`, `×`, `÷`, `%`
- Scientific functions: `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sqrt`, `log`, `ln`, `abs`, `x²`, `x³`, `xʸ`, `n!`, `mod`, `10ˣ`, `ⁿ√x`, `π`, `e`, `1/x`
- Parentheses and nested expressions
- Live result preview while typing
- Scientific notation for large/small numbers
- Powered by **math.js** (no eval())

### 🧠 Memory
- `MC` – Memory Clear
- `MR` – Memory Recall
- `MS` – Memory Store
- `M+` – Memory Add
- `M-` – Memory Subtract

### 📋 History
- Persistent calculation history (MongoDB + localStorage fallback)
- Search / filter history
- Reuse a past result with one click
- Delete individual entries
- Clear all history
- Export as **CSV** or **PDF**

### 🎨 UI/UX
- Premium Glassmorphism design
- Dark / Light theme (persisted in localStorage)
- Sound effects toggle
- Ripple animations on button press
- Live activity widget (total, today's count, top function)
- Copy result to clipboard
- Full keyboard support
- Fully responsive (desktop → mobile)
- Accessible: semantic HTML, ARIA labels, focus states

---

## 📁 Folder Structure

```
calcx/
├── client/                    # Frontend (pure HTML/CSS/JS)
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js             # HTTP client (fetch wrapper)
│       ├── calculator.js      # Core math engine
│       ├── history.js         # History manager
│       ├── ui.js              # DOM / animation manager
│       └── app.js             # App orchestrator + keyboard
│
├── server/                    # Backend (Node.js / Express)
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   └── calculatorController.js
│   ├── models/
│   │   └── Calculation.js     # Mongoose schema
│   ├── routes/
│   │   └── calculatorRoutes.js
│   └── server.js              # Express entry point
│
├── .env.example               # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18 or higher
- **MongoDB** (local) or a **MongoDB Atlas** connection string

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/calcx.git
cd calcx
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/calcx
CLIENT_ORIGIN=*
```

For **MongoDB Atlas**, replace `MONGODB_URI` with your Atlas connection string.

### 4. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

### 5. Open in browser

```
http://localhost:5000
```

---

## 🔌 API Reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/calculate` | Save a calculation |
| `GET` | `/history` | Get all history (newest first) |
| `DELETE` | `/history/:id` | Delete one entry |
| `DELETE` | `/history` | Clear all history |

### POST `/api/calculate`

**Request body:**
```json
{
  "expression": "sqrt(144)",
  "result": "12"
}
```

**Response (201):**
```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c0d",
  "expression": "sqrt(144)",
  "result": "12",
  "timestamp": "2024-06-04T12:00:00.000Z"
}
```

### GET `/api/history`

**Response (200):**
```json
[
  {
    "_id": "665f1a2b...",
    "expression": "5+3",
    "result": "8",
    "timestamp": "2024-06-04T12:00:00.000Z"
  }
]
```

### DELETE `/api/history/:id`

**Response (200):**
```json
{ "message": "Entry deleted successfully.", "_id": "665f1a2b..." }
```

### DELETE `/api/history`

**Response (200):**
```json
{ "message": "History cleared. 42 entries removed.", "deletedCount": 42 }
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `0–9` | Digits |
| `+` `-` `*` `/` | Operators |
| `.` | Decimal point |
| `(` `)` | Parentheses |
| `%` | Percent / modulus |
| `Enter` | Evaluate |
| `Backspace` | Delete last character |
| `Delete` / `Esc` | All clear |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| Math Engine | [math.js](https://mathjs.org/) |
| PDF Export | [jsPDF](https://github.com/parallax/jsPDF) |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Fonts | Syne, Space Mono (Google Fonts) |

---

## 🌐 Deployment

### Deploy to Render / Railway / Fly.io

1. Set environment variables in the platform dashboard
2. Set `MONGODB_URI` to your Atlas connection string
3. Set `NODE_ENV=production`
4. Build command: `npm install`
5. Start command: `npm start`

### Deploy frontend only (static)

Open `client/index.html` directly in a browser — the app runs fully offline using localStorage for history (no backend required).

---

## 📄 License

MIT © CalcX Team
