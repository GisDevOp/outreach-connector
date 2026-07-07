/** Helpers for Google Calendar integration (no OAuth — uses public URL schemes). */

function toGoogleDate(date) {
  return new Date(date).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** "Add to Google Calendar" link for a single event. */
export function googleCalendarEventUrl(event, appOrigin) {
  const detailsParts = [event.subtitle, event.description].filter(Boolean);
  if (appOrigin && event.href) {
    detailsParts.push(`${appOrigin}${event.href}`);
  }
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toGoogleDate(event.startsAt)}/${toGoogleDate(event.endsAt)}`,
    details: detailsParts.join("\n\n"),
    location: event.locationAddress || event.locationName || "",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Opens Google Calendar's "add by URL" flow for an iCal subscription feed. */
export function googleCalendarSubscribeUrl(feedUrl) {
  const webcal = feedUrl.replace(/^https?:\/\//, "webcal://");
  return `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`;
}

export function getAppOrigin(headersList) {
  const envUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (envUrl) return envUrl.replace(/\/$/, "");

  const host = headersList.get("host");
  if (!host) return "http://localhost:3000";
  const proto = headersList.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}
