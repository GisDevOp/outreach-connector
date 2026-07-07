"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { googleCalendarEventUrl } from "@/lib/google-calendar";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatMonthYear(year, month) {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export default function MonthlyCalendar({ events, appOrigin }) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(dateKey(today.toISOString()));

  const eventsByDay = useMemo(() => {
    const map = new Map();
    for (const e of events) {
      const key = dateKey(e.startsAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(e);
    }
    for (const [, list] of map) {
      list.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
    }
    return map;
  }, [events]);

  const grid = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const pad = (n) => String(n).padStart(2, "0");
      const key = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
      cells.push({ day, key });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const goMonth = (delta) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedKey(dateKey(today.toISOString()));
  };

  const selectedEvents = eventsByDay.get(selectedKey) || [];
  const todayKey = dateKey(today.toISOString());

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">
          {formatMonthYear(viewYear, viewMonth)}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => goMonth(-1)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            &larr; Prev
          </button>
          <button
            type="button"
            onClick={goToday}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => goMonth(1)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Next &rarr;
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {grid.map((cell, i) => {
            if (!cell) {
              return <div key={`empty-${i}`} className="min-h-24 border-b border-r border-slate-100 bg-slate-50/50" />;
            }
            const dayEvents = eventsByDay.get(cell.key) || [];
            const isToday = cell.key === todayKey;
            const isSelected = cell.key === selectedKey;

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedKey(cell.key)}
                className={`min-h-24 border-b border-r border-slate-100 p-1.5 text-left transition hover:bg-indigo-50/40 ${
                  isSelected ? "bg-indigo-50 ring-2 ring-inset ring-indigo-400" : ""
                }`}
              >
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${
                    isToday ? "bg-indigo-600 text-white" : "text-slate-700"
                  }`}
                >
                  {cell.day}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 2).map((e) => (
                    <div
                      key={e.conflictKey}
                      className={`truncate rounded px-1 py-0.5 text-[10px] font-medium leading-tight ${
                        e.inConflict
                          ? "bg-amber-100 text-amber-900"
                          : e.status === "PENDING"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-indigo-100 text-indigo-800"
                      }`}
                      title={e.title}
                    >
                      {e.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="px-1 text-[10px] text-slate-500">+{dayEvents.length - 2} more</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          {selectedKey === todayKey ? "Today" : selectedKey}
        </h3>
        {selectedEvents.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
            No events on this day.
          </p>
        ) : (
          <div className="space-y-3">
            {selectedEvents.map((e) => (
              <div
                key={e.conflictKey}
                className={`rounded-xl border bg-white p-4 shadow-sm ${
                  e.inConflict ? "border-amber-300 ring-1 ring-amber-200" : "border-slate-200"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <Link href={e.href} className="font-semibold text-slate-900 hover:text-indigo-600">
                      {e.title}
                    </Link>
                    <p className="text-sm text-slate-500">
                      {formatTime(e.startsAt)} – {formatTime(e.endsAt)} · {e.locationName}
                    </p>
                    <p className="text-sm text-slate-400">{e.subtitle}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {e.inConflict && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                        Conflict
                      </span>
                    )}
                    {e.status && <StatusBadge status={e.status} />}
                  </div>
                </div>
                <a
                  href={googleCalendarEventUrl(e, appOrigin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500"
                >
                  + Add to Google Calendar
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
