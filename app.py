from flask import Flask, render_template, jsonify, request
from datetime import datetime
import time
from ai import process_command
from energy_ai import get_energy_suggestions

app = Flask(__name__)

devices = {
    "light": False,
    "fan": False,
    "ac": False,
    "tv": False,
    "door": False
}

sensors = {
    "motion": False,
    "temperature": 25,
    "humidity": 50
}

activity_log = []

POWER_RATINGS = {
    "light": 10,
    "fan": 75,
    "ac": 1500,
    "tv": 100,
    "door": 5
}

ELECTRICITY_RATE = 8

energy = {
    "total_kwh": 0.0,
    "today_kwh": 0.0,
    "last_update": time.time(),
    "day": datetime.now().date()
}


def add_log(message):
    activity_log.insert(0, {
        "message": message,
        "time": datetime.now().strftime("%H:%M:%S")
    })
    del activity_log[20:]


def calculate_power():
    return sum(
        POWER_RATINGS[device]
        for device, state in devices.items()
        if state
    )


def update_energy():
    now = time.time()
    today = datetime.now().date()

    elapsed = now - energy["last_update"]

    used = calculate_power() * elapsed / 3600000

    energy["total_kwh"] += used

    if today != energy["day"]:
        energy["today_kwh"] = 0
        energy["day"] = today

    energy["today_kwh"] += used
    energy["last_update"] = now

    return {
        "current_power": calculate_power(),
        "total_kwh": round(energy["total_kwh"], 5),
        "today_kwh": round(energy["today_kwh"], 5),
        "estimated_cost": round(
            energy["today_kwh"] * ELECTRICITY_RATE, 2
        )
    }


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/status")
def status():
    return jsonify({
        "devices": devices,
        "sensors": sensors,
        "logs": activity_log,
        "energy": update_energy()
    })


@app.route("/api/device/<device>/<action>", methods=["POST"])
def control_device(device, action):

    if device not in devices:
        return jsonify({"success": False,
                        "message": "Device not found"}), 404

    if action not in ["on", "off"]:
        return jsonify({"success": False,
                        "message": "Invalid action"}), 400

    update_energy()

    new_state = action == "on"

    if devices[device] != new_state:
        devices[device] = new_state

        if device == "door":
            message = "Door opened" if new_state else "Door closed"
        else:
            message = f"{device.upper()} turned {action.upper()}"

        add_log(message)
    else:
        message = f"{device.upper()} is already {action.upper()}"

    return jsonify({
        "success": True,
        "message": message,
        "devices": devices,
        "energy": update_energy()
    })


@app.route("/api/voice", methods=["POST"])
def voice_command():

    data = request.get_json(silent=True) or {}
    command = data.get("command", "")

    result = process_command(command, devices)

    device = result.get("device")
    action = result.get("action")
    message = result.get("message", "Command not understood")

    if not result.get("success", False):
        return jsonify({
            "success": False,
            "message": message,
            "devices": devices
        })

    # Update energy before changing device status
    update_energy()

    # Control all devices
    if device == "all" and action in ["on", "off"]:

        for name in devices:
            devices[name] = (action == "on")

        add_log(message)

        return jsonify({
            "success": True,
            "message": message,
            "devices": devices,
            "energy": update_energy()
        })

    # Control one device
    if device in devices and action in ["on", "off"]:

        devices[device] = (action == "on")

        add_log(message)

        return jsonify({
            "success": True,
            "message": message,
            "devices": devices,
            "energy": update_energy()
        })

    return jsonify({
        "success": False,
        "message": message,
        "devices": devices
    })

    # Control a single device
    if device in devices and action in ["on", "off"]:

        devices[device] = (action == "on")

        add_log(message)

        return jsonify({
            "success": True,
            "message": message,
            "devices": devices,
            "energy": update_energy()
        })

    return jsonify({
        "success": False,
        "message": message,
        "devices": devices
    })


@app.route("/api/sensor", methods=["POST"])
def update_sensor():

    data = request.get_json(silent=True) or {}

    if "motion" in data:
        sensors["motion"] = bool(data["motion"])

    if "temperature" in data:
        sensors["temperature"] = data["temperature"]

    if "humidity" in data:
        sensors["humidity"] = data["humidity"]

    add_log("Sensor information updated")

    return jsonify({
        "success": True,
        "sensors": sensors
    })

@app.route("/api/energy-suggestions", methods=["GET"])
def energy_suggestions():

    suggestions = get_energy_suggestions(
        devices,
        POWER_RATINGS
    )

    return jsonify({
        "success": True,
        "suggestions": suggestions
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)