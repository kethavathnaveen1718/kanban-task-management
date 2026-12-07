import { useState } from "react";
import { useSelector } from "react-redux";
import { Plus, Trash2, Send } from "lucide-react";

export default function TaskExtras({
    subtasks = [],
    comments = [],
    onChange,
}) {
    const user = useSelector((state) => state.auth.user);
    const [subtaskTitle, setSubtaskTitle] = useState("");
    const [commentText, setCommentText] = useState("");

    const completed = subtasks.filter(
        (item) => item.isCompleted
    ).length;

    const progress = subtasks.length
        ? Math.round(completed / subtasks.length * 100)
        : 0;

    const addSubtask = () => {
        const title = subtaskTitle.trim();
        if (!title) return;

        onChange("subtasks", [
            ...subtasks,
            {
                id: crypto.randomUUID(),
                title,
                isCompleted: false,
            },
        ]);

        setSubtaskTitle("");
    };

    const toggleSubtask = (id) => {
        onChange(
            "subtasks",
            subtasks.map((item) =>
                item.id === id
                    ? { ...item, isCompleted: !item.isCompleted }
                    : item
            )
        );
    };

    const deleteSubtask = (id) => {
        onChange(
            "subtasks",
            subtasks.filter((item) => item.id !== id)
        );
    };

    const addComment = () => {
        const content = commentText.trim();
        if (!content || !user) return;

        onChange("comments", [
            ...comments,
            {
                id: crypto.randomUUID(),
                content,
                userId: user.id,
                userName: user.name || user.email,
                createdAt: new Date().toISOString(),
            },
        ]);

        setCommentText("");
    };

    return (
        <div className="space-y-5 border-t border-gray-200 pt-4">

            <section className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-800">
                        Subtasks
                    </h3>
                    <span className="text-xs text-gray-500">
                        {completed}/{subtasks.length} completed
                    </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {subtasks.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-lg border border-gray-200 p-2.5"
                    >
                        <input
                            type="checkbox"
                            checked={item.isCompleted}
                            onChange={() => toggleSubtask(item.id)}
                            aria-label={item.title}
                            className="h-4 w-4 accent-indigo-600"
                        />

                        <span className={`flex-1 break-words text-sm ${
                            item.isCompleted
                                ? "text-gray-400 line-through"
                                : "text-slate-700"
                        }`}>
                            {item.title}
                        </span>

                        <button
                            type="button"
                            onClick={() => deleteSubtask(item.id)}
                            aria-label="Delete subtask"
                            className="text-gray-400 hover:text-red-600"
                        >
                            <Trash2 size={15} />
                        </button>
                    </div>
                ))}

                <div className="flex gap-2">
                    <input
                        value={subtaskTitle}
                        onChange={(e) => setSubtaskTitle(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addSubtask();
                            }
                        }}
                        maxLength={150}
                        aria-label="New subtask"
                        placeholder="Add a checklist item"
                        className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />

                    <button
                        type="button"
                        onClick={addSubtask}
                        disabled={!subtaskTitle.trim()}
                        className="rounded-lg bg-indigo-600 px-3 text-white disabled:opacity-40"
                        aria-label="Add subtask"
                    >
                        <Plus size={18} />
                    </button>
                </div>
            </section>

            <section className="space-y-3 border-t border-gray-200 pt-4">
                <h3 className="text-sm font-semibold text-slate-800">
                    Comments ({comments.length})
                </h3>

                {comments.length === 0 && (
                    <p className="text-xs text-gray-500">
                        No comments yet.
                    </p>
                )}

                {comments.map((comment) => (
                    <div
                        key={comment.id}
                        className="rounded-lg border border-gray-200 p-3"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-700">
                                {comment.userName}
                            </span>

                            {comment.userId === user?.id && (
                                <button
                                    type="button"
                                    aria-label="Delete comment"
                                    onClick={() => onChange(
                                        "comments",
                                        comments.filter(
                                            (item) => item.id !== comment.id
                                        )
                                    )}
                                    className="text-gray-400 hover:text-red-600"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>

                        <p className="mt-1 text-xs text-gray-400">
                            {new Date(comment.createdAt).toLocaleString()}
                        </p>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-600">
                            {comment.content}
                        </p>
                    </div>
                ))}

                <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    aria-label="Comment"
                    rows={2}
                    maxLength={1000}
                    className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-indigo-500"
                />

                <button
                    type="button"
                    onClick={addComment}
                    disabled={!commentText.trim() || !user}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-40"
                >
                    <Send size={15} />
                    Add Comment
                </button>
            </section>
        </div>
    );
}
