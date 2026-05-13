interface BadgeProps {
  label: string;
  value: number;
  color: "blue" | "green" | "amber";
}

export function Badge({ label, value, color }: BadgeProps) {
  const colors = {
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    green: "bg-green-50 text-green-700 border-green-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium ${colors[color]}`}
    >
      <span className="font-bold">{value}</span>
      <span className="hidden sm:inline">{label}</span>
    </span>
  );
}
