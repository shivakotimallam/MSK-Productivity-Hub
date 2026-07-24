import { CheckCircle, Calendar, TrendingUp } from "lucide-react";

type CalendarStatsProps = {
  completedTasks: number;
  pendingTasks: number;
  todayEvents: number;
  totalEvents: number;
  productivity: number;
};

export default function CalendarStats({
  completedTasks,
  pendingTasks,
  todayEvents,
  totalEvents,
  productivity,
}: CalendarStatsProps) {
  const circumference = 2 * Math.PI * 40;
  const progress = (productivity / 100) * circumference;
  const trendIcon = productivity >= 70 ? "↑" : productivity >= 50 ? "→" : "↓";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      {/* Tasks Card */}
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-5 border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="text-green-600" size={20} />
            </div>
            <h3 className="font-semibold text-gray-700">Tasks</h3>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <span className="text-2xl sm:text-3xl font-bold text-gray-900">{completedTasks}</span>
            <span className="text-sm text-gray-500">completed</span>
          </div>
          <div className="text-sm text-gray-500">
            Pending: <span className="font-medium text-gray-700">{pendingTasks}</span>
          </div>
        </div>
      </div>

      {/* Events Card */}
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-5 border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="text-blue-600" size={20} />
            </div>
            <h3 className="font-semibold text-gray-700">Events</h3>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <span className="text-2xl sm:text-3xl font-bold text-gray-900">{todayEvents}</span>
            <span className="text-sm text-gray-500">today</span>
          </div>
          <div className="text-sm text-gray-500">
            Total: <span className="font-medium text-gray-700">{totalEvents} this month</span>
          </div>
        </div>
      </div>

      {/* Productivity Card */}
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-5 border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="text-purple-600" size={20} />
            </div>
            <h3 className="font-semibold text-gray-700">Productivity</h3>
          </div>
          <span className="text-2xl font-bold text-gray-900">{trendIcon}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20">
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="40"
                stroke="#e5e7eb"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="40"
                cy="40"
                r="40"
                stroke="#8b5cf6"
                strokeWidth="8"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - progress}
                strokeLinecap="round"
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold text-gray-900">{productivity}%</span>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            Monthly<br />productivity
          </div>
        </div>
      </div>
    </div>
  );
}
