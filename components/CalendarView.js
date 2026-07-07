"use client";

import { useState } from "react";
import Link from "next/link";
import MonthlyCalendar from "@/components/MonthlyCalendar";
import GoogleCalendarPanel from "@/components/GoogleCalendarPanel";
import StatusBadge from "@/components/StatusBadge";
import { formatDate, formatTime } from "@/lib/format";
import { googleCalendarEventUrl } from "@/lib/google-calendar";

export default function CalendarView({
  events,
  feedUrl,
  subscribeUrl,
  appOrigin,
  isFacilitator,
  conflictCount,
}) {
  const [view, setView] = useState("month");

  const now = new Date();
  const upcoming = events
    .filter((e) => new Date(e.endsAt) >= now)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));

  const groups = new Map();
  for (const e of upcoming) {
    const key = formatDate(e.startsAt);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }

  return (
    <div className="space-y-6">
      <GoogleCalendarPanel feedUrl={feedUrl} subscribeUrl={subscribeUrl} />

      <div className="flex gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 w-fit">
        {[
          { id: "month", label: "Month" },
          { id: "agenda", label: "Agenda" },
        ].map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setView(v.id)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              view === v.id
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {conflictCount > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span className="font-semibold">Heads up:</span> you have {conflictCount} overlapping commitment
          {conflictCount === 1 ? "" : "s"}. Conflicting items are flagged.
        </div>
      )}

      {events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          Nothing scheduled yet.{" "}
          <Link href="/programs" className="font-medium text-indigo-600 hover:text-indigo-500">
            Find a program
          </Link>
          .
        </div>
      ) : view === "month" ? (
        <MonthlyCalendar events={events} appOrigin={appOrigin} />
      ) : (
        <div className="space-y-8">
          {upcoming.length === 0 ? (
            <p className="text-center text-sm text-slate-500">No upcoming events.</p>
          ) : (
            [...groups.entries()].map(([date, dayEvents]) => (
              <div key={date}>
                <h2 className="mb-3 border-b border-slate-200 pb-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  {date}
                </h2>
                <div className="space-y-3">
                  {dayEvents.map((e) => (
                    <div
                      key={e.conflictKey}
                      className={`rounded-xl border bg-white p-4 shadow-sm ${
                        e.inConflict ? "border-amber-300 ring-1 ring-amber-200" : "border-slate-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="w-24 shrink-0 text-sm font-medium text-slate-700">
                          {formatTime(e.startsAt)}
                          <div className="text-xs font-normal text-slate-400">
                            to {formatTime(e.endsAt)}
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <Link
                              href={e.href}
                              className="truncate font-semibold text-slate-900 hover:text-indigo-600"
                            >
                              {e.title}
                            </Link>
                            {e.inConflict && (
                              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                                Conflict
                              </span>
                            )}
                          </div>
                          <div className="truncate text-sm text-slate-500">
                            {e.locationName} · {e.subtitle}
                          </div>
                        </div>
                        {e.status && <StatusBadge status={e.status} />}
                      </div>
                      <a
                        href={googleCalendarEventUrl(e, appOrigin)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500"
                      >
                        + Add to Google Calendar
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {!isFacilitator && events.length > 0 && (
        <p className="text-xs text-slate-400">
          In agenda view, only upcoming events are shown. The month view includes all past and future events.
        </p>
      )}
    </div>
  );
}
