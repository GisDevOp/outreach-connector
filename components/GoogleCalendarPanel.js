"use client";

import { useState, useTransition } from "react";
import { regenerateCalendarToken } from "@/app/actions/calendar";
import { googleCalendarSubscribeUrl } from "@/lib/google-calendar";

export default function GoogleCalendarPanel({ feedUrl, subscribeUrl }) {
  const [url, setUrl] = useState(feedUrl);
  const [subUrl, setSubUrl] = useState(subscribeUrl);
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const copyFeed = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const onRegenerate = () => {
    startTransition(async () => {
      const result = await regenerateCalendarToken();
      const newFeed = feedUrl.replace(/\/api\/calendar\/[^/]+/, `/api/calendar/${result.token}`);
      setUrl(newFeed);
      setSubUrl(googleCalendarSubscribeUrl(newFeed));
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white shadow ring-1 ring-slate-200">
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path fill="#4285F4" d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12s4.48 10 10 10 10-4.48 10-10z" opacity="0" />
            <path fill="#EA4335" d="M12 7v5l4.2 2.4.8-1.3L13 11.5V7h-1z" />
            <rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="#4285F4" strokeWidth="1.5" />
            <rect x="3" y="4" width="18" height="5" fill="#4285F4" />
            <text x="12" y="17" textAnchor="middle" fill="#5f6368" fontSize="7" fontFamily="Arial">31</text>
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-slate-900">Google Calendar</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Subscribe once and your Outreach Connector schedule stays in sync automatically.
          </p>
        </div>
      </div>

      <ol className="mt-4 space-y-2 text-sm text-slate-600">
        <li>
          <span className="font-medium text-slate-800">Quick subscribe:</span> click the button below to open Google
          Calendar with this feed.
        </li>
        <li>
          <span className="font-medium text-slate-800">Manual:</span> in Google Calendar go to{" "}
          <em>Other calendars → + → From URL</em> and paste your private feed link.
        </li>
      </ol>

      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={subUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Subscribe in Google Calendar
        </a>
        <button
          type="button"
          onClick={copyFeed}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {copied ? "Copied!" : "Copy feed URL"}
        </button>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={pending}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {pending ? "Regenerating..." : "Regenerate link"}
        </button>
      </div>

      <p className="mt-3 break-all rounded-md bg-slate-50 px-3 py-2 font-mono text-xs text-slate-500">{url}</p>
      <p className="mt-2 text-xs text-slate-400">
        Keep this link private — anyone with it can view your schedule. Google refreshes subscribed calendars about
        every few hours.
      </p>
    </div>
  );
}
