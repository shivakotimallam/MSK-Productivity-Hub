export type EventCategory = "STUDY" | "PERSONAL" | "IMPORTANT" | "MEETING" | "GYM" | "REMINDER" | "EXAM";

export const categoryColors: Record<EventCategory, { bg: string; text: string; border: string }> = {
  STUDY: { bg: "bg-blue-500", text: "text-white", border: "border-blue-500" },
  PERSONAL: { bg: "bg-green-500", text: "text-white", border: "border-green-500" },
  IMPORTANT: { bg: "bg-red-500", text: "text-white", border: "border-red-500" },
  MEETING: { bg: "bg-purple-500", text: "text-white", border: "border-purple-500" },
  GYM: { bg: "bg-orange-500", text: "text-white", border: "border-orange-500" },
  REMINDER: { bg: "bg-yellow-500", text: "text-white", border: "border-yellow-500" },
  EXAM: { bg: "bg-gray-800", text: "text-white", border: "border-gray-800" },
};

export const getCategoryColor = (category: string) => {
  return categoryColors[category as EventCategory] || categoryColors.PERSONAL;
};

export const categoryLabels: Record<EventCategory, string> = {
  STUDY: "🔵 Study",
  PERSONAL: "🟢 Personal",
  IMPORTANT: "🔴 Important",
  MEETING: "🟣 Meeting",
  GYM: "🟠 Gym",
  REMINDER: "🟡 Reminder",
  EXAM: "⚫ Exam",
};
