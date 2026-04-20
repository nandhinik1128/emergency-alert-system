/**
 * Smart Emergency Alert System — Frontend Script
 * Handles: geolocation, SOS POST request, UI state management
 */

// ── Configuration ──────────────────────────────────────────────────────────
// Point this at your Flask server. Change port if needed.
const BACKEND_URL = "http://127.0.0.1:5000/send-sos";

// ── DOM References ─────────────────────────────────────────────────────────
const sosBtn        = document.getElementById("sosBtn");
const sosWrapper    = document.querySelector(".sos-wrapper");
const statusMsg     = document.getElementById("statusMsg");
const systemDot     = document.getElementById("systemDot");
const systemStatus  = document.getElementById("systemStatus");
const alertLevel    = document.getElementById("alertLevel");
const locationCard  = document.getElementById("locationCard");
const locCoords     = document.getElementById("locCoords");
const mapsLink      = document.getElementById("mapsLink");
const successBanner = document.getElementById("successBanner");
const errorBanner   = document.getElementById("errorBanner");
const errorText     = document.getElementById("errorText");
const resetBtn      = document.getElementById("resetBtn");

// ── State ──────────────────────────────────────────────────────────────────
let isProcessing = false;

// ── UI Helpers ─────────────────────────────────────────────────────────────

/** Update the bottom status line */
function setStatus(msg, type = "") {
  statusMsg.textContent = msg;
  statusMsg.className = type; // "active" | "success" | "error" | ""
}

/** Set the top-right system indicator dot */
function setSystemDot(color) {
  systemDot.className = "dot " + color; // "", "red", "amber"
}

/** Show/hide an element */
function show(el) { el.style.display = ""; }
function hide(el) { el.style.display = "none"; }

/** Lock UI during processing */
function lockUI() {
  isProcessing = true;
  sosBtn.disabled = true;
  sosWrapper.classList.add("active");
  alertLevel.textContent = "CRITICAL";
  alertLevel.classList.add("critical");
  setSystemDot("red");
  systemStatus.textContent = "ALERT ACTIVE";
}

/** Restore UI to idle state */
function resetSystem() {
  isProcessing = false;
  sosBtn.disabled = false;
  sosWrapper.classList.remove("active");
  alertLevel.textContent = "STANDBY";
  alertLevel.classList.remove("critical");
  setSystemDot("");
  systemStatus.textContent = "SYSTEM READY";
  setStatus("Awaiting activation...", "");
  hide(locationCard);
  hide(successBanner);
  hide(errorBanner);
  hide(resetBtn);
}

// ── Core Functions ─────────────────────────────────────────────────────────

/**
 * Step 1: Get user's GPS location via browser API
 * Returns a Promise resolving to { latitude, longitude }
 */
function getLocation() {
  return new Promise((resolve, reject) => {

    // Check if geolocation is available in this browser
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser."));
      return;
    }

    setStatus("Getting your location...", "active");
    setSystemDot("amber");

    navigator.geolocation.getCurrentPosition(
      // Success callback
      (position) => {
        resolve({
          latitude:  position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      // Error callback
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            reject(new Error("Location access denied. Please allow location in browser settings."));
            break;
          case err.POSITION_UNAVAILABLE:
            reject(new Error("Location information is unavailable. Try again."));
            break;
          case err.TIMEOUT:
            reject(new Error("Location request timed out. Try again."));
            break;
          default:
            reject(new Error("An unknown location error occurred."));
        }
      },
      // Options
      { timeout: 10000, enableHighAccuracy: true }
    );
  });
}

/**
 * Step 2: Send SOS POST request to Flask backend
 * Sends { latitude, longitude } as JSON
 */
async function sendAlert(latitude, longitude) {
  setStatus("Sending emergency alert...", "active");

  const response = await fetch(BACKEND_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ latitude, longitude }),
  });

  // Throw a descriptive error if the server responded with an error status
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `Server error: ${response.status}`);
  }

  return await response.json();
}

/**
 * Main SOS trigger — called when button is pressed
 */
async function triggerSOS() {
  // Prevent double-clicks
  if (isProcessing) return;

  // Reset any previous banners
  hide(successBanner);
  hide(errorBanner);
  hide(locationCard);
  hide(resetBtn);

  lockUI();

  try {
    // ── Step 1: Get location ──────────────────
    const { latitude, longitude } = await getLocation();

    // Show location in UI
    const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
    locCoords.textContent = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    mapsLink.href = mapsUrl;
    show(locationCard);

    // ── Step 2: Send alert ────────────────────
    await sendAlert(latitude, longitude);

    // ── Step 3: Show success ──────────────────
    setStatus("Alert sent successfully!", "success");
    show(successBanner);

  } catch (err) {
    // ── Handle any error ──────────────────────
    console.error("[SOS Error]", err);
    setStatus("Alert failed — see error below.", "error");
    errorText.textContent = err.message;
    show(errorBanner);
    setSystemDot("red");
  }

  // Always show reset button so user can try again
  show(resetBtn);
  sosBtn.disabled = false;  // Re-enable button after attempt
  sosWrapper.classList.remove("active");
}
