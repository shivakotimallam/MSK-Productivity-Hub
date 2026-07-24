import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  BarChart3,
  Brain,
  Target,
  User,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const menu = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    title: "Tasks",
    icon: CheckSquare,
    path: "/tasks",
  },
  {
    title: "Calendar",
    icon: Calendar,
    path: "/calendar",
  },
  {
    title: "Habits",
    icon: Target,
    path: "/habits",
  },
  {
    title: "Analytics",
    icon: BarChart3,
    path: "/analytics",
  },
  {
    title: "AI Planner",
    icon: Brain,
    path: "/ai-planner",
  },
];

function Sidebar() {
  return (
    <aside className="w-72 bg-slate-900 text-white flex flex-col justify-between shadow-xl">

      <div>

        <div className="p-6 border-b border-slate-800">
          <h1 className="text-3xl font-bold">
            🚀 MSK
          </h1>

          <p className="text-slate-400 mt-1">
            Productivity Hub
          </p>
        </div>

        <nav className="p-4 space-y-2">

          {menu.map((item) => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.title}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-4 p-4 rounded-xl transition-all ${
                    isActive
                      ? "bg-blue-600"
                      : "hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={22} />
                {item.title}
              </NavLink>
            );

          })}

        </nav>

      </div>

      <div className="border-t border-slate-800 p-4">

        <NavLink
          to="/profile"
          className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-800"
        >
          <User />
          Profile
        </NavLink>

      </div>

    </aside>
  );
}

export default Sidebar;