import { STATUS_LABELS, STATUS_STYLES } from "@/lib/constants";

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || "bg-slate-100 text-slate-700 ring-slate-600/20";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
