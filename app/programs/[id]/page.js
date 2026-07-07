import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  ROLES,
  PROGRAM_ROLES,
  PROGRAM_ROLE_LABELS,
  REGISTRATION_STATUS,
  toList,
} from "@/lib/constants";
import { formatDateTime, formatDate, formatTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import RolePills from "@/components/RolePills";
import RegisterPanel from "@/components/RegisterPanel";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const program = await prisma.program.findUnique({ where: { id } });
  return { title: program ? `${program.title} — Outreach Connector` : "Program" };
}

function computeAllowedRoles(user, programRoles) {
  const roles = programRoles.length ? programRoles : Object.values(PROGRAM_ROLES);
  if (user.role === ROLES.BAND) {
    return roles.includes(PROGRAM_ROLES.BAND) ? [PROGRAM_ROLES.BAND] : [];
  }
  // Individual
  const skills = toList(user.skills);
  const nonBand = roles.filter((r) => r !== PROGRAM_ROLES.BAND);
  const matching = nonBand.filter((r) => skills.includes(r));
  return matching.length ? matching : nonBand;
}

export default async function ProgramDetailPage({ params }) {
  const { id } = await params;
  const [program, user] = await Promise.all([
    prisma.program.findUnique({
      where: { id },
      include: {
        location: true,
        facilitator: true,
        registrations: { include: { user: true }, orderBy: { createdAt: "asc" } },
      },
    }),
    getCurrentUser(),
  ]);

  if (!program) notFound();

  const programRoles = toList(program.neededRoles);
  const confirmed = program.registrations.filter(
    (r) => r.status === REGISTRATION_STATUS.CONFIRMED
  );
  const isFull = program.capacity > 0 && confirmed.length >= program.capacity;
  const isOwner = user && user.id === program.facilitatorId;
  const myRegistration = user
    ? program.registrations.find((r) => r.userId === user.id)
    : null;
  const canParticipate = user && user.role !== ROLES.FACILITATOR;
  const allowedRoles = canParticipate ? computeAllowedRoles(user, programRoles) : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/programs" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        &larr; All programs
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-bold text-slate-900">{program.title}</h1>
          <p className="mt-2 text-slate-600">Hosted by {program.facilitator.name}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <InfoRow label="When">
              {formatDate(program.startsAt)}
              <br />
              {formatTime(program.startsAt)} – {formatTime(program.endsAt)}
            </InfoRow>
            <InfoRow label="Where">
              {program.location.name}
              {(program.location.address || program.location.city) && (
                <>
                  <br />
                  <span className="text-slate-500">
                    {[program.location.address, program.location.city].filter(Boolean).join(", ")}
                  </span>
                </>
              )}
            </InfoRow>
          </div>

          {program.description && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">About</h2>
              <p className="mt-2 whitespace-pre-line text-slate-700">{program.description}</p>
            </div>
          )}

          {programRoles.length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Roles needed</h2>
              <div className="mt-2">
                <RolePills roles={programRoles} labels={PROGRAM_ROLE_LABELS} />
              </div>
            </div>
          )}

          <div className="mt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Team ({confirmed.length} confirmed
              {program.capacity > 0 ? ` of ${program.capacity}` : ""})
            </h2>
            {program.registrations.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No one has registered yet. Be the first!</p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                {program.registrations.map((reg) => (
                  <li key={reg.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <span className="text-slate-700">
                      <Link href={`/people/${reg.user.id}`} className="hover:text-indigo-600 hover:underline">
                        {reg.user.name}
                      </Link>
                      <span className="text-slate-400"> · {PROGRAM_ROLE_LABELS[reg.role] || reg.role}</span>
                    </span>
                    <StatusBadge status={reg.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <aside className="lg:col-span-1">
          {isOwner ? (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5 text-sm text-indigo-800">
              <p className="font-semibold">This is your program.</p>
              <p className="mt-1">
                Manage registrations from your{" "}
                <Link href="/dashboard" className="underline">
                  dashboard
                </Link>
                .
              </p>
            </div>
          ) : myRegistration ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900">You&apos;re registered</h3>
              <p className="mt-1 text-sm text-slate-500">
                Serving as {PROGRAM_ROLE_LABELS[myRegistration.role] || myRegistration.role}
              </p>
              <div className="mt-3">
                <StatusBadge status={myRegistration.status} />
              </div>
              <Link
                href="/dashboard"
                className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                Manage on dashboard &rarr;
              </Link>
            </div>
          ) : !user ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm shadow-sm">
              <p className="text-slate-600">Sign in to register for this program.</p>
              <Link
                href={`/login?next=/programs/${program.id}`}
                className="mt-3 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Sign in
              </Link>
            </div>
          ) : isFull ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
              This program is at capacity.
            </div>
          ) : allowedRoles.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
              This program isn&apos;t currently looking for your type of contribution.
            </div>
          ) : (
            <RegisterPanel programId={program.id} allowedRoles={allowedRoles} />
          )}
        </aside>
      </div>
    </div>
  );
}

function InfoRow({ label, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</div>
      <div className="mt-1 text-sm text-slate-800">{children}</div>
    </div>
  );
}
