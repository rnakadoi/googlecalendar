import { startOfDay, endOfDay, addDays, format, parse, isWeekend, isSameDay, isBefore, isAfter } from 'date-fns';

const HOLIDAY_CALENDAR_ID = 'ja.japanese#holiday@group.v.calendar.google.com';

export const getAvailableSlots = async (settings, token) => {
    if (!settings.dateRange.start || !settings.dateRange.end) {
        alert("Please select a date range.");
        return [];
    }

    let startDate = new Date(settings.dateRange.start);
    let endDate = new Date(settings.dateRange.end);

    // Validate dates
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        alert("Invalid date selection.");
        return [];
    }

    // Ensure startDate <= endDate
    if (isAfter(startDate, endDate)) {
        alert("Start date cannot be after end date.");
        return [];
    }

    // 1. Fetch Free/Busy information
    const busyPeriods = await fetchFreeBusy(token, startDate, endDate);

    // 1.5 Fetch Holidays if needed
    let holidays = new Set();
    if (settings.businessDaysOnly) {
        holidays = await fetchHolidays(startDate, endDate);
    }

    // 2. Generate potential slots based on settings
    const potentialSlots = generatePotentialSlots(startDate, endDate, settings, holidays);

    // 3. Filter out busy slots
    const availableSlots = potentialSlots.filter(slot => {
        const slotStart = new Date(`${slot.date}T${slot.start}`);
        const slotEnd = new Date(`${slot.date}T${slot.end}`);

        // Check if this slot overlaps with any busy period
        const isBusy = busyPeriods.some(busy => {
            const busyStart = new Date(busy.start);
            const busyEnd = new Date(busy.end);
            return (slotStart < busyEnd && slotEnd > busyStart);
        });

        return !isBusy;
    });

    return availableSlots;
};

async function fetchFreeBusy(token, startDate, endDate) {
    // Use startOfDay and endOfDay to cover the full duration
    const timeMin = startOfDay(startDate).toISOString();
    const timeMax = endOfDay(endDate).toISOString();

    console.log(`Fetching FreeBusy: ${timeMin} to ${timeMax}`);

    try {
        // Ensure token is set on the gapi client
        if (window.gapi && window.gapi.client) {
            const currentToken = window.gapi.client.getToken();
            if (!currentToken) {
                console.log("Setting access token for GAPI");
                window.gapi.client.setToken({ access_token: token });
            }
        } else {
            throw new Error("GAPI client not initialized");
        }

        // Note: The structure for freebusy.query in gapi client usually requires the parameters at the top level
        // OR inside a 'resource' object depending on the exact discovery doc version loaded.
        // Given the previous error "The specified time range is empty", the API *received* the call but didn't like the times.
        // This suggests the payload structure was likely okay, but the values might have been equal or inverted?
        // Let's try passing 'resource' explicitly again, ensuring timeMin < timeMax.

        const requestBody = {
            timeMin,
            timeMax,
            items: [{ id: 'primary' }],
        };

        // Sending request with resource param as expected by most GAPI invocations for POST methods
        const response = await window.gapi.client.calendar.freebusy.query({
            resource: requestBody
        });

        console.log("FreeBusy Response", response);
        return response.result.calendars.primary.busy || [];
    } catch (error) {
        console.error("FreeBusy API Error Details:", JSON.stringify(error, null, 2));
        throw new Error('Failed to fetch free/busy information via GAPI');
    }
}

async function fetchHolidays(startDate, endDate) {
    const timeMin = startOfDay(startDate).toISOString();
    const timeMax = endOfDay(endDate).toISOString();
    const holidaySet = new Set();

    try {
        const response = await window.gapi.client.calendar.events.list({
            calendarId: HOLIDAY_CALENDAR_ID,
            timeMin: timeMin,
            timeMax: timeMax,
            singleEvents: true,
        });

        const events = response.result.items;
        if (events) {
            events.forEach(event => {
                if (event.start.date) {
                    holidaySet.add(event.start.date);
                }
            });
        }
        console.log("Fetched Holidays:", holidaySet);
    } catch (error) {
        console.error("Failed to fetch holidays:", error);
    }
    return holidaySet;
}

function generatePotentialSlots(startDate, endDate, settings, holidays) {
    const slots = [];
    let currentDate = startDate;

    // Define time ranges
    const rangeDefinitions = {
        earlyMorning: { start: 6, end: 9 },
        morning: { start: 9, end: 12 },
        afternoon: { start: 12, end: 18 },
        night: { start: 19, end: 22 },
    };

    while (currentDate <= endDate) {
        const dateStr = format(currentDate, 'yyyy-MM-dd');

        // Skip if Business Days Only is checked and it's a weekend OR a holiday
        if (settings.businessDaysOnly) {
            if (isWeekend(currentDate) || holidays.has(dateStr)) {
                currentDate = addDays(currentDate, 1);
                continue;
            }
        }

        for (const [rangeKey, isEnabled] of Object.entries(settings.timeRanges)) {
            if (isEnabled) {
                const def = rangeDefinitions[rangeKey];
                // Create 1-hour slots
                for (let hour = def.start; hour < def.end; hour++) {
                    const startHour = hour.toString().padStart(2, '0');
                    const endHour = (hour + 1).toString().padStart(2, '0');

                    slots.push({
                        date: dateStr,
                        start: `${startHour}:00`,
                        end: `${endHour}:00`,
                        type: settings.meetingType
                    });
                }
            }
        }

        currentDate = addDays(currentDate, 1);
    }
    return slots;
}
