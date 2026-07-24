import { ReactNode } from "react";

type DashboardCardProps = {
  title: string;
  value: string;
  icon: ReactNode;
  color: string;
};

function DashboardCard({
  title,
  value,
  icon,
  color,
}: DashboardCardProps) {
  return (
    <div
      className={`
        ${color}
        rounded-3xl
        p-6
        shadow-lg
        text-white
        transition-all
        duration-300
        hover:scale-105
        hover:shadow-2xl
        cursor-pointer
      `}
    >
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm opacity-80">
            {title}
          </p>

          <h2 className="text-4xl font-bold mt-3">
            {value}
          </h2>
        </div>

        <div className="bg-white/20 p-4 rounded-2xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default DashboardCard;