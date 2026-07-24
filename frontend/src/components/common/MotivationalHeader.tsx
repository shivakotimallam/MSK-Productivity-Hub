import { motion } from "framer-motion";

export default function MotivationalHeader() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="text-center py-8 border-b border-gray-200 dark:border-gray-700"
    >
      <p className="text-2xl md:text-3xl font-medium text-gray-700 dark:text-gray-300">
        <span className="font-semibold text-blue-600 dark:text-blue-400">Consistency</span> is the key to success.
      </p>
    </motion.div>
  );
}
