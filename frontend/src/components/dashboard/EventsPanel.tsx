import { motion } from "framer-motion";
import { Calendar, Clock } from "lucide-react";
import type { CalendarEvent } from "../../services/event.service";

type EventsPanelProps = {
  events: CalendarEvent[];
};

function EventsPanel({ events }: EventsPanelProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const upcomingEvents = events.filter((event) => {
    const eventDate = new Date(event.startDate);
    return eventDate >= today && eventDate <= tomorrow;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    }
    
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg p-3">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-bold text-slate-800">
          Upcoming Events ({upcomingEvents.length})
        </h2>
      </div>

      <div className="space-y-2">
        {upcomingEvents.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            <Calendar size={28} className="mx-auto mb-1 text-gray-300" />
            <p className="text-xs">No upcoming events</p>
          </div>
        ) : (
          upcomingEvents.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-2 shadow hover:shadow-lg transition-all duration-300"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-slate-800 mb-1">
                    {event.title}
                  </h3>
                  {event.description && (
                    <p className="text-xs text-gray-600 mb-1">{event.description}</p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar size={12} />
                      <span>{formatDate(event.startDate)}</span>
                    </div>
                    {event.time && (
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{event.time}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

export default EventsPanel;
