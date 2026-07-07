import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/constants";
import ProgramForm from "@/components/ProgramForm";

export const metadata = { title: "New program — Outreach Connector" };

export default async function NewProgramPage({ searchParams }) {
  const user = await requireRole(ROLES.FACILITATOR);
  const sp = await searchParams;
  const defaultLocationId = typeof sp?.locationId === "string" ? sp.locationId : "";

  const locations = await prisma.location.findMany({
    where: { facilitatorId: user.id },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/dashboard" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        &larr; Back to dashboard
      </Link>
      <h1 className="mt-3 mb-6 text-3xl font-bold text-slate-900">Schedule a program</h1>

      {locations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-600">You need a location before scheduling a program.</p>
          <Link
            href="/locations/new"
            className="mt-3 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Add a location
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <ProgramForm locations={locations} defaultLocationId={defaultLocationId} />
        </div>
      )}
    </div>
  );
}
