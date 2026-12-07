
import { useState } from "react";
import {
    DragDropContext,
    Droppable,
    Draggable,
} from "@hello-pangea/dnd";

import { useDispatch, useSelector } from "react-redux";
import {
    setSearchQuery,
    reorderTask,
    deleteTask,
} from "../../features/tasks/taskSlice";

import {
    Plus,
    SearchX,
    SlidersHorizontal,
} from "lucide-react";

import TaskCard from "./TaskCard";
import { isTaskOverdue } from "../../utils/taskUtils";
import Modal from "../common/Modal";
import { Trash2 } from "lucide-react";

const columns = [
    { id: "todo", title: "To Do", color: "bg-gray-400" },
    { id: "in-progress", title: "In Progress", color: "bg-blue-500" },
    { id: "done", title: "Done", color: "bg-green-500" },
];

const priorityOrder = {
    high: 1,
    medium: 2,
    low: 3,
};

function KanbanBoard({ onAddTask, onEditTask }) {
    const dispatch = useDispatch();

    const tasks = useSelector((state) => state.tasks.tasks);
    const searchQuery = useSelector(
        (state) => state.tasks.searchQuery
    );

    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [assigneeFilter, setAssigneeFilter] = useState("all");
    const [sortBy, setSortBy] = useState("default");
    const [dueDateFilter, setDueDateFilter] = useState("all");
    const [taskToDelete, setTaskToDelete] = useState(null);

    const assignees = [
        ...new Set(tasks.map((task) => task.assignee).filter(Boolean)),
    ];

    let filteredTasks = tasks.filter((task) => {
        const query = searchQuery.trim().toLowerCase();

        const searchableText = [
            task.id,
            task.title,
            task.description,
            task.priority,
            task.assignee,
            task.status,
            ...(task.tags || []),
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

        const matchesSearch =
            !query || searchableText.includes(query);

        const matchesStatus =
            statusFilter === "all" || task.status === statusFilter;

        const matchesPriority =
            priorityFilter === "all" ||
            task.priority === priorityFilter;

        const matchesAssignee =
            assigneeFilter === "all" ||
            task.assignee === assigneeFilter;

        const overdue = isTaskOverdue(task);

        const matchesDueDate =
            dueDateFilter === "all" ||
            (dueDateFilter === "overdue" && overdue) ||
            (dueDateFilter === "not-overdue" && !overdue);

        return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesAssignee &&
            matchesDueDate
        );
    });

    filteredTasks = [...filteredTasks].sort((a, b) => {
        if (sortBy === "dueDate") {
            return (a.dueDate || "9999-12-31").localeCompare(
                b.dueDate || "9999-12-31"
            );
        }

        if (sortBy === "priority") {
            return (
                (priorityOrder[a.priority] || 99) -
                (priorityOrder[b.priority] || 99)
            );
        }

        return 0;
    });

    // Reordering is disabled while the board is filtered or sorted.
    // This prevents visible indexes from changing the wrong task positions.
    const hasActiveViewControls =
        Boolean(searchQuery.trim()) ||
        statusFilter !== "all" ||
        priorityFilter !== "all" ||
        assigneeFilter !== "all" ||
        dueDateFilter !== "all" ||
        sortBy !== "default";

    const handleDragEnd = (result) => {
        const { destination, source, draggableId } = result;

        if (!destination || hasActiveViewControls) return;

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        dispatch(
            reorderTask({
                taskId: draggableId,
                destinationStatus: destination.droppableId,
                destinationIndex: destination.index,
            })
        );
    };

    // Open delete confirmation modal.
    const handleDeleteTask = (taskId) => {
        const task = tasks.find((item) => item.id === taskId);

        if (task) {
            setTaskToDelete(task);
        }
    };

    // Delete only after confirmation.
    const confirmDeleteTask = () => {
        if (!taskToDelete) return;

        dispatch(deleteTask(taskToDelete.id));
        setTaskToDelete(null);
    };

    // Cancel deletion.
    const cancelDeleteTask = () => {
        setTaskToDelete(null);
    };

    const clearFilters = () => {
        dispatch(setSearchQuery(""));
        setStatusFilter("all");
        setPriorityFilter("all");
        setAssigneeFilter("all");
        setSortBy("default");
        setDueDateFilter("all");
    };

    return (
        <div className="space-y-5">
            {/* Filters and sorting */}
            <div className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                    <SlidersHorizontal size={19} className="text-indigo-600" />
                    <h2 className="font-semibold text-slate-800">
                        Filter and Sort Tasks
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
                    <select
                        aria-label="Filter by status" value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Statuses</option>
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>

                    <select
                        aria-label="Filter by priority" value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Priorities</option>
                        <option value="high">High Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="low">Low Priority</option>
                    </select>

                    <select
                        aria-label="Filter by assignee" value={assigneeFilter}
                        onChange={(e) => setAssigneeFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Assignees</option>
                        {assignees.map((assignee) => (
                            <option key={assignee} value={assignee}>
                                {assignee}
                            </option>
                        ))}
                    </select>

                    <select
                        value={dueDateFilter}
                        onChange={(e) => setDueDateFilter(e.target.value)}
                        aria-label="Filter by due date"
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Due Dates</option>
                        <option value="overdue">Overdue Only</option>
                        <option value="not-overdue">Not Overdue</option>
                    </select>

                    <select
                        aria-label="Sort tasks" value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="default">Default Order</option>
                        <option value="dueDate">Earliest Due Date</option>
                        <option value="priority">Highest Priority</option>
                    </select>
                </div>

                <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                        Showing {filteredTasks.length} of {tasks.length} tasks
                    </p>

                    <button
                        type="button"
                        onClick={clearFilters}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                    >
                        Clear filters
                    </button>
                </div>

                {hasActiveViewControls && (
                    <p className="mt-2 text-xs text-amber-600">
                        Clear search and filters to enable drag-and-drop.
                    </p>
                )}
            </div>

            {/* Kanban board */}
            <DragDropContext onDragEnd={handleDragEnd}>
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                    {columns.map((column) => {
                        const columnTasks = filteredTasks.filter(
                            (task) => task.status === column.id
                        );

                        return (
                            <Droppable
                                key={column.id}
                                droppableId={column.id}
                            >
                                {(provided, snapshot) => (
                                    <section
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`min-w-0 min-h-[220px] xl:min-h-[450px] rounded-xl bg-slate-100 p-4 transition ${snapshot.isDraggingOver ? "bg-indigo-50" : ""
                                            }`}
                                    >
                                        <div className="mb-5 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`h-2.5 w-2.5 rounded-full ${column.color}`}
                                                />

                                                <h2 className="font-bold text-slate-800">
                                                    {column.title}
                                                </h2>

                                                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-gray-600">
                                                    {columnTasks.length}
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => onAddTask(column.id)}
                                                className="rounded-lg p-2 text-gray-500 hover:bg-white hover:text-indigo-600"
                                                aria-label={`Add task to ${column.title}`}
                                            >
                                                <Plus size={19} />
                                            </button>
                                        </div>

                                        <div className="space-y-3">
                                            {columnTasks.map((task, index) => (
                                                <Draggable
                                                    key={task.id}
                                                    draggableId={task.id}
                                                    index={index}
                                                    isDragDisabled={hasActiveViewControls}
                                                >
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            className={
                                                                snapshot.isDragging
                                                                    ? "rotate-2 opacity-90"
                                                                    : ""
                                                            }
                                                        >
                                                            <TaskCard
                                                                task={task}
                                                                onEdit={onEditTask}
                                                                onDelete={handleDeleteTask}
                                                            />
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}

                                            {provided.placeholder}

                                            {columnTasks.length === 0 && (
                                                <div className="rounded-lg border-2 border-dashed border-gray-300 p-6 text-center text-sm text-gray-400">
                                                    {filteredTasks.length === 0 ? (
                                                        <div className="flex flex-col items-center gap-2">
                                                            <SearchX size={22} />
                                                            <p>No matching tasks</p>
                                                        </div>
                                                    ) : (
                                                        <p>Drop tasks here</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </section>
                                )}
                            </Droppable>
                        );
                    })}
                </div>
            </DragDropContext>

            {/* Delete confirmation modal */}
            <Modal
                isOpen={Boolean(taskToDelete)}
                onClose={cancelDeleteTask}
                title="Delete Task"
            >
                <div className="space-y-5">
                    <div className="flex flex-col items-center text-center">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                            <Trash2 size={26} className="text-red-600" />
                        </div>

                        <h3 className="text-lg font-bold text-slate-800">
                            Are you sure?
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            You are about to delete the following task:
                        </p>

                        <div className="mt-3 w-full break-words rounded-lg border border-gray-200 bg-slate-50 p-3">
                            <p className="font-semibold text-slate-800">
                                {taskToDelete?.title}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                                {taskToDelete?.id}
                            </p>
                        </div>

                        <p className="mt-3 text-sm text-red-600">
                            This action cannot be undone.
                        </p>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <button
                            type="button"
                            onClick={cancelDeleteTask}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={confirmDeleteTask}
                            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                        >
                            <Trash2 size={16} />
                            Delete Task
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

export default KanbanBoard;
