import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import StatsGrid from "../components/dashboard/StatsGrid";
import TasksPanel from "../components/tasks/TasksPanel";
import WeeklyChart from "../components/charts/WeeklyChart";
import EventsPanel from "../components/dashboard/EventsPanel";
import { taskService } from "../services/task.service";
import { habitService } from "../services/habit.service";
import { eventService } from "../services/event.service";
import { userService } from "../services/user.service";
import api from "../services/api";
import type { Task } from "../services/task.service";
import type { Habit } from "../services/habit.service";
import type { CalendarEvent } from "../services/event.service";

export default function Dashboard() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [userStreak, setUserStreak] = useState(0);
  const [liveStreakData, setLiveStreakData] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [tasksData, habitsData, eventsData, streakResponse, liveStreakResponse] = await Promise.all([
        taskService.getTodayTasks(),
        habitService.getAllHabits(),
        eventService.getAllEvents(),
        api.get("/user/streak"),
        userService.getLiveStreak(),
      ]);
      setTasks(tasksData as any);
      setHabits(habitsData);
      setEvents(eventsData);
      setUserStreak(streakResponse.data.data.streak);
      setLiveStreakData(liveStreakResponse);
      
      // Calculate initial stats
      const todayTasks = tasksData.filter((task: any) => {
        if (!task.dueDate) return false;
        const taskDate = new Date(task.dueDate).toDateString();
        const today = new Date().toDateString();
        return taskDate === today;
      });
      
      const completedTodayTasks = todayTasks.filter((task: any) => task.status === "COMPLETED").length;
      const totalTodayTasks = todayTasks.length;
      const completionRate = totalTodayTasks > 0 ? Math.round((completedTodayTasks / totalTodayTasks) * 100) : 0;
      
      setStats({
        todayTasks: todayTasks.length,
        streak: streakResponse.data.data.streak,
        completionRate,
        liveStreakData: liveStreakResponse,
      });
    } catch (error) {
      console.error("Failed to fetch dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  const refreshLiveStreak = async () => {
    try {
      const liveStreakResponse = await userService.getLiveStreak();
      setLiveStreakData(liveStreakResponse);
    } catch (error) {
      console.error("Failed to refresh live streak");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const handleSearchEvent = (e: CustomEvent) => {
      setSearchQuery(e.detail);
    };

    window.addEventListener('search', handleSearchEvent as EventListener);
    return () => {
      window.removeEventListener('search', handleSearchEvent as EventListener);
    };
  }, []);

  const todayTasks = tasks.filter((task) => {
    if (!task.dueDate) return false;
    const taskDate = new Date(task.dueDate).toDateString();
    const today = new Date().toDateString();
    return taskDate === today;
  });

  const filteredTasks = searchQuery
    ? todayTasks.filter((task) =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : todayTasks;

  // Sort tasks by priority (HIGH first, then MEDIUM, then LOW)
  const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const completedTodayTasks = todayTasks.filter((task) => task.status === "COMPLETED").length;
  const totalTodayTasks = todayTasks.length;
  const completionRate = totalTodayTasks > 0 ? Math.round((completedTodayTasks / totalTodayTasks) * 100) : 0;

  // Update stats when tasks or liveStreakData changes
  useEffect(() => {
    setStats({
      todayTasks: todayTasks.length,
      streak: userStreak,
      completionRate,
      liveStreakData,
    });
  }, [tasks, userStreak, liveStreakData]);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <StatsGrid stats={stats} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <TasksPanel tasks={sortedTasks} />
        </div>

        <div>
          <WeeklyChart tasks={tasks} />
        </div>
      </div>

      <EventsPanel events={events} />
    </div>
  );
}