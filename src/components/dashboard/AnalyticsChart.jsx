
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

function AnalyticsChart({ tasks }) {
    // Calculate task counts from Redux data.
    const chartData = [
        {
            status: "To Do",
            total: tasks.filter((task) => task.status === "todo").length,
        },
        {
            status: "In Progress",
            total: tasks.filter((task) => task.status === "in-progress").length,
        },
        {
            status: "Done",
            total: tasks.filter((task) => task.status === "done").length,
        },
    ];

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-800">
                    Task Overview
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                    Tasks grouped by their current status
                </p>
            </div>

            <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="status"
                            tick={{ fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                        />

                        <YAxis
                            allowDecimals={false}
                            tick={{ fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                        />

                        <Tooltip />

                        <Bar
                            dataKey="total"
                            name="Tasks"
                            fill="#6366F1"
                            radius={[6, 6, 0, 0]}
                            barSize={55}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>

        </div>
    );
}

export default AnalyticsChart;
