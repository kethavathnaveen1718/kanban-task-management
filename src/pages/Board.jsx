import TaskExtras from "../components/kanban/TaskExtras";
import RichTextEditor from "../components/common/RichTextEditor";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus } from "lucide-react";

import KanbanBoard from "../components/kanban/KanbanBoard";
import Modal from "../components/common/Modal";

import {
    addTask,
    updateTask,
} from "../features/tasks/taskSlice";

const emptyForm = {
    title: "",
    description: "",
    descriptionHtml: "",
    subtasks: [],
    comments: [],
    priority: "medium",
    assignee: "",
    dueDate: "",
    tags: "",
};

// Validate task form fields.
function validateForm(data) {
    const errors = {};

    if (!data.title.trim()) {
        errors.title = "Task title is required.";
    } else if (data.title.trim().length < 3) {
        errors.title = "Title must contain at least 3 characters.";
    } else if (data.title.trim().length > 100) {
        errors.title = "Title cannot exceed 100 characters.";
    }

    if (data.description.trim().length > 500) {
        errors.description = "Description cannot exceed 500 characters.";
    }

    if (!data.assignee.trim()) {
        errors.assignee = "Assignee is required.";
    }

    if (!data.dueDate) {
        errors.dueDate = "Due date is required.";
    } else {
        const date = new Date(`${data.dueDate}T00:00:00Z`);

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== data.dueDate
        ) {
            errors.dueDate = "Please enter a valid date.";
        }
    }

    if (!["low", "medium", "high"].includes(data.priority)) {
        errors.priority = "Please select a valid priority.";
    }

    return errors;
}

// Reusable field error message.
function FieldError({ name, message }) {
    if (!message) return null;

    return (
        <p
            id={`${name}-error`}
            role="alert"
            className="mt-1 text-xs font-medium text-red-600"
        >
            {message}
        </p>
    );
}

