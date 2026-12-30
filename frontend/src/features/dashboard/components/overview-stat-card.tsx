import type { LucideIcon } from "lucide-react";

interface OverviewStatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  iconClassName?: string;
  formatValue?: (value: number) => string;
}

export function OverviewStatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName = "bg-gray-100 text-gray-600",
  formatValue,
}: OverviewStatCardProps) {
  const displayedValue = formatValue
    ? formatValue(value)
    : value.toLocaleString("id-ID");

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className={`rounded-lg p-2 ${iconClassName}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold text-gray-900">
        {displayedValue}
      </p>

      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
}
