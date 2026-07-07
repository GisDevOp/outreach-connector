import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  PROGRAM_ROLES,
  PROGRAM_ROLE_LABELS,
  REGISTRATION_STATUS,
  ROLES,
} from "@/lib/constants";
import ProgramCard from "@/components/ProgramCard";

export const metadata = { title: "Programs — Outreach Connector" };

export default async function ProgramsPage({ searchParams }) {
  const sp = await searchParams;
  const roleFilter =
    typeof sp?.role === "string" && Object.values(PROGRAM_ROLES).includes(sp.role)
      ? sp.role
      : null;

  const user = await getCurrentUser();

  const where = { endsAt: { gte: new Date() } };
  if (roleFilter) where.neededRoles = { contains: roleFilter };

  const programsRaw = await prisma.program.findMany({
    where,
    orderBy: { startsAt: "asc" },
    include: {
      location: true,
      registrations: { select: { status: true } },
    },
  });

  const programs = programsRaw.map((p) => ({
    ...p,
    confirmedCount: p.registrations.filter(
      (r) => r.status === REGISTRATION_STATUS.CONFIRMED
    ).length,
  }));

  const filters = [{ value: null, label: "All" }].concat(
    Object.values(PROGRAM_ROLES).map((r) => ({ value: r, label: PROGRAM_ROLE_LABELS[r] }))
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Outreach programs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover upcoming programs and register to serve.
          </p>
        </div>
        {user?.role === ROLES.FACILITATOR && (
          <Link
            href="/programs/new"
            className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            + New program
          </Link>
        )}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = f.value === roleFilter;
          const href = f.value ? `/programs?role=${f.value}` : "/programs";
          return (
            <Link
              key={f.label}
              href={href}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {programs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          No upcoming programs{roleFilter ? " for this role" : ""} right now. Check back soon.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      )}
    </div>
  );
}