function Board() {
    const dispatch = useDispatch();

    const tasks = useSelector((state) => state.tasks.tasks);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState("todo");
    const [formData, setFormData] = useState(emptyForm);
    const [errors, setErrors] = useState({});

    // Open Create Task modal.
    const handleAddTask = (status = "todo") => {
        setEditingTask(null);
        setSelectedStatus(status);
        setFormData(emptyForm);
        setErrors({});
        setIsModalOpen(true);
    };

    // Open Edit Task modal.
    const handleEditTask = (task) => {
        setEditingTask(task);

        setFormData({
            title: task.title || "",
            description: task.description || "",
            descriptionHtml: task.descriptionHtml || "",
            subtasks: task.subtasks || [],
            comments: task.comments || [],
            priority: task.priority || "medium",
            assignee: task.assignee || "",
            dueDate: task.dueDate || "",
            tags: (task.tags || []).join(", "),
        });

        setErrors({});
        setIsModalOpen(true);
    };

    // Close and reset modal.
    const handleClose = () => {
        setIsModalOpen(false);
        setEditingTask(null);
        setFormData(emptyForm);
        setErrors({});
    };

    // Update form fields.
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        // Revalidate fields that already have an error.
        if (errors[name]) {
            const nextErrors = validateForm({
                ...formData,
                [name]: value,
            });

            setErrors((previous) => ({
                ...previous,
                [name]: nextErrors[name] || "",
            }));
        }
    };

    // Save task after successful validation.
    const handleSubmit = (event) => {
        event.preventDefault();

        const validationErrors = validateForm(formData);

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        // Remove empty and duplicate tags.
        const uniqueTags = formData.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
            .filter(
                (tag, index, allTags) =>
                    allTags.findIndex(
                        (item) => item.toLowerCase() === tag.toLowerCase()
                    ) === index
            );

        const taskData = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            descriptionHtml: formData.descriptionHtml,
            subtasks: formData.subtasks,
            comments: formData.comments,
            priority: formData.priority,
            assignee: formData.assignee.trim(),
            dueDate: formData.dueDate,
            tags: uniqueTags,
        };

        if (editingTask) {
            dispatch(
                updateTask({
                    id: editingTask.id,
                    updates: taskData,
                })
            );
        } else {
            dispatch(
                addTask({
                    id: `TASK-${Date.now()}`,
                    ...taskData,
                    status: selectedStatus,
                })
            );
        }

        handleClose();
    };

    // Apply red borders to invalid fields.
    const inputClass = (field) =>
        `w-full rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 ${errors[field]
            ? "border-red-500 focus:ring-red-100"
            : "border-gray-300 focus:border-indigo-500 focus:ring-indigo-100"
        }`;

    return (
        <div className="space-y-6">

            {/* Board heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        My Kanban Board
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Organize and track your team's work.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => handleAddTask("todo")}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                    <Plus size={18} />
                    Create Task
                </button>
            </div>

            {/* Board statistics */}
            <div className="flex flex-wrap gap-5 text-sm text-gray-500">
                <span>
                    Total tasks:{" "}
                    <strong className="text-slate-800">
                        {tasks.length}
                    </strong>
                </span>

                <span>
                    Completed:{" "}
                    <strong className="text-green-600">
                        {tasks.filter((task) => task.status === "done").length}
                    </strong>
                </span>
            </div>

            {/* Kanban Board */}
            <KanbanBoard
                onAddTask={handleAddTask}
                onEditTask={handleEditTask}
            />

            {/* Create/Edit Task Modal */}
            <Modal
                isOpen={isModalOpen}
                size="max-w-2xl"
                onClose={handleClose}
                title={editingTask ? "Edit Task" : "Create New Task"}
            >
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-4"
                >

                    {/* Task title */}
                    <div>
                        <label
                            htmlFor="title"
                            className="mb-1 block text-sm font-medium text-gray-700"
                        >
                            Task Title *
                        </label>

                        <input
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter task title"
                            required
                            aria-invalid={Boolean(errors.title)}
                            aria-describedby={errors.title ? "title-error" : undefined}
                            className={inputClass("title")}
                        />

                        <FieldError name="title" message={errors.title} />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {formData.title.length}/100
                        </p>
                    </div>

                    {/* Description */}
                    <div>
                        <label
                            htmlFor="description"
                            className="mb-1 block text-sm font-medium text-gray-700"
                        >
                            Description
                        </label>

                        <RichTextEditor
                            value={formData.descriptionHtml || formData.description.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}
                            onChange={(html, text) => {
                                setFormData(previous => ({
                                    ...previous,
                                    description: text,
                                    descriptionHtml: html,
                                }));
                            }}
                        />

                        <FieldError
                            name="description"
                            message={errors.description}
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {formData.description.length}/500
                        </p>
                    </div>

                    {/* Priority and assignee */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <div>
                            <label
                                htmlFor="priority"
                                className="mb-1 block text-sm font-medium text-gray-700"
                            >
                                Priority
                            </label>

                            <select
                                id="priority"
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                aria-invalid={Boolean(errors.priority)}
                                aria-describedby={
                                    errors.priority ? "priority-error" : undefined
                                }
                                className={inputClass("priority")}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>

                            <FieldError
                                name="priority"
                                message={errors.priority}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="assignee"
                                className="mb-1 block text-sm font-medium text-gray-700"
                            >
                                Assignee *
                            </label>

                            <input
                                id="assignee"
                                name="assignee"
                                value={formData.assignee}
                                onChange={handleChange}
                                placeholder="Enter assignee"
                                required
                                aria-invalid={Boolean(errors.assignee)}
                                aria-describedby={
                                    errors.assignee ? "assignee-error" : undefined
                                }
                                className={inputClass("assignee")}
                            />

                            <FieldError
                                name="assignee"
                                message={errors.assignee}
                            />
                        </div>

                    </div>

                    {/* Due date */}
                    <div>
                        <label
                            htmlFor="dueDate"
                            className="mb-1 block text-sm font-medium text-gray-700"
                        >
                            Due Date *
                        </label>

                        <input
                            id="dueDate"
                            type="date"
                            name="dueDate"
                            value={formData.dueDate}
                            onChange={handleChange}
                            required
                            aria-invalid={Boolean(errors.dueDate)}
                            aria-describedby={
                                errors.dueDate ? "dueDate-error" : undefined
                            }
                            className={inputClass("dueDate")}
                        />

                        <FieldError
                            name="dueDate"
                            message={errors.dueDate}
                        />
                    </div>

                    {/* Tags */}
                    <div>
                        <label
                            htmlFor="tags"
                            className="mb-1 block text-sm font-medium text-gray-700"
                        >
                            Tags
                        </label>

                        <input
                            id="tags"
                            name="tags"
                            value={formData.tags}
                            onChange={handleChange}
                            placeholder="React, Frontend, UI"
                            className={inputClass("tags")}
                        />

                        <p className="mt-1 text-xs text-gray-400">
                            Separate multiple tags with commas.
                            Duplicate tags are removed automatically.
                        </p>
                    </div>

                    <TaskExtras
                        subtasks={formData.subtasks}
                        comments={formData.comments}
                        onChange={(field, value) =>
                            setFormData(previous => ({
                                ...previous,
                                [field]: value,
                            }))
                        }
                    />

                    {/* Modal actions */}
                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                            {editingTask ? "Save Changes" : "Create Task"}
                        </button>
                    </div>

                </form>
            </Modal>
        </div>
    );
}

export default Board;
