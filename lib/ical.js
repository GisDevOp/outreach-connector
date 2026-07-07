/** Build an iCalendar (.ics) feed for Google Calendar / Apple Calendar subscription. */

function escapeIcal(text) {
  if (!text) return "";
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function toIcalUtc(date) {
  return new Date(date).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function buildIcalFeed(events, calendarName = "Outreach Connector", appOrigin = "") {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Outreach Connector//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:" + escapeIcal(calendarName),
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
  ];

  for (const e of events) {
    const uid = `${e.id}-${e.startsAt}@outreach-connector`;
    const details = [e.subtitle, e.description].filter(Boolean).join("\\n\\n");
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + uid,
      "DTSTAMP:" + toIcalUtc(new Date()),
      "DTSTART:" + toIcalUtc(e.startsAt),
      "DTEND:" + toIcalUtc(e.endsAt),
      "SUMMARY:" + escapeIcal(e.title),
      "DESCRIPTION:" + escapeIcal(details),
      "LOCATION:" + escapeIcal(e.locationAddress || e.locationName || ""),
      "URL:" + escapeIcal(appOrigin ? `${appOrigin}${e.href}` : e.href),
      "STATUS:CONFIRMED",
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
