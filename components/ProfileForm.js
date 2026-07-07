"use client";

import { useState } from "react";
import { useActionState } from "react";
import { updateProfile } from "@/app/actions/profile";
import {
  ROLES,
  FACILITATOR_TYPES,
  FACILITATOR_TYPE_LABELS,
  SKILLS,
  SKILL_LABELS,
  toList,
} from "@/lib/constants";

const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function ProfileForm({ user, bandMembers }) {
  const [state, formAction, pending] = useActionState(updateProfile, {});
  const initialSkills = toList(user.skills);

  const [members, setMembers] = useState(
    bandMembers && bandMembers.length > 0
      ? bandMembers.map((m) => ({ name: m.name, instrument: m.instrument || "" }))
      : [{ name: "", instrument: "" }]
  );

  const updateMember = (i, field, value) =>
    setMembers((prev) => prev.map((m, idx) => (idx === i ? { ...m, [field]: value } : m)));
  const addMember = () => setMembers((prev) => [...prev, { name: "", instrument: "" }]);
  const removeMember = (i) => setMembers((prev) => prev.filter((_, idx) => idx !== i));

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-inset ring-emerald-200">
          Profile saved.
        </p>
      )}

      <section className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            {user.role === ROLES.BAND ? "Contact name" : "Name"}
          </label>
          <input name="name" type="text" required defaultValue={user.name} className={inputClass} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Phone <span className="text-slate-400">(optional)</span>
            </label>
            <input name="phone" type="text" defaultValue={user.phone || ""} className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input type="email" value={user.email} disabled className={`${inputClass} bg-slate-100 text-slate-500`} />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            About <span className="text-slate-400">(optional)</span>
          </label>
          <textarea
            name="bio"
            rows={3}
            defaultValue={user.bio || ""}
            className={inputClass}
            placeholder="A short introduction others will see on your profile."
          />
        </div>
      </section>

      {user.role === ROLES.FACILITATOR && (
        <section className="space-y-4 rounded-lg bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-700">Facilitator details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Type</label>
              <select
                name="facilitatorType"
                defaultValue={user.facilitatorType || FACILITATOR_TYPES.INDIVIDUAL}
                className={inputClass}
              >
                {Object.values(FACILITATOR_TYPES).map((t) => (
                  <option key={t} value={t}>
                    {FACILITATOR_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Organization name</label>
              <input name="orgName" type="text" defaultValue={user.orgName || ""} className={inputClass} />
            </div>
          </div>
        </section>
      )}

      {user.role === ROLES.INDIVIDUAL && (
        <section className="rounded-lg bg-slate-50 p-4">
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Skills you offer</h2>
          <div className="grid grid-cols-2 gap-2">
            {Object.values(SKILLS).map((s) => (
              <label
                key={s}
                className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  name="skills"
                  value={s}
                  defaultChecked={initialSkills.includes(s)}
                  className="h-4 w-4 accent-indigo-600"
                />
                {SKILL_LABELS[s]}
              </label>
            ))}
          </div>
        </section>
      )}

      {user.role === ROLES.BAND && (
        <section className="space-y-4 rounded-lg bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-700">Band details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Band name</label>
              <input name="bandName" type="text" defaultValue={user.bandName || ""} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Genre <span className="text-slate-400">(optional)</span>
              </label>
              <input
                name="genre"
                type="text"
                defaultValue={user.genre || ""}
                className={inputClass}
                placeholder="e.g. Contemporary worship"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Website / social link <span className="text-slate-400">(optional)</span>
            </label>
            <input
              name="website"
              type="text"
              defaultValue={user.website || ""}
              className={inputClass}
              placeholder="https://..."
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">Team members</label>
              <button
                type="button"
                onClick={addMember}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                + Add member
              </button>
            </div>
            <div className="space-y-2">
              {members.map((m, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    name="memberName"
                    type="text"
                    value={m.name}
                    onChange={(e) => updateMember(i, "name", e.target.value)}
                    className={inputClass}
                    placeholder="Member name"
                  />
                  <input
                    name="memberInstrument"
                    type="text"
                    value={m.instrument}
                    onChange={(e) => updateMember(i, "instrument", e.target.value)}
                    className={inputClass}
                    placeholder="Instrument / role"
                  />
                  <button
                    type="button"
                    onClick={() => removeMember(i)}
                    className="shrink-0 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-rose-600 hover:bg-slate-50"
                    aria-label="Remove member"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Empty rows are ignored. Your member count updates automatically.
            </p>
          </div>
        </section>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
