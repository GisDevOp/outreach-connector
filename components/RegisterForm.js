"use client";

import { useState } from "react";
import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/app/actions/auth";
import {
  ROLES,
  ROLE_LABELS,
  FACILITATOR_TYPES,
  FACILITATOR_TYPE_LABELS,
  SKILLS,
  SKILL_LABELS,
} from "@/lib/constants";

const initialState = { error: null };

const roleBlurb = {
  [ROLES.INDIVIDUAL]: "Sign up as a singer, instrumentalist, speaker, or volunteer.",
  [ROLES.BAND]: "Register your band or worship team.",
  [ROLES.FACILITATOR]:
    "Create locations and programs, and coordinate everyone involved (individual, church, or group).",
};

const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function RegisterForm() {
  const [role, setRole] = useState(ROLES.INDIVIDUAL);
  const [state, formAction, pending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {state.error}
        </p>
      )}

      <div>
        <span className="mb-1.5 block text-sm font-medium text-slate-700">I am a...</span>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(ROLES).map((r) => (
            <label
              key={r}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-center text-sm font-medium transition ${
                role === r
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500"
                  : "border-slate-300 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <input
                type="radio"
                name="role"
                value={r}
                checked={role === r}
                onChange={() => setRole(r)}
                className="sr-only"
              />
              {ROLE_LABELS[r]}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">{roleBlurb[role]}</p>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          {role === ROLES.BAND ? "Contact name" : "Full name"}
        </label>
        <input name="name" type="text" required className={inputClass} placeholder="Your name" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
          <input name="password" type="password" required minLength={6} autoComplete="new-password" className={inputClass} placeholder="At least 6 characters" />
        </div>
      </div>

      {role === ROLES.FACILITATOR && (
        <div className="space-y-4 rounded-lg bg-slate-50 p-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Facilitator type</label>
            <select name="facilitatorType" className={inputClass} defaultValue={FACILITATOR_TYPES.CHURCH}>
              {Object.values(FACILITATOR_TYPES).map((t) => (
                <option key={t} value={t}>
                  {FACILITATOR_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Organization name <span className="text-slate-400">(optional)</span>
            </label>
            <input name="orgName" type="text" className={inputClass} placeholder="e.g. Grace Community Church" />
          </div>
        </div>
      )}

      {role === ROLES.INDIVIDUAL && (
        <div className="rounded-lg bg-slate-50 p-4">
          <span className="mb-2 block text-sm font-medium text-slate-700">What can you offer?</span>
          <div className="grid grid-cols-2 gap-2">
            {Object.values(SKILLS).map((s) => (
              <label
                key={s}
                className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <input type="checkbox" name="skills" value={s} className="h-4 w-4 accent-indigo-600" />
                {SKILL_LABELS[s]}
              </label>
            ))}
          </div>
        </div>
      )}

      {role === ROLES.BAND && (
        <div className="grid gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Band name</label>
            <input name="bandName" type="text" className={inputClass} placeholder="e.g. The Living Hope Band" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Number of members</label>
            <input name="memberCount" type="number" min={1} className={inputClass} placeholder="5" />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
          Sign in
        </Link>
      </p>
    </form>
  );
}
