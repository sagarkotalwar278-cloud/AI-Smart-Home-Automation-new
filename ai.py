# ==========================================
# AI SMART HOME COMMAND PROCESSOR
# ==========================================


def process_command(command, devices):

    """
    Process voice/text commands
    and identify the device and action.
    """

    # --------------------------------------
    # Check empty command
    # --------------------------------------

    if not command:

        return {
            "success": False,
            "device": None,
            "action": None,
            "message": "Please say a command."
        }


    # --------------------------------------
    # Convert command to lowercase
    # --------------------------------------

    command = command.lower().strip()


    # --------------------------------------
    # Remove common punctuation
    # --------------------------------------

    command = command.replace(".", "")
    command = command.replace(",", "")
    command = command.replace("!", "")
    command = command.replace("?", "")

    # TURN OFF ALL DEVICES

    # CONTROL ALL DEVICES

    if (
        "turn off all" in command
        or "switch off all" in command
        or "stop everything" in command
    ):

        return {
            "success": True,
            "device": "all",
            "action": "off",
            "message": "All devices turned OFF successfully."
        }

    if (
        "turn on all" in command
        or "switch on all" in command
        or "start everything" in command
    ):

        return {
            "success": True,
            "device": "all",
            "action": "on",
            "message": "All devices turned ON successfully."
        }


    # --------------------------------------
    # DEVICE DETECTION
    # --------------------------------------

    device = None


    # LIGHT

    if (
        "light" in command
        or "lights" in command
        or "bulb" in command
        or "bulbs" in command
    ):

        device = "light"


    # FAN

    elif (
        "fan" in command
        or "fans" in command
    ):

        device = "fan"


    # AC

    elif (
        "ac" in command
        or "a.c" in command
        or "air conditioner" in command
        or "air conditioning" in command
    ):

        device = "ac"


    # TV

    elif (
        "tv" in command
        or "television" in command
    ):

        device = "tv"


    # DOOR

    elif (
        "door" in command
        or "doors" in command
    ):

        device = "door"



    # --------------------------------------
    # ACTION DETECTION
    # --------------------------------------

    action = None


    # ON / OPEN

    if (
        "turn on" in command
        or "switch on" in command
        or "switch the" in command and "on" in command
        or "start" in command
        or "activate" in command
        or "power on" in command
        or "open" in command
        or "enable" in command
    ):

        action = "on"


    # OFF / CLOSE

    elif (
        "turn off" in command
        or "switch off" in command
        or "switch the" in command and "off" in command
        or "stop" in command
        or "deactivate" in command
        or "power off" in command
        or "close" in command
        or "disable" in command
    ):

        action = "off"



    # --------------------------------------
    # DEVICE NOT FOUND
    # --------------------------------------

    if device is None:

        return {

            "success": False,

            "device": None,

            "action": None,

            "message":
                "I could not identify the device. "
                "Please mention light, fan, AC, TV or door."

        }



    # --------------------------------------
    # ACTION NOT FOUND
    # --------------------------------------

    if action is None:

        return {

            "success": False,

            "device": device,

            "action": None,

            "message":
                f"What should I do with the {device}?"

        }



    # --------------------------------------
    # SPECIAL DOOR MESSAGES
    # --------------------------------------

    if device == "door":

        if action == "on":

            message = "Door opened successfully."

        else:

            message = "Door closed successfully."


    # --------------------------------------
    # NORMAL DEVICE MESSAGE
    # --------------------------------------

    else:

        if action == "on":

            message = (
                f"{device.upper()} turned ON successfully."
            )

        else:

            message = (
                f"{device.upper()} turned OFF successfully."
            )



    # --------------------------------------
    # RETURN RESULT
    # --------------------------------------

    return {

        "success": True,

        "device": device,

        "action": action,

        "message": message

    }