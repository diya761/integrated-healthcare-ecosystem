// Helper to convert time to 24-hour "HH:mm" format
export const convertTo24Hour = (timeStr) => {
    if (!timeStr) return "";
    const cleanStr = timeStr.trim().toUpperCase();

    const match = cleanStr.match(/^(\d+):(\d+)\s*(AM|PM)$/);
    if (!match) return "";

    let [_, hours, minutes, modifier] = match;
    hours = parseInt(hours, 10);

    if (modifier === "PM" && hours < 12) {
        hours += 12;
    }
    if (modifier === "AM" && hours === 12) {
        hours = 0;
    }

    const paddedHours = String(hours).padStart(2, '0');
    const paddedMinutes = String(minutes).padStart(2, '0');
    return `${paddedHours}:${paddedMinutes}`;
};

// Helper to split the shift text and return both ends in 24-hour format
export const parseShiftTime = (shiftString) => {
    if (!shiftString || typeof shiftString !== 'string') return { from: "", to: "" };
    const parts = shiftString.split(" to ");
    return { from: convertTo24Hour(parts[0]), to: convertTo24Hour(parts[1]) };
};

// Convert 24-hour "HH:mm" back to standard civilian "H:MM AM/PM"
export const formatToCivilianTime = (timeString) => {
    if (!timeString || !timeString.includes(":")) return "";
    const [hoursStr, minutesStr] = timeString.split(":");
    let hours = parseInt(hoursStr, 10);
    const minutes = minutesStr;
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
};