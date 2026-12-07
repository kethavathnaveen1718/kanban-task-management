import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
    LayoutDashboard,
    KanbanSquare,
    BarChart3,
    Users,
    Settings,
    LogOut,
} from "lucide-react";

import { logout } from "../../features/auth/authSlice";
import { setSearchQuery } from "../../features/tasks/taskSlice";

const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Board", icon: KanbanSquare, path: "/board" },
    { name: "Analytics", icon: BarChart3, path: "/analytics" },
    { name: "Workspace", icon: Users, path: "/workspace" },
    { name: "Settings", icon: Settings, path: "/settings" },
];

export default function Sidebar({ mobile = false }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    function handleLogout() {
        dispatch(setSearchQuery(""));
        dispatch(logout());
        navigate("/login", { replace: true });
    }

    return (
        <aside className={mobile
            ? "border-t bg-white px-2 py-2"
            : "sticky top-0 flex h-screen w-64 flex-col border-r bg-white p-4"
        }>
            {!mobile && (
                <div className="mb-8 flex items-center gap-3 px-2 py-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
                        K
                    </div>
                    <div>
                        <h2 className="text-sm font-bold text-slate-800">
                            Kanban Board
                        </h2>
                        <p className="text-xs text-gray-500">
                            Task Management
                        </p>
                    </div>
                </div>
            )}

            <nav aria-label="Main navigation" className={mobile
                ? "grid grid-cols-5 gap-1"
                : "flex-1 space-y-2"
            }>
                {menuItems.map(({ name, icon: Icon, path }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) =>
                            `flex items-center rounded-lg ${
                                mobile
                                    ? "flex-col gap-1 px-1 py-2 text-[10px]"
                                    : "gap-3 px-3 py-3 text-sm"
                            } ${
                                isActive
                                    ? "bg-indigo-50 font-semibold text-indigo-600"
                                    : "text-gray-600 hover:bg-gray-100"
                            }`
                        }
                    >
                        <Icon size={19} />
                        {name}
                    </NavLink>
                ))}
            </nav>

            {!mobile && (
                <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-3 border-t px-3 py-4 text-sm text-red-600"
                >
                    <LogOut size={19} />
                    Logout
                </button>
            )}
        </aside>
    );
}
