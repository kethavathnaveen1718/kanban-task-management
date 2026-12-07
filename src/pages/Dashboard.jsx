
import { useSelector } from "react-redux";
import {
    ListTodo,
    CheckCircle2,
    Clock,
    CircleAlert,
    AlertTriangle,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import AnalyticsChart from "../components/dashboard/AnalyticsChart";

import { isTaskOverdue } from "../utils/taskUtils";

function Dashboard() {
    // Get tasks from Redux.
    const tasks = useSelector((state) => state.tasks.tasks);

    // Calculate task statistics.
    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
        (task) => task.status === "done"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === "in-progress"
    ).length;

    const pendingTasks = tasks.filter(
        (task) => task.status === "todo"
    ).length;

    // Calculate overdue tasks.
    const overdueTasks = tasks.filter(isTaskOverdue).length;

    const completionPercentage =
        totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

    return (
        <div className="space-y-7">

            {/* Dashboard heading */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Dashboard
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Overview of your team's task management activity.
                </p>
            </div>

            {/* Statistics cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">

                <StatCard
                    title="Total Tasks"
                    value={totalTasks}
                    icon={ListTodo}
                    color="bg-indigo-100 text-indigo-600"
                    description="All tasks in your workspace"
                />

                <StatCard
                    title="Completed"
                    value={completedTasks}
                    icon={CheckCircle2}
                    color="bg-green-100 text-green-600"
                    description="Successfully completed tasks"
                />

                <StatCard
                    title="In Progress"
                    value={inProgressTasks}
                    icon={Clock}
                    color="bg-blue-100 text-blue-600"
                    description="Tasks currently being worked on"
                />

                <StatCard
                    title="Pending"
                    value={pendingTasks}
                    icon={CircleAlert}
                    color="bg-orange-100 text-orange-600"
                    description="Tasks waiting to be started"
                />

                <StatCard
                    title="Overdue Tasks"
                    value={overdueTasks}
                    icon={AlertTriangle}
                    color="bg-red-100 text-red-600"
                    description="Incomplete tasks past their due date"
                />

            </div>

            {/* Overdue notification */}
            {overdueTasks > 0 && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                    <AlertTriangle
                        size={22}
                        className="mt-0.5 shrink-0 text-red-600"
                    />

                    <div>
                        <h3 className="font-semibold text-red-800">
                            Attention Required
                        </h3>

                        <p className="mt-1 text-sm text-red-700">
                            You have {overdueTasks} overdue{" "}
                            {overdueTasks === 1 ? "task" : "tasks"}.
                            Review your Kanban board and update
                            the pending work.
                        </p>
                    </div>

                </div>
            )}

            {/* Completion progress */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h2 className="font-bold text-slate-800">
                            Overall Progress
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Percentage of completed tasks
                        </p>
                    </div>

                    <span className="text-xl font-bold text-indigo-600">
                        {completionPercentage}%
                    </span>
                </div>

                <div
                    className="h-3 overflow-hidden rounded-full bg-gray-100"
                    role="progressbar"
                    aria-label="Overall task completion"
                    aria-valuenow={completionPercentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                        style={{
                            width: `${completionPercentage}%`,
                        }}
                    />
                </div>

            </section>

            {/* Analytics chart */}
            <AnalyticsChart tasks={tasks} />

            {/* Recent tasks */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <h2 className="mb-4 text-lg font-bold text-slate-800">
                    Recent Tasks
                </h2>

                <div className="space-y-3">

                    {tasks.slice(0, 5).map((task) => (
                        <div
                            key={task.id}
                            className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
                        >
                            <div>
                                <p className="break-words font-medium text-slate-800">
                                    {task.title}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    {task.id} · Assigned to {task.assignee}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">

                                {/* Overdue badge */}
                                {isTaskOverdue(task) && (
                                    <span className="flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                        <AlertTriangle size={12} />
                                        Overdue
                                    </span>
                                )}

                                {/* Status badge */}
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${task.status === "done"
                                            ? "bg-green-100 text-green-700"
                                            : task.status === "in-progress"
                                                ? "bg-blue-100 text-blue-700"
                                                : "bg-gray-100 text-gray-600"
                                        }`}
                                >
                                    {task.status === "in-progress"
                                        ? "In Progress"
                                        : task.status === "done"
                                            ? "Done"
                                            : "To Do"}
                                </span>

                            </div>
                        </div>
                    ))}

                    {tasks.length === 0 && (
                        <p className="py-6 text-center text-sm text-gray-400">
                            No tasks available.
                        </p>
                    )}

                </div>
            </section>

        </div>
    );
}

export default Dashboard;
