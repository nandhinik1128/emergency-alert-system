# 🚨 Smart Emergency Alert System

A lightweight, end-to-end emergency alert tool that lets anyone press an SOS button, share their GPS location, and instantly notify emergency responders — no app install required.

---

## Problem Statement

In rural areas, remote regions, and low-connectivity zones, emergencies often go unreported for critical minutes because victims can't navigate complex 911 menus, don't know their exact address, or lose connection mid-call. Every second of delay worsens outcomes.

## Solution

A dead-simple web interface: **one button, one tap, one alert.** The browser fetches the user's precise GPS coordinates, sends them to a backend server, and generates a formatted emergency message with a Google Maps link — ready to be dispatched via SMS, email, or any notification service.

---

## Features

- 📍 **Automatic GPS location** via browser Geolocation API
- 🗺️ **Google Maps link** generated for every alert
- 🚨 **One-tap SOS** — no login, no forms, no friction
- ✅ **Live status feedback** — location → sending → success/error
- 🛡️ **Error handling** — location denied, server down, invalid data
- 📱 **Mobile-first** responsive design
- 🔌 **Extensible backend** — swap the `print()` for Twilio, SendGrid, or any alert service

---

## Tech Stack

| Layer    | Technology          |
|----------|---------------------|
| Frontend | HTML, CSS, JavaScript (Vanilla) |
| Backend  | Python 3, Flask, Flask-CORS |
| Location | Browser Geolocation API |
| Maps     | Google Maps URL (no API key needed) |

---

## Folder Structure

```
emergency-alert-system/
├── frontend/
│   ├── index.html     # UI — SOS button, status panel, location display
│   ├── style.css      # Tactical dark theme, mobile-friendly
│   └── script.js      # Geolocation + fetch logic
├── backend/
│   └── app.py         # Flask server, /send-sos endpoint
├── requirements.txt   # Python dependencies
└── README.md
```

---

## Running Locally

### Prerequisites

- Python 3.8+
- A modern browser (Chrome, Firefox, Safari, Edge)

### 1 — Clone the repository

```bash
git clone https://github.com/your-username/emergency-alert-system.git
cd emergency-alert-system
```

### 2 — Install Python dependencies

```bash
pip install -r requirements.txt
```

### 3 — Start the Flask backend

```bash
cd backend
python app.py
```

You should see:

```
[*] Smart Emergency Alert System — Backend Server
[*] Running on http://127.0.0.1:5000
[*] Endpoint: POST /send-sos
```

### 4 — Open the frontend

Open `frontend/index.html` directly in your browser:

```bash
# macOS
open ../frontend/index.html

# Linux
xdg-open ../frontend/index.html

# Windows
start ../frontend/index.html
```

> **Note:** If your browser blocks geolocation for `file://` URLs, serve the frontend with a simple HTTP server instead:
> ```bash
> cd frontend
> python -m http.server 8080
> # Then open http://localhost:8080
> ```

### 5 — Test the SOS flow

1. Open the frontend in your browser
2. Allow location access when prompted
3. Press the **SOS** button
4. Watch the status panel: *Getting location → Sending alert → Alert sent*
5. Check your terminal — the formatted emergency alert will be printed

---

## API Reference

### `POST /send-sos`

**Request body (JSON):**
```json
{
  "latitude": 11.4102,
  "longitude": 76.6950
}
```

**Success response (200):**
```json
{
  "success": true,
  "message": "Emergency alert sent successfully.",
  "location": {
    "latitude": 11.4102,
    "longitude": 76.6950,
    "maps_link": "https://www.google.com/maps?q=11.4102,76.6950"
  }
}
```

**Error response (400):**
```json
{
  "success": false,
  "message": "Missing latitude or longitude in request."
}
```

### `GET /health`

Returns `{ "status": "ok" }` — useful for uptime monitoring.

---

## Extending This Project

| Feature | How |
|---------|-----|
| Real SMS alerts | Integrate [Twilio](https://www.twilio.com/) in `app.py` |
| Email alerts | Use `smtplib` or [SendGrid](https://sendgrid.com/) |
| Store alerts | Add SQLite with `flask-sqlalchemy` |
| Deploy backend | Host on [Render](https://render.com) or [Railway](https://railway.app) |
| Deploy frontend | Host on [GitHub Pages](https://pages.github.com) or Netlify |
| Multi-contact | Add a config file with emergency contact numbers |

---

## Screenshots

> Press SOS → location acquired → alert dispatched to terminal

```
============================================================
  🚨  EMERGENCY ALERT RECEIVED
============================================================
  Time      : 2025-06-15 14:32:07
  Latitude  : 11.410200
  Longitude : 76.695000
  Maps link : https://www.google.com/maps?q=11.4102,76.695
------------------------------------------------------------
  MESSAGE   : Emergency! User needs help at
              [11.4102, 76.695]
============================================================
  ✉  Simulating SMS dispatch to emergency contacts...
  ✓  Alert delivered.
============================================================
```

---

## License

MIT — free to use, modify, and deploy.

---

*Built for hackathons. Designed for real-world impact.*
