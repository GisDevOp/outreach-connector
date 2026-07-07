"use client";

import { useActionState } from "react";
import { registerForProgram } from "@/app/actions/registrations";
import { PROGRAM_ROLE_LABELS } from "@/lib/constants";

const initialState = {};
const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function RegisterPanel({ programId, allowedRoles }) {
  const [state, formAction, pending] = useActionState(registerForProgram, initialState);

  if (state?.success) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
        <p className="font-semibold">Registration submitted!</p>
        <p className="mt-1">
          The facilitator will review your request. Track its status on your dashboard.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-slate-900">Register for this program</h3>
      <input type="hidden" name="programId" value={programId} />

      {state?.error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {state.error}
        </p>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Role you&apos;ll fill</label>
        <select name="role" required className={inputClass} defaultValue={allowedRoles[0]}>
          {allowedRoles.map((r) => (
            <option key={r} value={r}>
              {PROGRAM_ROLE_LABELS[r] || r}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Message <span className="text-slate-400">(optional)</span>
        </label>
        <textarea
          name="message"
          rows={3}
          className={inputClass}
          placeholder="Anything the facilitator should know about your availability or contribution."
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
      >
        {pending ? "Submitting..." : "Request to join"}
      </button>
    </form>
  );
}
