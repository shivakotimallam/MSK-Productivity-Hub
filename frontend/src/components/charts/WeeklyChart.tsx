import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useEffect, useState } from "react";
import { userService } from "../../services/user.service";

type WeeklyChartProps = {
  tasks: any[];
};

function WeeklyChart({ tasks }: WeeklyChartProps) {
  const [streakHistory, setStreakHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStreakHistory = async () => {
      try {
        const history = await userService.getStreakHistory();
        setStreakHistory(history);
      } catch (error) {
        console.error("Failed to fetch streak history");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStreakHistory();
  }, []);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  const today = new Date();
  const weekData = days.map((day, index) => {
    const date = new Date(today);
    const diff = today.getDay() - index;
    date.setDate(today.getDate() - diff);
    const dateString = date.toISOString().split('T')[0];
    
    // Try to get completion rate from streak history first
    const historyEntry = streakHistory.find((entry: any) => 
      entry.date === dateString
    );
    
    if (historyEntry) {
      return { 
        day, 
        progress: historyEntry.completionRate || 0,
        completed: historyEntry.completedTasks || 0,
        total: historyEntry.totalTasks || 0
      };
    }
    
    // Fallback to current tasks if no history
    const dayTasks = tasks.filter((task) => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate).toDateString();
      return taskDate === date.toDateString();
    });
    
    const completed = dayTasks.filter((t) => t.status === "COMPLETED").length;
    const progress = dayTasks.length > 0 ? Math.round((completed / dayTasks.length) * 100) : 0;
    
    return { 
      day, 
      progress,
      completed,
      total: dayTasks.length
    };
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-6">Weekly Productivity</h2>
        <div className="h-80 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6">
        Weekly Productivity
      </h2>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={weekData}>
            <XAxis dataKey="day" />
            <YAxis domain={[0, 100]} />
            <Tooltip 
              formatter={(value: any, name: string) => {
                if (name === 'progress') {
                  return [`${value}%`, 'Completion Rate'];
                }
                return [value, name];
              }}
            />

            <Line
              type="monotone"
              dataKey="progress"
              stroke="#2563eb"
              strokeWidth={4}
              name="progress"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default WeeklyChart;