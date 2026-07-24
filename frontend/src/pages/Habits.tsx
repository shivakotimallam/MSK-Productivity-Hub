import { useEffect, useState } from "react";
import { Flame, Plus, Loader2, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { habitService, type Habit } from "../services/habit.service";
import toast from "react-hot-toast";

export default function Habits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitName, setHabitName] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchHabits = async () => {
    try {
      const data = await habitService.getAllHabits();
      setHabits(data);
    } catch (error) {
      toast.error("Failed to fetch habits");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const totalStreak = habits.reduce((sum, habit) => sum + habit.streak, 0);

  const addHabit = async () => {
    if (!habitName.trim()) return;

    try {
      await habitService.createHabit({ title: habitName });
      await fetchHabits();
      setHabitName("");
      toast.success("Habit created successfully");
    } catch (error) {
      toast.error("Failed to create habit");
    }
  };

  const toggleHabit = async (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;

    const today = new Date().toISOString().split("T")[0];
    const todayLog = habit.logs.find((log) => log.date.split("T")[0] === today);
    const isCompletedToday = todayLog?.completed || false;

    try {
      await habitService.toggleHabit(id, today, !isCompletedToday);
      await fetchHabits();
      toast.success("Habit updated successfully");
    } catch (error) {
      toast.error("Failed to update habit");
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      await habitService.deleteHabit(id);
      await fetchHabits();
      toast.success("Habit deleted successfully");
    } catch (error) {
      toast.error("Failed to delete habit");
    }
  };

  const isCompletedToday = (habit: Habit) => {
    const today = new Date().toISOString().split("T")[0];
    return habit.logs.some((log) => log.date.split("T")[0] === today && log.completed);
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Habit Tracker</h1>
        <div className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 px-4 py-2 rounded-xl text-white">
          <Flame size={20} />
          <span className="font-bold">{totalStreak} Total Streak</span>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-5 mb-8 flex gap-4">
        <input
          value={habitName}
          onChange={(e) => setHabitName(e.target.value)}
          placeholder="New Habit..."
          className="flex-1 border rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          onKeyPress={(e) => e.key === "Enter" && addHabit()}
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={addHabit}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 rounded-lg flex items-center gap-2 hover:shadow-lg transition"
        >
          <Plus size={18} />
          Add
        </motion.button>
      </div>

      <div className="space-y-4">
        {habits.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-xl">No habits found</p>
            <p className="text-sm mt-2">Create a new habit to start tracking</p>
          </div>
        ) : (
          habits.map((habit) => (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow p-5 flex justify-between items-center hover:shadow-lg transition"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2
                    className={`text-xl font-semibold ${
                      isCompletedToday(habit) ? "line-through text-gray-400" : ""
                    }`}
                  >
                    {habit.title}
                  </h2>
                  <span className="flex items-center gap-1 text-orange-600 font-medium">
                    <Flame size={16} />
                    {habit.streak} day streak
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <Calendar size={14} />
                  <span>{habit.logs.length} completions total</span>
                </div>
              </div>

              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleHabit(habit.id)}
                  className={`px-4 py-2 rounded-lg text-white transition ${
                    isCompletedToday(habit) ? "bg-yellow-600 hover:bg-yellow-700" : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {isCompletedToday(habit) ? "Undo" : "Done"}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => deleteHabit(habit.id)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}