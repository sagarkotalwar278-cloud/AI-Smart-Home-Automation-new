// ======================================
// HOMEAI - SMART HOME DASHBOARD
// ======================================

let energyHistory = [];
let isListening = false;


// ======================================
// DEVICE CONTROL
// ======================================

async function controlDevice(device, action) {
    try {
        const response = await fetch(
            `/api/device/${device}/${action}`,
            { method: "POST" }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            showVoiceMessage(data.message || "Device control failed");
            return;
        }

        updateDashboard(data.devices);

        if (data.energy) {
            updateEnergy(data.energy);
        }

        showVoiceMessage(data.message);
        speak(data.message);

        await loadStatus();

    } catch (error) {
        console.error("Device error:", error);
        showVoiceMessage("Unable to connect to HomeAI server.");
    }
}


// ======================================
// UPDATE DEVICE STATUS
// ======================================

function updateDashboard(devices) {
    if (!devices) return;

    const deviceNames = ["light", "fan", "ac", "tv", "door"];

    let activeCount = 0;

    deviceNames.forEach(device => {
        const status = document.getElementById(device + "Status");
        const card = document.getElementById("card-" + device);

        const isOn = Boolean(devices[device]);

        if (isOn) activeCount++;

        if (status) {
            if (device === "door") {
                status.innerText = isOn ? "OPEN" : "CLOSED";
            } else {
                status.innerText = isOn ? "ON" : "OFF";
            }

            status.classList.toggle("on", isOn);
            status.classList.toggle("off", !isOn);
        }

        if (card) {
            card.classList.toggle("is-on", isOn);
        }
    });

    const activeElement = document.getElementById("activeCount");

    if (activeElement) {
        activeElement.innerText = activeCount;
    }
}


// ======================================
// ENERGY MONITORING
// ======================================

function updateEnergy(energy) {
    if (!energy) return;

    const currentPower = Number(energy.current_power || 0);
    const todayKwh = Number(energy.today_kwh || 0);
    const totalKwh = Number(energy.total_kwh || 0);
    const estimatedCost = Number(energy.estimated_cost || 0);

    const power = document.getElementById("powerUsage");
    const today = document.getElementById("todayKwh");
    const total = document.getElementById("totalKwh");
    const cost = document.getElementById("energyCost");

    if (power) {
        power.innerText = currentPower + " W";
    }

    if (today) {
        today.innerText = todayKwh.toFixed(5) + " kWh";
    }

    if (total) {
        total.innerText = totalKwh.toFixed(5) + " kWh";
    }

    if (cost) {
        cost.innerText = "₹" + estimatedCost.toFixed(2);
    }

    // Store readings for graph
    const now = new Date().toLocaleTimeString();

    if (
        energyHistory.length === 0 ||
        energyHistory[energyHistory.length - 1].power !== currentPower
    ) {
        energyHistory.push({
            time: now,
            power: currentPower
        });
    }

    if (energyHistory.length > 12) {
        energyHistory.shift();
    }

    drawEnergyChart();

    updateEnergyTip(currentPower);

    // Update live energy status
    updateLiveEnergyStatus(currentPower);
}


// ======================================
// LIVE ENERGY STATUS
// ======================================

function updateLiveEnergyStatus(power) {
    const status = document.getElementById("energyStatus");
    const message = document.getElementById("energyStatusMessage");

    if (!status || !message) return;

    if (power <= 100) {
        status.innerText = "LOW";
        message.innerText =
            "Great! Your estimated power consumption is low.";
    }

    else if (power <= 1000) {
        status.innerText = "MODERATE";
        message.innerText =
            "Your appliances are using moderate power.";
    }

    else {
        status.innerText = "HIGH";
        message.innerText =
            "High estimated power usage. Check your active appliances.";
    }
}


// ======================================
// ENERGY GRAPH
// ======================================

function drawEnergyChart() {
    const chart = document.getElementById("energyChart");

    if (!chart) return;

    if (energyHistory.length === 0) {
        chart.innerText = "Waiting for readings...";
        return;
    }

    const maxPower = Math.max(
        100,
        ...energyHistory.map(item => item.power)
    );

    chart.innerHTML = "";

    energyHistory.forEach(item => {
        const wrapper = document.createElement("div");

        wrapper.style.cssText =
            "min-width:45px;display:flex;flex-direction:column;" +
            "align-items:center;gap:7px;height:120px;justify-content:flex-end;";

        const bar = document.createElement("div");

        const height = Math.max(
            4,
            (item.power / maxPower) * 85
        );

        bar.style.cssText =
            `width:25px;height:${height}px;` +
            "background:linear-gradient(#60a5fa,#2563eb);" +
            "border-radius:5px 5px 0 0;";

        bar.title = item.power + " W";

        const label = document.createElement("small");
        label.innerText = item.power + "W";
        label.style.fontSize = "9px";

        wrapper.appendChild(bar);
        wrapper.appendChild(label);

        chart.appendChild(wrapper);
    });
}


// ======================================
// ENERGY SAVING SUGGESTION
// ======================================

function updateEnergyTip(power) {
    const tip = document.getElementById("energyTip");

    if (!tip) return;

    if (power === 0) {
        tip.innerText =
            "💡 Great! All appliances are currently OFF.";
    }

    else if (power >= 1500) {
        tip.innerText =
            "⚡ High power usage. Consider switching off unused appliances.";
    }

    else {
        tip.innerText =
            "🌱 Monitor unused appliances to save electricity.";
    }
}


