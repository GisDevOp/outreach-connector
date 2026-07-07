import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ROLES,
  PROGRAM_ROLE_LABELS,
  REGISTRATION_STATUS,
  toList,
} from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import RolePills from "@/components/RolePills";
import { updateRegistrationStatus } from "@/app/actions/registrations";
import { cancelRegistration } from "@/app/actions/registrations";
import { deleteProgram } from "@/app/actions/programs";

export const metadata = { title: "Dashboard — Outreach Connector" };

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === ROLES.FACILITATOR) {
    return <FacilitatorDashboard user={user} />;
  }
  return <ParticipantDashboard user={user} />;
}

async function FacilitatorDashboard({ user }) {
  const programs = await prisma.program.findMany({
    where: { facilitatorId: user.id },
    orderBy: { startsAt: "asc" },
    include: {
      location: true,
      registrations: { include: { user: true }, orderBy: { createdAt: "asc" } },
    },
  });

  const now = new Date();
  const upcoming = programs.filter((p) => new Date(p.endsAt) >= now);
  const allRegs = programs.flatMap((p) =>
    p.registrations.map((r) => ({ ...r, program: p }))
  );
  const pending = allRegs.filter((r) => r.status === REGISTRATION_STATUS.PENDING);
  const confirmed = allRegs.filter((r) => r.status === REGISTRATION_STATUS.CONFIRMED);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Facilitator dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {user.name}. Manage your programs and coordinate everyone involved.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/locations/new"
            className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            + Location
          </Link>
          <Link
            href="/programs/new"
            className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            + Program
          </Link>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming programs" value={upcoming.length} />
        <StatCard label="Pending requests" value={pending.length} accent="amber" />
        <StatCard label="Confirmed participants" value={confirmed.length} accent="emerald" />
      </div>

      {pending.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-3 text-lg font-semibold text-slate-900">
            Registration requests ({pending.length})
          </h2>
          <div className="space-y-3">
            {pending.map((reg) => (
              <div
                key={reg.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    <Link href={`/people/${reg.user.id}`} className="hover:text-indigo-600 hover:underline">
                      {reg.user.name}
                    </Link>{" "}
                    <span className="font-normal text-slate-500">
                      wants to join as {PROGRAM_ROLE_LABELS[reg.role] || reg.role}
                    </span>
                  </p>
                  <p className="text-sm text-slate-500">
                    {reg.program.title} · {formatDateTime(reg.program.startsAt)}
                  </p>
                  {reg.message && (
                    <p className="mt-1 text-sm italic text-slate-600">&ldquo;{reg.message}&rdquo;</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <form action={updateRegistrationStatus}>
                    <input type="hidden" name="id" value={reg.id} />
                    <input type="hidden" name="status" value={REGISTRATION_STATUS.CONFIRMED} />
                    <button className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-500">
                      Confirm
                    </button>
                  </form>
                  <form action={updateRegistrationStatus}>
                    <input type="hidden" name="id" value={reg.id} />
                    <input type="hidden" name="status" value={REGISTRATION_STATUS.DECLINED} />
                    <button className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                      Decline
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Your programs</h2>
        {programs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-slate-500">You haven&apos;t scheduled any programs yet.</p>
            <Link
              href="/programs/new"
              className="mt-3 inline-block font-medium text-indigo-600 hover:text-indigo-500"
            >
              Schedule your first program
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {programs.map((program) => {
              const confirmedRegs = program.registrations.filter(
                (r) => r.status === REGISTRATION_STATUS.CONFIRMED
              );
              return (
                <div key={program.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/programs/${program.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {program.title}
                      </Link>
                      <p className="text-sm text-slate-500">
                        {formatDateTime(program.startsAt)} · {program.location.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {confirmedRegs.length} confirmed
                        {program.capacity > 0 ? ` / ${program.capacity}` : ""}
                      </span>
                      <form action={deleteProgram}>
                        <input type="hidden" name="id" value={program.id} />
                        <button className="text-sm font-medium text-rose-600 hover:text-rose-500">
                          Delete
                        </button>
                      </form>
                    </div>
                  </div>

                  <div className="mt-3">
                    <RolePills roles={toList(program.neededRoles)} labels={PROGRAM_ROLE_LABELS} />
                  </div>

                  {program.registrations.length > 0 && (
                    <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                      {program.registrations.map((reg) => (
                        <li key={reg.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                          <span className="text-slate-700">
                            <Link href={`/people/${reg.user.id}`} className="hover:text-indigo-600 hover:underline">
                              {reg.user.name}
                            </Link>
                            <span className="text-slate-400">
                              {" "}· {PROGRAM_ROLE_LABELS[reg.role] || reg.role}
                            </span>
                          </span>
                          <StatusBadge status={reg.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

async function ParticipantDashboard({ user }) {
  const registrations = await prisma.registration.findMany({
    where: { userId: user.id },
    include: { program: { include: { location: true, facilitator: true } } },
    orderBy: { program: { startsAt: "asc" } },
  });

  const now = new Date();
  const upcoming = registrations.filter((r) => new Date(r.program.endsAt) >= now);
  const confirmed = registrations.filter(
    (r) => r.status === REGISTRATION_STATUS.CONFIRMED
  );

  const skills = toList(user.skills);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Your dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {user.name}. Here are your outreach commitments.
          </p>
          {user.role === ROLES.INDIVIDUAL && skills.length > 0 && (
            <div className="mt-3">
              <RolePills roles={skills} labels={PROGRAM_ROLE_LABELS} />
            </div>
          )}
        </div>
        <Link
          href="/programs"
          className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Browse programs
        </Link>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming" value={upcoming.length} />
        <StatCard label="Confirmed" value={confirmed.length} accent="emerald" />
        <StatCard label="Total registrations" value={registrations.length} />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Your registrations</h2>
        {registrations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-slate-500">You haven&apos;t registered for any programs yet.</p>
            <Link
              href="/programs"
              className="mt-3 inline-block font-medium text-indigo-600 hover:text-indigo-500"
            >
              Find a program to join
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {registrations.map((reg) => (
              <div
                key={reg.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <Link
                    href={`/programs/${reg.program.id}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {reg.program.title}
                  </Link>
                  <p className="text-sm text-slate-500">
                    {formatDateTime(reg.program.startsAt)} · {reg.program.location.name}
                  </p>
                  <p className="text-sm text-slate-400">
                    Serving as {PROGRAM_ROLE_LABELS[reg.role] || reg.role} · Hosted by{" "}
                    {reg.program.facilitator.name}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={reg.status} />
                  <form action={cancelRegistration}>
                    <input type="hidden" name="id" value={reg.id} />
                    <button className="text-sm font-medium text-rose-600 hover:text-rose-500">
                      Withdraw
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  const accents = {
    amber: "text-amber-600",
    emerald: "text-emerald-600",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`text-3xl font-bold ${accents[accent] || "text-slate-900"}`}>{value}</div>
      <div className="mt-1 text-sm text-slate-500">{label}</div>
    </div>
  );
}
