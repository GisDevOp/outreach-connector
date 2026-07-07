import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import LocationForm from "@/components/LocationForm";

export const metadata = { title: "New location — Outreach Connector" };

export default async function NewLocationPage() {
  await requireRole(ROLES.FACILITATOR);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/locations" className="text-sm font-medium text-slate-500 hover:text-slate-900">
        &larr; Back to locations
      </Link>
      <h1 className="mt-3 mb-6 text-3xl font-bold text-slate-900">New location</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <LocationForm />
      </div>
    </div>
  );
}
