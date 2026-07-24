import { useEffect, useState } from "react";
import { Plus, Search, Filter, Loader2, Repeat, Clock, X, Pencil } from "lucide-react";
import { motion } from "framer-motion";
import { taskService, type Task } from "../services/task.service";
import toast from "react-hot-toast";

export default function Tasks() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [recurrence, setRecurrence] = useState<"NONE" | "DAILY" | "WEEKLY" | "CUSTOM">("NONE");
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const fetchTasks = async () => {
    try {
      const data = await taskService.getTodayTasks();
      setTasks(data as any);
    } catch (error) {
      toast.error("Failed to fetch tasks");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleEditTask = async (task: any) => {
    // For recurring tasks, we need to fetch the actual task for editing
    if (task.isRecurring) {
      const actualTask = await taskService.getTaskById(task.taskId);
      setEditingTask(actualTask);
    } else {
      // For non-recurring tasks, we can't edit TaskOccurrence directly
      // Need to fetch the actual task
      const actualTask = await taskService.getTaskById(task.taskId);
      setEditingTask(actualTask);
    }
    setIsEditModalOpen(true);
  };

  const handleUpdateTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingTask) return;

    const formData = new FormData(e.currentTarget);
    try {
      await taskService.updateTask(editingTask.id, {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        priority: formData.get("priority") as "LOW" | "MEDIUM" | "HIGH",
        dueDate: formData.get("dueDate") as string,
        dueTime: formData.get("dueTime") as string,
      });
      await fetchTasks();
      setIsEditModalOpen(false);
      setEditingTask(null);
      toast.success("Task updated successfully");
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  const toggleStatus = async (taskId: string, currentStatus: string) => {
    try {
      if (currentStatus === "COMPLETED") {
        await taskService.uncompleteTask(taskId);
      } else {
        await taskService.completeTask(taskId);
      }
      await fetchTasks();
      toast.success("Task updated successfully");
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await taskService.deleteTask(taskId);
      await fetchTasks();
      toast.success("Task deleted successfully");
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };

  const addTask = async (task: {
    title: string;
    description: string;
    priority: string;
    dueDate: string;
    dueTime: string;
  }) => {
    try {
      const recurrenceDaysStr = recurrence === "CUSTOM" ? selectedDays.join(",") : undefined;
      await taskService.createTask({
        title: task.title,
        description: task.description,
        priority: task.priority as "LOW" | "MEDIUM" | "HIGH",
        dueDate: task.dueDate || undefined,
        dueTime: task.dueTime || undefined,
        recurrence: recurrence,
        recurrenceDays: recurrenceDaysStr,
      });
      await fetchTasks();
      toast.success("Task created successfully");
      setRecurrence("NONE");
      setSelectedDays([]);
    } catch (error) {
      toast.error("Failed to create task");
    }
  };

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const filtered = tasks.filter((task) =>
    task.title.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not Set";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return "bg-red-100 text-red-600";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700";
      case "LOW":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-600";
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
    <>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold">Tasks</h1>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsModalOpen(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-3 rounded-xl flex items-center gap-2 hover:shadow-lg transition"
          >
            <Plus size={20} />
            Add Task
          </motion.button>
        </div>

        <div className="bg-white p-4 rounded-xl shadow flex gap-4 mb-6">
          <div className="flex items-center border rounded-lg px-3 flex-1">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Tasks..."
              className="w-full p-2 outline-none"
            />
          </div>
          <button className="border px-4 rounded-lg flex items-center gap-2 hover:bg-gray-50 transition">
            <Filter size={18} />
            Filter
          </button>
        </div>

        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-xl">No tasks found</p>
              <p className="text-sm mt-2">Create a new task to get started</p>
            </div>
          ) : (
            filtered.map((task) => (
              <motion.div
                key={task.taskId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow p-5 flex justify-between items-center hover:shadow-lg transition"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2
                      className={`text-xl font-semibold ${
                        task.status === "COMPLETED"
                          ? "line-through text-gray-400"
                          : ""
                      }`}
                    >
                      {task.title}
                    </h2>
                    {task.isRecurring && (
                      <Repeat size={16} className="text-blue-600" />
                    )}
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                        task.priority
                      )}`}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm">
                    Due: {formatDate(task.dueDate)}
                  </p>
                  {task.description && (
                    <p className="text-sm text-gray-400 mt-1">{task.description}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleEditTask(task)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <Pencil size={16} className="text-gray-400 hover:text-gray-600" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleStatus(task.taskId, task.status)}
                    className={`px-4 py-2 rounded-lg text-white transition ${
                      task.status === "COMPLETED"
                        ? "bg-yellow-600 hover:bg-yellow-700"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {task.status === "COMPLETED" ? "Undo" : "Complete"}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => deleteTask(task.taskId)}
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

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-[500px] rounded-2xl shadow-xl"
          >
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-2xl font-bold">Add New Task</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                console.log("Recurrence state:", recurrence, selectedDays);
                addTask({
                  title: formData.get("title") as string,
                  description: formData.get("description") as string,
                  priority: formData.get("priority") as string,
                  dueDate: formData.get("dueDate") as string,
                  dueTime: formData.get("dueTime") as string,
                });
                setIsModalOpen(false);
                e.currentTarget.reset();
                setRecurrence("NONE");
                setSelectedDays([]);
              }}
              className="p-5 space-y-5"
            >
              <input
                name="title"
                placeholder="Task Title"
                required
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />

              <textarea
                name="description"
                placeholder="Description"
                rows={4}
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />

              <select
                name="priority"
                defaultValue="MEDIUM"
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Due Date
                </label>
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      const today = new Date().toISOString().split('T')[0];
                      const form = document.querySelector('form');
                      const dateInput = form?.querySelector('input[name="dueDate"]') as HTMLInputElement;
                      if (dateInput) dateInput.value = today;
                    }}
                    className="flex-1 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg p-2 text-sm font-medium hover:bg-blue-100 transition"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const today = new Date().toISOString().split('T')[0];
                      const form = document.querySelector('form');
                      const dateInput = form?.querySelector('input[name="dueDate"]') as HTMLInputElement;
                      if (dateInput) dateInput.value = today;
                      setRecurrence("DAILY");
                    }}
                    className="flex-1 bg-green-50 text-green-600 border border-green-200 rounded-lg p-2 text-sm font-medium hover:bg-green-100 transition"
                  >
                    Everyday
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="dueDate"
                    type="date"
                    className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                  <input
                    name="dueTime"
                    type="time"
                    className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Repeat size={16} className="inline mr-1" />
                  Recurrence
                </label>
                <select
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as any)}
                  className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="NONE">No Repeat</option>
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="CUSTOM">Custom Days</option>
                </select>
              </div>

              {recurrence === "CUSTOM" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Days
                  </label>
                  <div className="flex gap-2">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(index)}
                        className={`px-3 py-2 rounded-lg border transition ${
                          selectedDays.includes(index)
                            ? "bg-blue-600 text-white border-blue-600"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
              )}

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
                  Save Task
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {isEditModalOpen && editingTask && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-[500px] rounded-2xl shadow-xl"
          >
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-2xl font-bold">Edit Task</h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleUpdateTask} className="p-5 space-y-5">
              <input
                name="title"
                placeholder="Task Title"
                defaultValue={editingTask.title}
                required
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />

              <textarea
                name="description"
                placeholder="Description"
                defaultValue={editingTask.description || ""}
                rows={4}
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />

              <select
                name="priority"
                defaultValue={editingTask.priority}
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>

              <div className="grid grid-cols-2 gap-4">
                <input
                  name="dueDate"
                  type="date"
                  defaultValue={editingTask.dueDate ? editingTask.dueDate.split('T')[0] : ''}
                  className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <input
                  name="dueTime"
                  type="time"
                  defaultValue={editingTask.dueTime || ''}
                  className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              <div className="p-5 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2 rounded-xl border hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg transition"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </>
  );
}