// ======================================
// SENSOR MONITORING
// ======================================

function updateSensors(sensors) {
    if (!sensors) return;

    const temperature = document.getElementById("temperature");
    const sensorTemperature = document.getElementById("sensorTemperature");
    const humidity = document.getElementById("humidity");
    const motion = document.getElementById("motion");

    if (temperature) {
        temperature.innerText = sensors.temperature + " °C";
    }

    if (sensorTemperature) {
        sensorTemperature.innerText = sensors.temperature + " °C";
    }

    if (humidity) {
        humidity.innerText = sensors.humidity + " %";
    }

    if (motion) {
        motion.innerText = sensors.motion
            ? "Motion Detected"
            : "No Motion";

        motion.style.color = sensors.motion
            ? "#4ade80"
            : "#e5eaf5";
    }
}


// ======================================
// ACTIVITY LOG
// ======================================

function updateLogs(logs) {
    const container = document.getElementById("logs");

    if (!container) return;

    container.innerHTML = "";

    if (!logs || logs.length === 0) {
        container.innerText = "No activity yet.";
        return;
    }

    logs.forEach(log => {
        const item = document.createElement("div");
        item.className = "activity-item";

        const message = document.createElement("span");
        message.innerText = "●  " + log.message;

        const time = document.createElement("span");
        time.innerText = log.time;

        item.appendChild(message);
        item.appendChild(time);

        container.appendChild(item);
    });
}


// ======================================
// LOAD SERVER STATUS
// ======================================

async function loadStatus() {
    try {
        const response = await fetch("/api/status");

        if (!response.ok) {
            throw new Error("Server error");
        }

        const data = await response.json();

        updateDashboard(data.devices);
        updateSensors(data.sensors);
        updateLogs(data.logs);
        updateEnergy(data.energy);

    } catch (error) {
        console.error("Status error:", error);
    }
}


// ======================================
// VOICE CONTROL
// ======================================

function startVoice() {
    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        showVoiceMessage(
            "Speech recognition is not supported in this browser. Try Chrome."
        );
        return;
    }

    if (isListening) return;

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    isListening = true;

    const voiceButton = document.getElementById("voiceButton");

    if (voiceButton) {
        voiceButton.innerText = "🎙 Listening...";
    }

    showVoiceMessage("Listening... Speak your command.");

    recognition.onresult = async function(event) {
        const command = event.results[0][0].transcript;

        showVoiceMessage("You said: " + command);

        try {
            const response = await fetch("/api/voice", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    command: command
                })
            });

            const data = await response.json();

            showVoiceMessage(data.message);

            if (data.success) {
                speak(data.message);
            } else {
                speak("Sorry, " + data.message);
            }

            await loadStatus();

        } catch (error) {
            console.error(error);
            showVoiceMessage("Unable to connect to AI server.");
        }
    };

    recognition.onerror = function(event) {
        console.error("Voice error:", event.error);

        if (event.error === "network") {
            showVoiceMessage(
                "Speech recognition network error. Check internet or try Chrome."
            );
        }

        else if (event.error === "not-allowed") {
            showVoiceMessage("Please allow microphone access.");
        }

        else {
            showVoiceMessage("Voice error: " + event.error);
        }
    };

    recognition.onend = function() {
        isListening = false;

        if (voiceButton) {
            voiceButton.innerText = "🎙 Speak Now";
        }
    };

    try {
        recognition.start();
    }

    catch (error) {
        isListening = false;

        if (voiceButton) {
            voiceButton.innerText = "🎙 Speak Now";
        }

        showVoiceMessage("Unable to start microphone.");
    }
}


// ======================================
// DISPLAY VOICE MESSAGE
// ======================================

function showVoiceMessage(message) {
    const element = document.getElementById("voiceText");

    if (element) {
        element.innerText = message;
    }
}


// ======================================
// TEXT TO SPEECH
// ======================================

function speak(message) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}


// ======================================
// AI ENERGY ADVISOR
// ======================================

async function loadEnergySuggestions() {
    const container = document.getElementById("energySuggestions");

    if (!container) return;

    try {
        const response = await fetch("/api/energy-suggestions");

        if (!response.ok) {
            throw new Error("Unable to load suggestions");
        }

        const data = await response.json();

        if (!data.success) {
            container.innerText = "Unable to load suggestions.";
            return;
        }

        container.innerHTML = "";

        data.suggestions.forEach(suggestion => {
            const item = document.createElement("div");
            item.className = "suggestion-item";

            const heading = document.createElement("h4");
            heading.textContent = suggestion.device;

            const message = document.createElement("p");
            message.textContent = suggestion.message;

            item.appendChild(heading);
            item.appendChild(message);

            container.appendChild(item);
        });

    } catch (error) {
        console.error("Energy Advisor error:", error);
        container.innerText =
            "Unable to connect to Energy Advisor.";
    }
}


// ======================================
// AUTO REFRESH
// ======================================

// Initial dashboard loading
loadStatus();
loadEnergySuggestions();

// Refresh dashboard every 2 seconds
setInterval(loadStatus, 2000);

// Refresh AI suggestions every 5 seconds
setInterval(loadEnergySuggestions, 5000);