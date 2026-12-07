
import { useState } from "react";
import { useSelector } from "react-redux";
import { isTaskOverdue } from "../utils/taskUtils";
import { SlidersHorizontal, RotateCcw } from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    Legend,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    BarChart,
    Bar,
} from "recharts";

import {
    Layers,
    Clock,
    Activity,
    CheckCircle,
    Calendar,
    TrendingUp,
} from "lucide-react";

const COLORS = [
    "#6366f1",
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ec4899",
    "#8b5cf6",
];

function StatCard({ title, value, icon: Icon, color }) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                    {title}
                </p>

                <div
                    className="rounded-lg p-2"
                    style={{
                        color,
                        backgroundColor: `${color}15`,
                    }}
                >
                    <Icon size={21} />
                </div>
            </div>

            <h2
                className="mt-3 text-3xl font-bold"
                style={{ color }}
            >
                {value}
            </h2>
        </div>
    );
}

function ChartCard({ title, subtitle, children }) {
    return (
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800">
                {title}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
                {subtitle}
            </p>

            <div className="mt-5">{children}</div>
        </section>
    );
}

function EmptyState({ message }) {
    return (
        <div className="flex h-64 items-center justify-center text-center text-sm text-gray-400">
            {message}
        </div>
    );
}

function DistributionChart({ data }) {
    if (!data.length) {
        return <EmptyState message="No task data available." />;
    }

    return (
        <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={3}
                    >
                        {data.map((entry, index) => (
                            <Cell
                                key={entry.name}
                                fill={
                                    entry.color ||
                                    COLORS[index % COLORS.length]
                                }
                            />
                        ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

function Analytics() {
    const allTasks = useSelector(
        (state) => state.tasks.tasks
    );

    const [assigneeFilter, setAssigneeFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const getAssignee = (task) =>
        typeof task.assignee === "string"
            ? task.assignee.trim() || "Unassigned"
            : "Unassigned";

    const assignees = [
        ...new Set(allTasks.map(getAssignee)),
    ].sort();

    // All analytics use the filtered task collection.
    const tasks = allTasks.filter((task) => {
        const matchesAssignee =
            assigneeFilter === "all" ||
            `member:${getAssignee(task)}` === assigneeFilter;

        const matchesPriority =
            priorityFilter === "all" ||
            task.priority === priorityFilter;

        const matchesStatus =
            statusFilter === "all" ||
            task.status === statusFilter;

        return (
            matchesAssignee &&
            matchesPriority &&
            matchesStatus
        );
    });

    const clearFilters = () => {
        setAssigneeFilter("all");
        setPriorityFilter("all");
        setStatusFilter("all");
    };

    const hasActiveFilters =
        assigneeFilter !== "all" ||
        priorityFilter !== "all" ||
        statusFilter !== "all";

    const totalTasks = tasks.length;

    const todo = tasks.filter(
        (task) => task.status === "todo"
    ).length;

    const inProgress = tasks.filter(
        (task) => task.status === "in-progress"
    ).length;

    const done = tasks.filter(
        (task) => task.status === "done"
    ).length;

    const completionRate = totalTasks
        ? Math.round((done / totalTasks) * 100)
        : 0;

    // Shared overdue calculation.
    const overdueTasks = tasks.filter(isTaskOverdue);

    // Task status distribution.
    const statusData = [
        {
            name: "Pending",
            value: todo,
            color: "#f59e0b",
        },
        {
            name: "In Progress",
            value: inProgress,
            color: "#3b82f6",
        },
        {
            name: "Done",
            value: done,
            color: "#10b981",
        },
    ];

    // Priority distribution.
    const priorityData = [
        {
            name: "High",
            value: tasks.filter(
                (task) => task.priority === "high"
            ).length,
            color: "#ef4444",
        },
        {
            name: "Medium",
            value: tasks.filter(
                (task) => task.priority === "medium"
            ).length,
            color: "#f59e0b",
        },
        {
            name: "Low",
            value: tasks.filter(
                (task) => task.priority === "low"
            ).length,
            color: "#22c55e",
        },
    ].filter((item) => item.value > 0);

    // Assignee distribution and team performance.
    const members = new Map();

    tasks.forEach((task) => {
        const name =
            typeof task.assignee === "string"
                ? task.assignee.trim() || "Unassigned"
                : "Unassigned";

        if (!members.has(name)) {
            members.set(name, {
                name,
                value: 0,
                completed: 0,
            });
        }

        const member = members.get(name);

        member.value += 1;

        if (task.status === "done") {
            member.completed += 1;
        }
    });

    const assigneeData = Array.from(members.values());

    const workloadData = assigneeData.map((member) => ({
        name: member.name,
        completed: member.completed,
        incomplete: member.value - member.completed,
        total: member.value,
    }));

    // Actual task completion timestamps.
    const completionDates = tasks
        .filter(
            (task) =>
                task.status === "done" &&
                task.completedAt
        )
        .map((task) => new Date(task.completedAt))
        .filter((date) =>
            Number.isFinite(date.getTime())
        );

    // Last seven days in UTC.
    const trendData = Array.from(
        { length: 7 },
        (_, index) => {
            const date = new Date();

            date.setUTCDate(
                date.getUTCDate() - (6 - index)
            );

            const dateKey = date.toISOString().slice(0, 10);

            return {
                date: dateKey.slice(5),
                completed: completionDates.filter(
                    (completedDate) =>
                        completedDate.toISOString().slice(0, 10) ===
                        dateKey
                ).length,
            };
        }
    );

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Analytics
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Understand your team's productivity and task distribution.
                    </p>
                </div>

                <span className="rounded-full bg-indigo-50 px-4 py-2 text-xs font-medium text-indigo-600">
                    Workspace Insights
                </span>
            </div>

            {/* Analytics filters */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                    <div className="flex items-center gap-2">
                        <SlidersHorizontal
                            size={20}
                            className="text-indigo-600"
                        />

                        <h2 className="font-semibold text-slate-800">
                            Filter Analytics
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={clearFilters}
                        disabled={!hasActiveFilters}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <RotateCcw size={15} />
                        Clear filters
                    </button>

                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    <label className="space-y-2">
                        <span className="text-sm font-medium text-gray-600">
                            Assignee
                        </span>

                        <select
                            value={assigneeFilter}
                            onChange={(e) => setAssigneeFilter(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                        >
                            <option value="all">All Assignees</option>

                            {assignees.map((name) => (
                                <option key={name} value={`member:${name}`}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="space-y-2">
                        <span className="text-sm font-medium text-gray-600">
                            Priority
                        </span>

                        <select
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                        >
                            <option value="all">All Priorities</option>
                            <option value="high">High Priority</option>
                            <option value="medium">Medium Priority</option>
                            <option value="low">Low Priority</option>
                        </select>
                    </label>

                    <label className="space-y-2">
                        <span className="text-sm font-medium text-gray-600">
                            Status
                        </span>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                        >
                            <option value="all">All Statuses</option>
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Done</option>
                        </select>
                    </label>

                </div>

                <p
                    className="mt-4 text-xs text-gray-500"
                    aria-live="polite"
                >
                    Showing analytics for {tasks.length} of {allTasks.length} tasks
                </p>

            </section>

            {tasks.length === 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                    {hasActiveFilters
                        ? "No tasks match the selected filters. Try clearing your filters."
                        : "No tasks available. Add tasks to your board to view analytics."}
                </div>
            )}

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                <StatCard
                    title="Total Tasks"
                    value={totalTasks}
                    icon={Layers}
                    color="#6366f1"
                />

                <StatCard
                    title="Pending"
                    value={todo}
                    icon={Clock}
                    color="#d97706"
                />

                <StatCard
                    title="In Progress"
                    value={inProgress}
                    icon={Activity}
                    color="#2563eb"
                />

                <StatCard
                    title="Completed"
                    value={done}
                    icon={CheckCircle}
                    color="#16a34a"
                />

                <StatCard
                    title="Overdue"
                    value={overdueTasks.length}
                    icon={Calendar}
                    color="#dc2626"
                />

                <StatCard
                    title="Completion Rate"
                    value={`${completionRate}%`}
                    icon={TrendingUp}
                    color="#9333ea"
                />

            </div>

            {/* Completion trend */}
            <ChartCard
                title="Task Completion Trend"
                subtitle="Tasks completed over the last seven days (UTC)"
            >
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={trendData}>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#e2e8f0"
                            />

                            <XAxis dataKey="date" />

                            <YAxis allowDecimals={false} />

                            <Tooltip />

                            <Line
                                type="monotone"
                                dataKey="completed"
                                name="Recorded Completions"
                                stroke="#6366f1"
                                strokeWidth={3}
                                dot={{ r: 4 }}
                                activeDot={{ r: 7 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {done > completionDates.length && (
                    <p className="mt-3 text-center text-xs text-gray-500">
                        Some completed tasks do not have recorded completion dates.
                        The chart shows recorded completions only.
                    </p>
                )}
            </ChartCard>

            {/* Task status chart */}
            <ChartCard
                title="Task Status Distribution"
                subtitle="Overview of your current workflow"
            >
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusData}>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#e2e8f0"
                            />

                            <XAxis dataKey="name" />

                            <YAxis allowDecimals={false} />

                            <Tooltip />

                            <Bar
                                dataKey="value"
                                name="Tasks"
                                radius={[8, 8, 0, 0]}
                                maxBarSize={65}
                            >
                                {statusData.map((entry) => (
                                    <Cell
                                        key={entry.name}
                                        fill={entry.color}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>

            {/* Assignee and priority charts */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                <ChartCard
                    title="Tasks by Assignee"
                    subtitle="Workload distribution across team members"
                >
                    <DistributionChart data={assigneeData} />
                </ChartCard>

                <ChartCard
                    title="Tasks by Priority"
                    subtitle="Distribution of high, medium and low priority tasks"
                >
                    <DistributionChart data={priorityData} />
                </ChartCard>

            </div>

            {/* Team workload chart */}
            <ChartCard
                title="Team Workload"
                subtitle="Compare completed and incomplete tasks by assignee"
            >
                {workloadData.length > 0 ? (
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={workloadData}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#e2e8f0"
                                />

                                <XAxis dataKey="name" />

                                <YAxis allowDecimals={false} />

                                <Tooltip />

                                <Legend />

                                <Bar
                                    dataKey="completed"
                                    name="Completed"
                                    fill="#10b981"
                                    radius={[5, 5, 0, 0]}
                                    maxBarSize={45}
                                />

                                <Bar
                                    dataKey="incomplete"
                                    name="Incomplete"
                                    fill="#6366f1"
                                    radius={[5, 5, 0, 0]}
                                    maxBarSize={45}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <EmptyState message="No workload data available." />
                )}
            </ChartCard>

            {/* Team performance */}
            <ChartCard
                title="Team Performance"
                subtitle="Task completion progress by team member"
            >
                {assigneeData.length ? (
                    <div className="space-y-5">
                        {assigneeData.map((member) => {
                            const progress = Math.round(
                                (member.completed / member.value) * 100
                            );

                            return (
                                <div key={member.name}>
                                    <div className="mb-2 flex items-center justify-between">
                                        <div className="flex items-center gap-3">

                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-600">
                                                {member.name.charAt(0).toUpperCase()}
                                            </div>

                                            <div>
                                                <p className="text-sm font-semibold text-slate-700">
                                                    {member.name}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    {member.completed} of {member.value} tasks completed
                                                </p>
                                            </div>

                                        </div>

                                        <span className="text-sm font-semibold text-indigo-600">
                                            {progress}%
                                        </span>
                                    </div>

                                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                                            style={{
                                                width: `${progress}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <EmptyState message="No team performance data available." />
                )}
            </ChartCard>

            {/* Overdue tasks */}
            <ChartCard
                title="Overdue Tasks"
                subtitle="Tasks that require immediate attention"
            >
                {overdueTasks.length ? (
                    <div className="space-y-3">
                        {overdueTasks.map((task) => (
                            <div
                                key={task.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4"
                            >
                                <div>
                                    <p className="font-semibold text-slate-800">
                                        {task.title}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        {task.assignee || "Unassigned"} · Due {task.dueDate}
                                    </p>
                                </div>

                                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-600">
                                    Overdue
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center py-8 text-center">
                        <CheckCircle
                            size={36}
                            className="mb-3 text-green-500"
                        />

                        <p className="font-semibold text-slate-700">
                            {tasks.length === 0
                                ? "No matching tasks"
                                : "You're all caught up!"}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            {tasks.length === 0
                                ? "No task data available for this selection."
                                : "No overdue tasks in the current selection."}
                        </p>
                    </div>
                )}
            </ChartCard>

        </div>
    );
}

export default Analytics;
