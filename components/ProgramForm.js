"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createProgram } from "@/app/actions/programs";
import { PROGRAM_ROLES, PROGRAM_ROLE_LABELS } from "@/lib/constants";

const initialState = { error: null };
const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function ProgramForm({ locations, defaultLocationId }) {
  const [state, formAction, pending] = useActionState(createProgram, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {state.error}
        </p>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Program title</label>
        <input name="title" type="text" required className={inputClass} placeholder="e.g. Community Outreach Night" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
        <textarea
          name="description"
          rows={4}
          className={inputClass}
          placeholder="What's happening, who you're looking for, and any details participants should know."
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Location</label>
        <select name="locationId" required defaultValue={defaultLocationId || ""} className={inputClass}>
          <option value="" disabled>
            Choose a location...
          </option>
          {locations.map((loc) => (
            <option key={loc.id} value={loc.id}>
              {loc.name}
              {loc.city ? ` — ${loc.city}` : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Starts</label>
          <input name="startsAt" type="datetime-local" required className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Ends</label>
          <input name="endsAt" type="datetime-local" required className={inputClass} />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Capacity <span className="text-slate-400">(0 = unlimited)</span>
        </label>
        <input name="capacity" type="number" min={0} defaultValue={0} className={inputClass} />
      </div>

      <div className="rounded-lg bg-slate-50 p-4">
        <span className="mb-2 block text-sm font-medium text-slate-700">Roles needed</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Object.values(PROGRAM_ROLES).map((r) => (
            <label
              key={r}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              <input type="checkbox" name="neededRoles" value={r} className="h-4 w-4 accent-indigo-600" />
              {PROGRAM_ROLE_LABELS[r]}
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {pending ? "Creating..." : "Create program"}
        </button>
        <Link href="/dashboard" className="text-sm font-medium text-slate-600 hover:text-slate-900">
          Cancel
        </Link>
      </div>
    </form>
  );
}
