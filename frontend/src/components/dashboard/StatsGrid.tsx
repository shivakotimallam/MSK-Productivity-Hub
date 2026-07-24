import DashboardCard from "./DashboardCard";
import {
  CheckSquare,
  Flame,
  TrendingUp,
} from "lucide-react";

type StatsGridProps = {
  stats: {
    todayTasks: number;
    streak: number;
    completionRate: number;
    liveStreakData?: any;
  };
};

function StatsGrid({ stats }: StatsGridProps) {
  const getStreakMessage = () => {
    if (!stats.liveStreakData) return `${stats.streak} Days`;
    
    const { isAtRisk, willMaintainStreak, hasNoTasks } = stats.liveStreakData;
    
    if (hasNoTasks) {
      return "No Tasks";
    }
    
    if (willMaintainStreak) {
      return `${stats.streak} Days 🔥`;
    }
    
    if (isAtRisk) {
      return `${stats.streak} Days`;
    }
    
    return `${stats.streak} Days`;
  };

  const getStreakColor = () => {
    if (!stats.liveStreakData) return "bg-gradient-to-r from-orange-500 to-red-500";
    
    const { isAtRisk, willMaintainStreak, hasNoTasks } = stats.liveStreakData;
    
    if (hasNoTasks) return "bg-gradient-to-r from-gray-400 to-gray-500";
    
    if (willMaintainStreak) return "bg-gradient-to-r from-green-500 to-emerald-600";
    
    if (isAtRisk) return "bg-gradient-to-r from-orange-500 to-red-500";
    
    return "bg-gradient-to-r from-orange-500 to-red-500";
  };

  const getStreakIcon = () => {
    return <Flame size={32} />;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <DashboardCard
        title="Today's Tasks"
        value={stats.todayTasks.toString()}
        color="bg-gradient-to-r from-blue-500 to-blue-700"
        icon={<CheckSquare size={32} />}
      />

      <DashboardCard
        title="Current Streak"
        value={getStreakMessage()}
        color={getStreakColor()}
        icon={getStreakIcon()}
      />

      <DashboardCard
        title="Productivity"
        value={`${stats.completionRate}%`}
        color="bg-gradient-to-r from-purple-500 to-indigo-600"
        icon={<TrendingUp size={32} />}
      />
      
      {stats.liveStreakData && stats.liveStreakData.message && (
        <div className="md:col-span-3 bg-white rounded-2xl shadow-lg p-3 border-l-4 border-blue-500">
          <p className="text-xs text-gray-500">
            {stats.liveStreakData.message}
          </p>
        </div>
      )}
    </div>
  );
}

export default StatsGrid;