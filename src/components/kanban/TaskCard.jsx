
import {
    CalendarDays,
    MoreHorizontal,
    UserRound,
    AlertCircle,
} from "lucide-react";

import { isTaskOverdue } from "../../utils/taskUtils";

function TaskCard({ task, onEdit, onDelete }) {
    const priorityStyles = {
        high: "bg-red-100 text-red-700",
        medium: "bg-yellow-100 text-yellow-700",
        low: "bg-green-100 text-green-700",
    };

    const overdue = isTaskOverdue(task);

    const dueDate = new Date(
        `${task.dueDate}T00:00:00`
    );

    const formattedDate =
        task.dueDate && !Number.isNaN(dueDate.getTime())
            ? dueDate.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
            })
            : "No due date";

    return (
        <article
            className={`rounded-xl border bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${overdue
                    ? "border-red-300"
                    : "border-gray-200"
                }`}
        >

            {/* Card heading */}
            <div className="mb-3 flex items-start justify-between gap-2">

                <div className="flex flex-wrap items-center gap-2">
                    <span
                        className={`rounded-md px-2 py-1 text-xs font-semibold uppercase ${priorityStyles[task.priority] ||
                            "bg-gray-100 text-gray-600"
                            }`}
                    >
                        {task.priority}
                    </span>

                    {overdue && (
                        <span className="flex items-center gap-1 rounded-md bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                            <AlertCircle size={12} />
                            Overdue
                        </span>
                    )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                    <button
                        type="button"
                        onClick={() => onEdit(task)}
                        className="rounded-md p-1.5 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
                        aria-label={`Edit ${task.title}`}
                    >
                        <MoreHorizontal size={19} />
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete(task.id)}
                        className="rounded-md px-2 py-1 text-xs text-red-500 hover:bg-red-50"
                        aria-label={`Delete ${task.title}`}
                    >
                        Delete
                    </button>
                </div>
            </div>

            {/* Task information */}
            <p className="mb-1 text-xs font-medium text-gray-400">
                {task.id}
            </p>

            <h3 className="mb-2 break-words font-semibold text-slate-800">
                {task.title}
            </h3>

            <p className="mb-4 break-words text-sm leading-5 text-gray-500">
                {task.description}
            </p>

            {/* Overdue warning */}
            {overdue && (
                <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    <AlertCircle size={15} className="shrink-0" />
                    This task has passed its due date.
                </div>
            )}

            {/* Tags */}
            <div className="mb-4 flex flex-wrap gap-2">
                {task.tags?.map((tag) => (
                    <span
                        key={tag}
                        className="max-w-full break-all rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-600"
                    >
                        {tag}
                    </span>
                ))}
            </div>

            {(task.subtasks?.length > 0 || task.comments?.length > 0) && (
                <div className="mb-3 flex flex-wrap gap-3 text-xs text-gray-500">
                    {task.subtasks?.length > 0 && (
                        <span>
                            Checklist: {task.subtasks.filter(
                                item => item.isCompleted
                            ).length}/{task.subtasks.length}
                        </span>
                    )}
                    {task.comments?.length > 0 && (
                        <span>{task.comments.length} comments</span>
                    )}
                </div>
            )}

            {/* Card footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">

                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <UserRound size={15} className="shrink-0" />
                    <span className="break-words">
                        {task.assignee}
                    </span>
                </div>

                <div
                    className={`flex shrink-0 items-center gap-1 text-xs ${overdue
                            ? "font-semibold text-red-600"
                            : "text-gray-500"
                        }`}
                >
                    <CalendarDays size={15} />
                    <span>{formattedDate}</span>
                </div>

            </div>
        </article>
    );
}

export default TaskCard;
