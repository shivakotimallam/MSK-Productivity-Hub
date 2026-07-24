import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, CheckCircle, Clock, Target, Calendar, Award } from "lucide-react";
import { taskService } from "../services/task.service";
import { habitService } from "../services/habit.service";
import { eventService } from "../services/event.service";
import type { Task } from "../services/task.service";
import type { Habit } from "../services/habit.service";
import type { CalendarEvent } from "../services/event.service";

export default function Analytics() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksData, habitsData, eventsData] = await Promise.all([
          taskService.getTodayTasks(),
          habitService.getAllHabits(),
          eventService.getAllEvents(),
        ]);
        setTasks(tasksData as any);
        setHabits(habitsData);
        setEvents(eventsData);
      } catch (error) {
        console.error("Failed to fetch analytics data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const completedTasks = tasks.filter((t) => t.status === "COMPLETED").length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const thisWeekEvents = events.filter((e) => {
    const eventDate = new Date(e.startDate);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    return eventDate >= weekAgo && eventDate <= today;
  }).length;

  const activeHabits = habits.length;

  const stats = [
    {
      title: "Total Tasks",
      value: totalTasks,
      icon: CheckCircle,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      title: "Completion Rate",
      value: `${completionRate}%`,
      icon: TrendingUp,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      title: "Active Habits",
      value: activeHabits,
      icon: Target,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
    {
      title: "This Week Events",
      value: thisWeekEvents,
      icon: Calendar,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      textColor: "text-orange-600",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <motion.div
          variants={itemVariants}
          className="flex items-center gap-3 mb-8"
        >
          <BarChart3 size={32} className="text-blue-600" />
          <h1 className="text-4xl font-bold">Analytics</h1>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white rounded-2xl shadow-lg p-6 cursor-pointer transition-all duration-300 hover:shadow-xl"
            >
              <div className={`${stat.bgColor} w-14 h-14 rounded-xl flex items-center justify-center mb-4`}>
                <stat.icon size={28} className={stat.textColor} />
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-2">{stat.title}</h3>
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 + 0.3, type: "spring", stiffness: 200 }}
                className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}
              >
                {stat.value}
              </motion.p>
            </motion.div>
          ))}
        </motion.div>

        {/* Task Completion Chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Award className="text-blue-600" size={24} />
            Task Completion Overview
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 font-medium">Completed</span>
              <span className="text-green-600 font-bold">{completedTasks}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full"
              />
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 font-medium">Pending</span>
              <span className="text-orange-600 font-bold">{totalTasks - completedTasks}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${100 - completionRate}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                className="bg-gradient-to-r from-orange-400 to-orange-600 h-4 rounded-full"
              />
            </div>
          </div>
        </motion.div>

        {/* Activity Summary */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Clock className="text-purple-600" size={24} />
            Activity Summary
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl"
            >
              <div className="text-4xl font-bold text-blue-600 mb-2">{tasks.length}</div>
              <div className="text-gray-600">Total Tasks</div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl"
            >
              <div className="text-4xl font-bold text-purple-600 mb-2">{habits.length}</div>
              <div className="text-gray-600">Habits Tracked</div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl"
            >
              <div className="text-4xl font-bold text-green-600 mb-2">{events.length}</div>
              <div className="text-gray-600">Events Scheduled</div>
            </motion.div>
          </div>
        </motion.div>

        {/* Motivational Message */}
        <motion.div
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-lg p-8 text-white"
        >
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="text-5xl"
            >
              🎯
            </motion.div>
            <div>
              <h3 className="text-2xl font-bold mb-2">Consistency is the key to success</h3>
              <p className="text-blue-100">
                You're making progress on {activeHabits} habits and have completed {completionRate}% of your tasks.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
