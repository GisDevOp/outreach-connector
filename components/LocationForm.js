"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createLocation } from "@/app/actions/locations";

const initialState = { error: null };
const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function LocationForm() {
  const [state, formAction, pending] = useActionState(createLocation, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {state.error}
        </p>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Location name</label>
        <input name="name" type="text" required className={inputClass} placeholder="e.g. Downtown Community Center" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Address <span className="text-slate-400">(optional)</span>
          </label>
          <input name="address" type="text" className={inputClass} placeholder="120 Main Street" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            City <span className="text-slate-400">(optional)</span>
          </label>
          <input name="city" type="text" className={inputClass} placeholder="Springfield" />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Notes <span className="text-slate-400">(optional)</span>
        </label>
        <textarea name="notes" rows={3} className={inputClass} placeholder="Capacity, parking, accessibility, etc." />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save location"}
        </button>
        <Link href="/locations" className="text-sm font-medium text-slate-600 hover:text-slate-900">
          Cancel
        </Link>
      </div>
    </form>
  );
}
