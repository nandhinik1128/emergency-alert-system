"""
Smart Emergency Alert System — Flask Backend
Endpoint: POST /send-sos
Accepts: { latitude, longitude }
Action:  Prints an emergency message (simulates SMS/dispatch)
Returns: JSON success/error response
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)

# Allow requests from the frontend (opened as a local file or dev server)
CORS(app)


# ── Helper ─────────────────────────────────────────────────────────────────

def build_maps_link(lat: float, lon: float) -> str:
    """Return a Google Maps URL for the given coordinates."""
    return f"https://www.google.com/maps?q={lat},{lon}"


def format_alert(lat: float, lon: float) -> str:
    """Build the emergency alert message that would be sent to responders."""
    timestamp  = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    maps_link  = build_maps_link(lat, lon)

    lines = [
        "",
        "=" * 60,
        "  🚨  EMERGENCY ALERT RECEIVED",
        "=" * 60,
        f"  Time      : {timestamp}",
        f"  Latitude  : {lat}",
        f"  Longitude : {lon}",
        f"  Maps link : {maps_link}",
        "-" * 60,
        "  MESSAGE   : Emergency! User needs help at",
        f"              [{lat}, {lon}]",
        "=" * 60,
        "  ✉  Simulating SMS dispatch to emergency contacts...",
        "  ✓  Alert delivered.",
        "=" * 60,
        "",
    ]
    return "\n".join(lines)


# ── Routes ─────────────────────────────────────────────────────────────────

@app.route("/send-sos", methods=["POST"])
def send_sos():
    """
    Receive an SOS from the frontend.
    Expected JSON body: { "latitude": float, "longitude": float }
    """
    data = request.get_json()

    # ── Validate input ──────────────────────────────────────────────────────
    if not data:
        return jsonify({
            "success": False,
            "message": "No JSON data received."
        }), 400

    latitude  = data.get("latitude")
    longitude = data.get("longitude")

    if latitude is None or longitude is None:
        return jsonify({
            "success": False,
            "message": "Missing latitude or longitude in request."
        }), 400

    # Ensure they're numbers
    try:
        lat = float(latitude)
        lon = float(longitude)
    except (ValueError, TypeError):
        return jsonify({
            "success": False,
            "message": "latitude and longitude must be valid numbers."
        }), 400

    # Basic range check
    if not (-90 <= lat <= 90) or not (-180 <= lon <= 180):
        return jsonify({
            "success": False,
            "message": "Coordinates out of valid range."
        }), 400

    # ── Log / "dispatch" the alert ──────────────────────────────────────────
    alert_message = format_alert(lat, lon)
    print(alert_message)   # In production: replace with Twilio SMS, email, etc.

    # ── Respond to frontend ─────────────────────────────────────────────────
    return jsonify({
        "success":  True,
        "message":  "Emergency alert sent successfully.",
        "location": {
            "latitude":  lat,
            "longitude": lon,
            "maps_link": build_maps_link(lat, lon),
        },
    }), 200


@app.route("/health", methods=["GET"])
def health():
    """Simple health-check endpoint."""
    return jsonify({"status": "ok", "service": "Smart Emergency Alert System"}), 200


# ── Entry Point ─────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("\n[*] Smart Emergency Alert System — Backend Server")
    print("[*] Running on http://127.0.0.1:5000")
    print("[*] Endpoint: POST /send-sos\n")
    app.run(debug=True, host="0.0.0.0", port=5000)
