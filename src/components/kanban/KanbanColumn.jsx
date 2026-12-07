
import { Plus } from "lucide-react";
import TaskCard from "./TaskCard";

function KanbanColumn({
  title,
  status,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
}) {
  const statusColors = {
    todo: "bg-gray-400",
    "in-progress": "bg-blue-500",
    done: "bg-green-500",
  };

  return (
    <section className="min-w-[280px] flex-1 rounded-xl bg-slate-100 p-4">

      {/* Column heading */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              statusColors[status]
            }`}
          />

          <h2 className="font-bold text-slate-800">
            {title}
          </h2>

          <span className="rounded-full bg-white px-2 py-0.5 text-xs text-gray-600">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(status)}
          className="rounded-lg p-2 text-gray-500 hover:bg-white hover:text-indigo-600"
          aria-label={`Add task to ${title}`}
        >
          <Plus size={19} />
        </button>
      </div>

      {/* Task cards */}
      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
          />
        ))}

        {tasks.length === 0 && (
          <p className="rounded-lg border-2 border-dashed border-gray-300 p-6 text-center text-sm text-gray-400">
            No tasks yet
          </p>
        )}
      </div>
    </section>
  );
}

export default KanbanColumn;
