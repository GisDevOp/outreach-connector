import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/constants";
import { deleteLocation } from "@/app/actions/locations";

export const metadata = { title: "Locations — Outreach Connector" };

export default async function LocationsPage() {
  const user = await requireRole(ROLES.FACILITATOR);

  const locations = await prisma.location.findMany({
    where: { facilitatorId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { programs: true } } },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Locations</h1>
          <p className="mt-1 text-sm text-slate-500">
            Venues where you run outreach programs.
          </p>
        </div>
        <Link
          href="/locations/new"
          className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          + New location
        </Link>
      </div>

      {locations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-500">No locations yet.</p>
          <Link
            href="/locations/new"
            className="mt-3 inline-block font-medium text-indigo-600 hover:text-indigo-500"
          >
            Add your first location
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {locations.map((loc) => (
            <div key={loc.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-900">{loc.name}</h2>
                  {(loc.address || loc.city) && (
                    <p className="text-sm text-slate-500">
                      {[loc.address, loc.city].filter(Boolean).join(", ")}
                    </p>
                  )}
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {loc._count.programs} program{loc._count.programs === 1 ? "" : "s"}
                </span>
              </div>
              {loc.notes && <p className="mt-3 text-sm text-slate-600">{loc.notes}</p>}
              <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3">
                <Link
                  href={`/programs/new?locationId=${loc.id}`}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                >
                  Schedule a program
                </Link>
                {loc._count.programs === 0 && (
                  <form action={deleteLocation}>
                    <input type="hidden" name="id" value={loc.id} />
                    <button
                      type="submit"
                      className="text-sm font-medium text-rose-600 hover:text-rose-500"
                    >
                      Delete
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
