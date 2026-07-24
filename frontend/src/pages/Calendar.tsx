import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Plus,
  Loader2,
  X,
  AlarmClock,
} from "lucide-react";
import { motion } from "framer-motion";
import { eventService, type CalendarEvent } from "../services/event.service";
import { taskService, type Task } from "../services/task.service";
import CalendarStats from "../components/calendar/CalendarStats";
import DayDetailsSidebar from "../components/calendar/DayDetailsSidebar";
import { getCategoryColor } from "../utils/eventColors";
import { generateRecurringEvents } from "../utils/recurringEvents";
import toast from "react-hot-toast";

export default function Calendar() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [filterPriority, setFilterPriority] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    time: "",
    category: "PERSONAL",
    priority: "MEDIUM",
    recurrence: "NONE",
    reminder: "",
    notes: "",
  });
  const [isTimeModalOpen, setIsTimeModalOpen] = useState(false);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  // Calculate statistics
  const currentMonthTasks = tasks.filter((task) => {
    if (!task.dueDate) return false;
    const taskDate = new Date(task.dueDate);
    return taskDate.getMonth() === month && taskDate.getFullYear() === year;
  });

  const completedTasks = currentMonthTasks.filter((task) => task.status === "COMPLETED").length;
  const pendingTasks = currentMonthTasks.filter((task) => task.status !== "COMPLETED").length;

  const todayDate = new Date();
  const todayEvents = events.filter((event) => {
    const eventDate = new Date(event.startDate);
    return (
      eventDate.getDate() === todayDate.getDate() &&
      eventDate.getMonth() === todayDate.getMonth() &&
      eventDate.getFullYear() === todayDate.getFullYear()
    );
  }).length;

  const monthEvents = events.filter((event) => {
    const eventDate = new Date(event.startDate);
    return eventDate.getMonth() === month && eventDate.getFullYear() === year;
  }).length;

  const productivity = currentMonthTasks.length > 0 
    ? Math.round((completedTasks / currentMonthTasks.length) * 100) 
    : 0;

  // Filter events based on category, priority, and search query
  const filteredEvents = events.filter((event) => {
    const matchesCategory = filterCategory === "ALL" || event.category === filterCategory;
    const matchesPriority = filterPriority === "ALL" || event.priority === filterPriority;
    const matchesSearch = searchQuery === "" || event.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesPriority && matchesSearch;
  });

  const fetchEvents = async () => {
    try {
      const [eventsData, tasksData] = await Promise.all([
        eventService.getAllEvents(),
        taskService.getTasksForDateRange(
          new Date(year, month, 1).toISOString().split('T')[0],
          new Date(year, month + 1, 0).toISOString().split('T')[0]
        ),
      ]);
      setEvents(eventsData);
      // Convert tasks object to array
      const tasksArray = Object.values(tasksData).flat();
      setTasks(tasksArray as any);
    } catch (error) {
      toast.error("Failed to fetch data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [month, year]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        handleAddEventClick();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  const getEventsForDay = (day: number) => {
    return filteredEvents.filter((event) => {
      const eventDate = new Date(event.startDate);
      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() === month &&
        eventDate.getFullYear() === year
      );
    });
  };

  const getTasksForDay = (day: number) => {
    return tasks.filter((task) => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return (
        taskDate.getDate() === day &&
        taskDate.getMonth() === month &&
        taskDate.getFullYear() === year
      );
    });
  };

  const isDayCompleted = (day: number) => {
    const dayTasks = getTasksForDay(day);
    if (dayTasks.length === 0) return false;
    return dayTasks.every((task) => task.status === "COMPLETED");
  };

  const previousMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const handleDateClick = (day: number) => {
    const date = new Date(year, month, day);
    setSelectedDate(date);
    setIsSidebarOpen(true);
  };

  const handleDateDoubleClick = (day: number) => {
    const date = new Date(year, month, day);
    const formattedDate = date.toISOString().split("T")[0];
    setEventForm({
      title: "",
      description: "",
      startDate: formattedDate,
      endDate: formattedDate,
      time: "",
      category: "PERSONAL",
      priority: "MEDIUM",
      recurrence: "NONE",
      reminder: "",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const handleEditEvent = (_event: CalendarEvent) => {
    // TODO: Implement edit event modal
    toast("Edit event functionality coming soon");
  };

  const handleDuplicateEvent = async (event: CalendarEvent) => {
    try {
      await eventService.createEvent({
        title: event.title + " (Copy)",
        description: event.description || "",
        startDate: event.startDate,
        endDate: event.endDate,
        time: event.time || "",
        category: event.category,
        priority: event.priority,
        recurrence: event.recurrence,
        reminder: event.reminder || "",
        notes: event.notes || "",
      });
      await fetchEvents();
      toast.success("Event duplicated successfully");
    } catch (error) {
      toast.error("Failed to duplicate event");
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      const task = tasks.find((t) => t.taskId === taskId);
      if (task) {
        if (task.status === "COMPLETED") {
          await taskService.uncompleteTask(taskId);
        } else {
          await taskService.completeTask(taskId);
        }
        await fetchEvents();
      }
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  const handleEditTask = (_task: Task) => {
    // TODO: Implement edit task modal
    toast("Edit task functionality coming soon");
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await taskService.deleteTask(taskId);
      await fetchEvents();
      toast.success("Task deleted successfully");
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };

  const handleAddEventClick = () => {
    const todayFormatted = new Date().toISOString().split("T")[0];
    setEventForm({
      title: "",
      description: "",
      startDate: todayFormatted,
      endDate: todayFormatted,
      time: "",
      category: "PERSONAL",
      priority: "MEDIUM",
      recurrence: "NONE",
      reminder: "",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const handleSubmitEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Handle recurring events
      if (eventForm.recurrence !== "NONE" && eventForm.startDate && eventForm.endDate) {
        const startDate = new Date(eventForm.startDate);
        const endDate = new Date(eventForm.endDate);
        const recurringEvents = generateRecurringEvents(
          {
            ...eventForm,
            id: "", // Will be generated by backend
            createdAt: new Date().toISOString(),
            updatedAt: null,
            userId: "", // Will be set by backend
          } as CalendarEvent,
          startDate,
          endDate
        );

        // Create all recurring events
        for (const event of recurringEvents) {
          await eventService.createEvent(event);
        }
      } else {
        // Single event
        await eventService.createEvent(eventForm);
      }

      await fetchEvents();
      setIsModalOpen(false);
      setEventForm({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        time: "",
        category: "PERSONAL",
        priority: "MEDIUM",
        recurrence: "NONE",
        reminder: "",
        notes: "",
      });
      toast.success("Event created successfully");
    } catch (error) {
      toast.error("Failed to create event");
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      await eventService.deleteEvent(eventId);
      await fetchEvents();
      toast.success("Event deleted successfully");
    } catch (error) {
      toast.error("Failed to delete event");
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <CalendarStats
        completedTasks={completedTasks}
        pendingTasks={pendingTasks}
        todayEvents={todayEvents}
        totalEvents={monthEvents}
        productivity={productivity}
      />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
        <div className="flex items-center gap-3">
          <CalendarDays size={34} />
          <div>
            <h1 className="text-2xl sm:text-4xl font-bold">Calendar</h1>
            <p className="text-gray-500 text-sm">Manage your schedule</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="flex bg-gray-100 rounded-lg p-1 w-full sm:w-auto">
            {(["month", "week", "day"] as const).map((viewOption) => (
              <button
                key={viewOption}
                onClick={() => setView(viewOption)}
                className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition ${
                  view === viewOption
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {viewOption.charAt(0).toUpperCase() + viewOption.slice(1)}
              </button>
            ))}
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddEventClick}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-5 py-3 rounded-xl flex items-center justify-center gap-2 hover:shadow-lg transition w-full sm:w-auto"
          >
            <Plus />
            Add Event
          </motion.button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow p-4 sm:p-6">
        {/* Filter Bar */}
        <div className="flex flex-wrap gap-3 sm:gap-4 mb-6 p-3 sm:p-4 bg-gray-50 rounded-xl">
          <div className="flex-1 min-w-[150px] sm:min-w-[200px]">
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border rounded-lg px-3 sm:px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border rounded-lg px-3 sm:px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="STUDY">🔵 Study</option>
            <option value="PERSONAL">🟢 Personal</option>
            <option value="IMPORTANT">🔴 Important</option>
            <option value="MEETING">🟣 Meeting</option>
            <option value="GYM">🟠 Gym</option>
            <option value="REMINDER">🟡 Reminder</option>
            <option value="EXAM">⚫ Exam</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="border rounded-lg px-3 sm:px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        {view === "month" && (
          <>
            <div className="flex justify-between items-center mb-6">
              <button
                onClick={previousMonth}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <ChevronLeft />
              </button>
              <h2 className="text-xl sm:text-2xl font-bold">
                {monthNames[month]} {year}
              </h2>
              <button
                onClick={nextMonth}
                className="p-2 rounded-lg hover:bg-gray-100 transition"
              >
                <ChevronRight />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-3 mb-3">
              {days.map((day) => (
                <div key={day} className="font-bold text-center py-2 text-xs sm:text-sm">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-3">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}

              {Array.from({ length: totalDays }).map((_, i) => {
                const day = i + 1;
                const dayEvents = getEventsForDay(day);
                const dayTasks = getTasksForDay(day);
                const completedDayTasks = dayTasks.filter((task) => task.status === "COMPLETED").length;
                const isToday =
                  day === today.getDate() &&
                  month === today.getMonth() &&
                  year === today.getFullYear();
                const dayCompleted = isDayCompleted(day);

                return (
                  <motion.div
                    key={day}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleDateClick(day)}
                    onDoubleClick={() => handleDateDoubleClick(day)}
                    className={`h-24 sm:h-28 rounded-xl border p-2 cursor-pointer transition hover:bg-blue-50 ${
                      isToday ? "bg-blue-100 border-blue-500 shadow-md" : ""
                    } ${dayCompleted ? "bg-green-50 border-green-300" : ""}`}
                  >
                    <div className="font-semibold mb-1 flex justify-between items-center text-sm">
                      <span>{day}</span>
                      {dayCompleted && <span className="text-green-500 text-xs">✓</span>}
                    </div>
                    
                    {/* Tasks indicator */}
                    {dayTasks.length > 0 && (
                      <div className="text-xs text-gray-600 mb-1">
                        ✅ {completedDayTasks}/{dayTasks.length}
                      </div>
                    )}

                    {/* Events */}
                    <div className="space-y-1">
                      {dayEvents.slice(0, 2).map((event) => {
                        const color = getCategoryColor(event.category);
                        return (
                          <div
                            key={event.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEvent(event.id);
                            }}
                            className={`text-xs ${color.bg} ${color.text} px-1 py-0.5 rounded truncate hover:bg-red-500 transition cursor-pointer`}
                          >
                            {event.title}
                          </div>
                        );
                      })}
                      {dayEvents.length > 2 && (
                        <div className="text-xs text-gray-500">
                          +{dayEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}

        {view === "week" && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-xl">Week View</p>
            <p className="text-sm mt-2">Coming soon</p>
          </div>
        )}

        {view === "day" && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-xl">Day View</p>
            <p className="text-sm mt-2">Coming soon</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-[500px] rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-2xl font-bold">Add New Event</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmitEvent} className="p-5 space-y-5">
              <input
                placeholder="Event Title"
                value={eventForm.title}
                onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                required
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />

              <textarea
                placeholder="Description"
                value={eventForm.description}
                onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                rows={4}
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={eventForm.startDate}
                    onChange={(e) => setEventForm({ ...eventForm, startDate: e.target.value })}
                    required
                    className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={eventForm.endDate}
                    onChange={(e) => setEventForm({ ...eventForm, endDate: e.target.value })}
                    required
                    className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => setIsTimeModalOpen(true)}
                  className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none flex items-center gap-2 hover:bg-gray-50 transition"
                >
                  <AlarmClock size={20} className="text-gray-500" />
                  <span className="text-gray-700">{eventForm.time || "Set time"}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="STUDY">🔵 Study</option>
                    <option value="PERSONAL">🟢 Personal</option>
                    <option value="IMPORTANT">🔴 Important</option>
                    <option value="MEETING">🟣 Meeting</option>
                    <option value="GYM">🟠 Gym</option>
                    <option value="REMINDER">🟡 Reminder</option>
                    <option value="EXAM">⚫ Exam</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={eventForm.priority}
                    onChange={(e) => setEventForm({ ...eventForm, priority: e.target.value })}
                    className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recurrence
                  </label>
                  <select
                    value={eventForm.recurrence}
                    onChange={(e) => setEventForm({ ...eventForm, recurrence: e.target.value })}
                    className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="NONE">None</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                    <option value="YEARLY">Yearly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reminder
                  </label>
                  <input
                    type="text"
                    value={eventForm.reminder}
                    onChange={(e) => setEventForm({ ...eventForm, reminder: e.target.value })}
                    placeholder="e.g., 1 hour before"
                    className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={eventForm.notes}
                  onChange={(e) => setEventForm({ ...eventForm, notes: e.target.value })}
                  rows={3}
                  placeholder="Additional notes..."
                  className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              <div className="p-5 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2 rounded-xl border hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg transition"
                >
                  Save Event
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {isTimeModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-[400px] rounded-2xl shadow-xl"
          >
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-2xl font-bold">Set Time</h2>
              <button
                onClick={() => setIsTimeModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X />
              </button>
            </div>

            <div className="p-5">
              <input
                type="time"
                value={eventForm.time}
                onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-lg"
              />
            </div>

            <div className="p-5 border-t flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsTimeModalOpen(false)}
                className="px-5 py-2 rounded-xl border hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setIsTimeModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg transition"
              >
                Save
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <DayDetailsSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        date={selectedDate || new Date()}
        events={selectedDate ? getEventsForDay(selectedDate.getDate()) : []}
        tasks={selectedDate ? getTasksForDay(selectedDate.getDate()) : []}
        onEditEvent={handleEditEvent}
        onDeleteEvent={handleDeleteEvent}
        onDuplicateEvent={handleDuplicateEvent}
        onCompleteTask={handleCompleteTask}
      />
    </div>
  );
}