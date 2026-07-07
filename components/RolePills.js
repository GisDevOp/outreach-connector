export default function RolePills({ roles, labels }) {
  if (!roles || roles.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {roles.map((r) => (
        <span
          key={r}
          className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/10"
        >
          {labels?.[r] || r}
        </span>
      ))}
    </div>
  );
}
