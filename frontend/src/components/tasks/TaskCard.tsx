import { Clock, Flag } from "lucide-react";

type TaskCardProps = {
  title: string;
  time: string;
  priority: "High" | "Medium" | "Low";
};

function TaskCard({ title, time, priority }: TaskCardProps) {
  const priorityColor = {
    High: "bg-red-100 text-red-600",
    Medium: "bg-yellow-100 text-yellow-700",
    Low: "bg-green-100 text-green-700",
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow hover:shadow-lg transition-all duration-300">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-lg">{title}</h3>

          <div className="flex items-center gap-2 text-gray-500 mt-3">
            <Clock size={16} />
            <span>{time}</span>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${priorityColor[priority]}`}
        >
          <Flag size={14} className="inline mr-1" />
          {priority}
        </span>
      </div>
    </div>
  );
}

export default TaskCard;