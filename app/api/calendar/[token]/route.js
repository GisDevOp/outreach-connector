import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getEventsByCalendarToken } from "@/lib/calendar-events";
import { buildIcalFeed } from "@/lib/ical";
import { getAppOrigin } from "@/lib/google-calendar";

export async function GET(_request, { params }) {
  const { token } = await params;
  const events = await getEventsByCalendarToken(token);

  if (!events) {
    return new NextResponse("Not found", { status: 404 });
  }

  const appOrigin = getAppOrigin(await headers());
  const ics = buildIcalFeed(events, "Outreach Connector", appOrigin);
  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="outreach-connector.ics"',
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
