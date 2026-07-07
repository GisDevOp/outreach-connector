import Link from "next/link";
import { PROGRAM_ROLE_LABELS, toList } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import RolePills from "@/components/RolePills";

export default function ProgramCard({ program }) {
  const confirmed = program.confirmedCount ?? 0;
  const spotsLabel =
    program.capacity > 0 ? `${confirmed} / ${program.capacity} filled` : `${confirmed} confirmed`;
  const isFull = program.capacity > 0 && confirmed >= program.capacity;

  return (
    <Link
      href={`/programs/${program.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-900">{program.title}</h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            isFull ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"
          }`}
        >
          {isFull ? "Full" : spotsLabel}
        </span>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        {formatDateTime(program.startsAt)}
      </p>
      <p className="text-sm text-slate-500">
        {program.location?.name}
        {program.location?.city ? ` · ${program.location.city}` : ""}
      </p>
      {program.description && (
        <p className="mt-3 line-clamp-2 text-sm text-slate-600">{program.description}</p>
      )}
      <div className="mt-4">
        <RolePills roles={toList(program.neededRoles)} labels={PROGRAM_ROLE_LABELS} />
      </div>
    </Link>
  );
}
