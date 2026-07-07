import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  ROLES,
  ROLE_LABELS,
  FACILITATOR_TYPE_LABELS,
  PROGRAM_ROLE_LABELS,
  toList,
} from "@/lib/constants";
import RolePills from "@/components/RolePills";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const person = await prisma.user.findUnique({ where: { id } });
  return { title: person ? `${person.name} — Outreach Connector` : "Profile" };
}

export default async function PublicProfilePage({ params }) {
  const { id } = await params;
  const [person, viewer] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      include: { bandMembers: { orderBy: { createdAt: "asc" } } },
    }),
    getCurrentUser(),
  ]);

  if (!person) notFound();

  const isSelf = viewer?.id === person.id;
  const skills = toList(person.skills);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white">
              {(person.bandName || person.name || "?").charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {person.role === ROLES.BAND ? person.bandName || person.name : person.name}
              </h1>
              <p className="text-sm text-slate-500">
                {ROLE_LABELS[person.role]}
                {person.role === ROLES.FACILITATOR && person.facilitatorType
                  ? ` · ${FACILITATOR_TYPE_LABELS[person.facilitatorType]}`
                  : ""}
                {person.role === ROLES.BAND && person.genre ? ` · ${person.genre}` : ""}
              </p>
            </div>
          </div>
          {isSelf && (
            <Link
              href="/profile"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Edit
            </Link>
          )}
        </div>

        {person.bio && <p className="mt-6 whitespace-pre-line text-slate-700">{person.bio}</p>}

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {person.role === ROLES.FACILITATOR && person.orgName && (
            <Detail label="Organization">{person.orgName}</Detail>
          )}
          {person.role === ROLES.BAND && person.memberCount != null && (
            <Detail label="Members">{person.memberCount}</Detail>
          )}
          {person.phone && <Detail label="Phone">{person.phone}</Detail>}
          {person.website && (
            <Detail label="Website">
              <a
                href={person.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-500 break-all"
              >
                {person.website}
              </a>
            </Detail>
          )}
        </dl>

        {person.role === ROLES.INDIVIDUAL && skills.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">Skills</h2>
            <RolePills roles={skills} labels={PROGRAM_ROLE_LABELS} />
          </div>
        )}

        {person.role === ROLES.BAND && (
          <div className="mt-6">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-400">
              Team ({person.bandMembers.length})
            </h2>
            {person.bandMembers.length === 0 ? (
              <p className="text-sm text-slate-500">No team members listed yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {person.bandMembers.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                    <span className="font-medium text-slate-800">{m.name}</span>
                    {m.instrument && <span className="text-slate-500">{m.instrument}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        <Link href="/programs" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          &larr; Browse programs
        </Link>
      </div>
    </div>
  );
}

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-800">{children}</dd>
    </div>
  );
}
