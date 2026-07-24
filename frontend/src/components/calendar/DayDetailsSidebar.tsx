import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Clock, CheckCircle, Calendar as CalendarIcon, Flame } from "lucide-react";
import type { CalendarEvent } from "../../services/event.service";
import type { Task } from "../../services/task.service";
import { getCategoryColor } from "../../utils/eventColors";

type DayDetailsSidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  date: Date;
  events: CalendarEvent[];
  tasks: Task[];
  onEditEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (eventId: string) => void;
  onDuplicateEvent: (event: CalendarEvent) => void;
  onCompleteTask: (taskId: string) => void;
};

export default function DayDetailsSidebar({
  isOpen,
  onClose,
  date,
  events,
  tasks,
  onEditEvent,
  onDeleteEvent,
  onDuplicateEvent,
  onCompleteTask,
}: DayDetailsSidebarProps) {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const completedTasks = tasks.filter((task) => task.status === "COMPLETED").length;
  const totalTasks = tasks.length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-40"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-white shadow-2xl z-50 overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{formatDate(date)}</h2>
                  <p className="text-gray-500 text-sm mt-1">
                    {totalTasks} tasks • {events.length} events
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <X className="text-gray-500" size={20} />
                </button>
              </div>

              {/* Stats Summary */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={20} />
                    <span className="font-semibold text-gray-900">{completedTasks}/{totalTasks}</span>
                    <span className="text-sm text-gray-600">tasks done</span>
                  </div>
                  <div className="h-8 w-px bg-gray-300" />
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="text-blue-600" size={20} />
                    <span className="font-semibold text-gray-900">{events.length}</span>
                    <span className="text-sm text-gray-600">events</span>
                  </div>
                </div>
              </div>

              {/* Events Section */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CalendarIcon size={18} />
                  Events
                </h3>
                {events.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl">
                    <p className="text-sm">No events scheduled</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {events.map((event) => {
                      const color = getCategoryColor(event.category);
                      return (
                        <div
                          key={event.id}
                          className={`border-l-4 ${color.border} bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-900">{event.title}</h4>
                            <div className="flex gap-1">
                              <button
                                onClick={() => onEditEvent(event)}
                                className="p-1.5 hover:bg-gray-100 rounded transition"
                                title="Edit"
                              >
                                <Edit size={14} className="text-gray-500" />
                              </button>
                              <button
                                onClick={() => onDuplicateEvent(event)}
                                className="p-1.5 hover:bg-gray-100 rounded transition"
                                title="Duplicate"
                              >
                                <Copy size={14} className="text-gray-500" />
                              </button>
                              <button
                                onClick={() => onDeleteEvent(event.id)}
                                className="p-1.5 hover:bg-red-50 rounded transition"
                                title="Delete"
                              >
                                <Trash2 size={14} className="text-red-500" />
                              </button>
                            </div>
                          </div>
                          {event.description && (
                            <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                          )}
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            {event.time && (
                              <span className="flex items-center gap-1">
                                <Clock size={12} />
                                {event.time}
                              </span>
                            )}
                            <span className={`px-2 py-0.5 rounded-full ${color.bg} ${color.text}`}>
                              {event.category}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Tasks Section */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CheckCircle size={18} />
                  Tasks
                </h3>
                {tasks.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-xl">
                    <p className="text-sm">No tasks due</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className={`border rounded-lg p-4 shadow-sm hover:shadow-md transition ${
                          task.status === "COMPLETED" ? "bg-green-50 border-green-200" : "bg-white"
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() => onCompleteTask(task.id)}
                              className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition ${
                                task.status === "COMPLETED"
                                  ? "bg-green-500 border-green-500 text-white"
                                  : "border-gray-300 hover:border-green-500"
                              }`}
                            >
                              {task.status === "COMPLETED" && <CheckCircle size={12} />}
                            </button>
                            <div>
                              <h4
                                className={`font-semibold ${
                                  task.status === "COMPLETED"
                                    ? "line-through text-gray-500"
                                    : "text-gray-900"
                                }`}
                              >
                                {task.title}
                              </h4>
                              {task.description && (
                                <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                          <span className={`px-2 py-0.5 rounded-full ${
                            task.priority === "HIGH" ? "bg-red-100 text-red-700" :
                            task.priority === "MEDIUM" ? "bg-yellow-100 text-yellow-700" :
                            "bg-green-100 text-green-700"
                          }`}>
                            {task.priority}
                          </span>
                          {task.dueTime && (
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              {task.dueTime}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* AI Suggestions Section */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Flame size={18} className="text-purple-600" />
                  AI Suggestions
                </h3>
                <div className="space-y-2">
                  <div className="text-sm text-gray-700 bg-white rounded-lg p-3">
                    💡 Consider scheduling study time between 2-4 PM for better focus
                  </div>
                  {(() => {
                    const highPriorityTasks = tasks.filter(task => task.priority === "HIGH").length;
                    if (highPriorityTasks > 0) {
                      return (
                        <div className="text-sm text-gray-700 bg-white rounded-lg p-3">
                          🎯 You have {highPriorityTasks} high-priority task{highPriorityTasks > 1 ? 's' : ''} today - tackle them first
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
