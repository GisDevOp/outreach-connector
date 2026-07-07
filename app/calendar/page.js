import Link from "next/link";
import { headers } from "next/headers";
import { requireUser } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { ensureCalendarToken, getUserCalendarEvents } from "@/lib/calendar-events";
import { getAppOrigin, googleCalendarSubscribeUrl } from "@/lib/google-calendar";
import CalendarView from "@/components/CalendarView";

export const metadata = { title: "Calendar — Outreach Connector" };

export default async function CalendarPage() {
  const user = await requireUser();
  const token = await ensureCalendarToken(user.id);
  const events = await getUserCalendarEvents(user);
  const headersList = await headers();
  const appOrigin = getAppOrigin(headersList);
  const feedUrl = `${appOrigin}/api/calendar/${token}`;
  const subscribeUrl = googleCalendarSubscribeUrl(feedUrl);
  const conflictCount = events.filter((e) => e.inConflict).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Your schedule</h1>
          <p className="mt-1 text-sm text-slate-500">
            {user.role === ROLES.FACILITATOR
              ? "Every program you're hosting — month view or agenda, synced to Google Calendar."
              : "Programs you've registered for. Confirmed slots count toward conflict detection."}
          </p>
        </div>
        <Link href="/programs" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
          Browse programs &rarr;
        </Link>
      </div>

      <CalendarView
        events={events}
        feedUrl={feedUrl}
        subscribeUrl={subscribeUrl}
        appOrigin={appOrigin}
        isFacilitator={user.role === ROLES.FACILITATOR}
        conflictCount={conflictCount}
      />
    </div>
  );
}
