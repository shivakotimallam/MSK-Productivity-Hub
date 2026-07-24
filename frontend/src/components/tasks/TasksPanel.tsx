import { motion } from "framer-motion";
import { Clock, Pencil } from "lucide-react";

type TasksPanelProps = {
  tasks: any[];
  onEditTask?: (task: any) => void;
};

function TasksPanel({ tasks, onEditTask }: TasksPanelProps) {
  const todayTasks = tasks.filter((task) => {
    if (!task.dueDate) return false;
    const taskDate = new Date(task.dueDate).toDateString();
    const today = new Date().toDateString();
    return taskDate === today;
  });

  // Sort tasks: uncompleted first, completed last
  const sortedTasks = [...todayTasks].sort((a, b) => {
    if (a.status === "COMPLETED" && b.status !== "COMPLETED") return 1;
    if (a.status !== "COMPLETED" && b.status === "COMPLETED") return -1;
    return 0;
  });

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

  return (
    <div className="bg-white rounded-3xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Today's Tasks ({todayTasks.length})
        </h2>
      </div>

      <div className="space-y-4">
        {sortedTasks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No tasks due today</p>
          </div>
        ) : (
          sortedTasks.map((task) => (
            <motion.div
              key={task.id || task.taskId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-5 shadow hover:shadow-lg transition-all duration-300"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3
                      className={`font-semibold text-lg ${
                        task.status === "COMPLETED"
                          ? "line-through text-gray-400"
                          : ""
                      }`}
                    >
                      {task.title}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                        task.priority
                      )}`}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <span>Due: {formatDate(task.dueDate)}</span>
                    {task.dueTime && (
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        <span>{task.dueTime}</span>
                      </div>
                    )}
                  </div>
                  {task.description && (
                    <p className="text-sm text-gray-400 mt-1">{task.description}</p>
                  )}
                </div>
                {onEditTask && (
                  <button
                    onClick={() => onEditTask(task)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <Pencil size={16} className="text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

export default TasksPanel;