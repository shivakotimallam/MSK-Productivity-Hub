import { useState } from "react";
import { Bell, Search, UserCircle, LogOut, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const getPageTitle = () => {
    const path = location.pathname;
    const titles: Record<string, string> = {
      "/dashboard": "Dashboard",
      "/tasks": "Tasks",
      "/habits": "Habits",
      "/calendar": "Calendar",
      "/analytics": "Analytics",
      "/ai-planner": "AI Planner",
      "/profile": "Profile",
      "/settings": "Settings",
    };
    return titles[path] || "Task Tracker";
  };

  const isDashboard = location.pathname === "/dashboard";

  return (
    <>
      <AnimatePresence mode="wait">
        {isDashboard && (
          <motion.header
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            key="navbar"
            className="h-16 bg-white border-b flex items-center justify-between px-8 shadow-sm"
          >
            {/* Left: Title */}
            <h2 className="text-2xl font-bold text-slate-800">
              {getPageTitle()}
            </h2>

            {/* Right: Search, Notification, Profile */}
            <div className="flex items-center gap-6">
              <Search 
                className="cursor-pointer text-gray-600 hover:text-blue-600" 
                onClick={() => setIsSearchOpen(true)}
              />
              <Bell className="cursor-pointer text-gray-600 hover:text-blue-600" />
              
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="font-medium text-gray-800">{user?.name || "User"}</p>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                </div>
                <UserCircle
                  size={34}
                  className="cursor-pointer text-blue-600"
                />
                <button
                  onClick={logout}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-red-600 transition"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {isSearchOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-start justify-center pt-24 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 overflow-hidden animate-in slide-in-from-top-4 duration-300 border border-gray-100">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-gray-100">
              <div className="flex items-center gap-4">
                <Search size={24} className="text-blue-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks, habits, events..."
                  className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400 text-lg font-medium"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsSearchOpen(false);
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      window.dispatchEvent(new CustomEvent('search', { detail: searchQuery }));
                      setIsSearchOpen(false);
                      setSearchQuery("");
                    }
                  }}
                />
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="p-2 hover:bg-white/60 rounded-lg transition-colors"
                >
                  <X size={20} className="text-gray-400" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;