import { isTaskOverdue } from "../../utils/taskUtils";
import { useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { Bell, Search, LogOut } from "lucide-react";

import {
  setSearchQuery,
} from "../../features/tasks/taskSlice";

import {
  logout,
  selectCurrentUser,
} from "../../features/auth/authSlice";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const tasks = useSelector(state => state.tasks.tasks);
  const overdueTasks = tasks.filter(isTaskOverdue);

  const user = useSelector(selectCurrentUser);

  const searchQuery = useSelector(
    (state) => state.tasks.searchQuery
  );

  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const handleSearch = (event) => {
    dispatch(setSearchQuery(event.target.value));
    if (event.target.value.trim()) navigate("/board");
  };

  const handleLogout = () => {
    dispatch(setSearchQuery(""));
    dispatch(logout());

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-6 lg:px-8">

      {/* Page title */}
      <div className="hidden md:block">
        <h1 className="text-xl font-bold text-slate-800">
          Kanban Workspace
        </h1>

        <p className="text-xs text-gray-500">
          Manage your tasks efficiently
        </p>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-4">

        {/* Global search */}
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 sm:max-w-64">

          <Search
            size={18}
            className="shrink-0 text-gray-400"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="w-full min-w-0 bg-transparent text-sm outline-none"
          />

        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications(value => !value)}
            className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100"
          >
            <Bell size={21} />
            {overdueTasks.length > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs text-white">
                {overdueTasks.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 z-50 w-64 max-w-[80vw] rounded-xl border bg-white p-4 shadow-lg">
              <h3 className="mb-3 font-semibold">Notifications</h3>

              {overdueTasks.length === 0 ? (
                <p className="text-sm text-gray-500">No overdue tasks.</p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {overdueTasks.map(task => (
                    <button
                      type="button"
                      key={task.id}
                      onClick={() => {
                        dispatch(setSearchQuery(task.title));
                        setShowNotifications(false);
                        navigate("/board");
                      }}
                      className="block w-full rounded-lg bg-red-50 p-2 text-left text-sm text-red-700"
                    >
                      {task.title}
                      <span className="block text-xs">Overdue · {task.dueDate}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* User profile */}
        <div className="flex shrink-0 items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
            {initials}
          </div>

          <div className="hidden min-w-0 lg:block">
            <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
              {user?.name || "User"}
            </p>

            <p className="text-xs text-gray-500">
              {user?.role || "Member"}
            </p>
          </div>

        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          title="Logout"
          className="flex shrink-0 items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
        >
          <LogOut size={18} />

          <span className="hidden lg:inline">
            Logout
          </span>
        </button>

      </div>

    </header>
  );
}

export default Navbar;
