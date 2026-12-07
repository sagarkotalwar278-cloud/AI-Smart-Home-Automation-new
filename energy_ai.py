def get_energy_suggestions(devices, power_ratings):
    suggestions = []

    # Check AC
    if devices.get("ac"):
        suggestions.append({
            "device": "AC",
            "message": "AC is running. Set temperature around 24-26°C to save energy."
        })

    # Check lights
    if devices.get("light"):
        suggestions.append({
            "device": "Light",
            "message": "Turn off lights when natural sunlight is sufficient."
        })

    # Check fan
    if devices.get("fan"):
        suggestions.append({
            "device": "Fan",
            "message": "Use the fan at a comfortable speed to reduce electricity usage."
        })

    # Check TV
    if devices.get("tv"):
        suggestions.append({
            "device": "TV",
            "message": "Turn off the TV when nobody is watching."
        })

    # Check door
    if devices.get("door"):
        suggestions.append({
            "device": "Door",
            "message": "Your door is open. Check your home security."
        })

    # Calculate estimated active power
    active_power = sum(
        power_ratings.get(device, 0)
        for device, status in devices.items()
        if status
    )

    if active_power > 1000:
        suggestions.append({
            "device": "Energy Alert",
            "message": "High power consumption detected. Consider switching off unused appliances."
        })

    if not suggestions:
        suggestions.append({
            "device": "HomeAI",
            "message": "Great! All appliances are OFF. You are saving energy."
        })

    return suggestions