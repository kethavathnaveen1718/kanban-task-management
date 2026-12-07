export function isTaskOverdue(task) {
    if (!task || !task.dueDate || task.status === "done") {
        return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
        return false;
    }

    const dueDate = new Date(`${task.dueDate}T00:00:00Z`);

    if (
        Number.isNaN(dueDate.getTime()) ||
        dueDate.toISOString().slice(0, 10) !== task.dueDate
    ) {
        return false;
    }

    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    const today = `${year}-${month}-${day}`;

    return task.dueDate < today;
}
