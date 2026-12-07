
import { createSlice } from "@reduxjs/toolkit";
import { initialTasks } from "../../data/dummyTasks";

const initialState = {
  tasks: initialTasks,
  searchQuery: "",
};

// Update completion timestamp when task status changes.
function updateCompletionTimestamp(task, previousStatus, timestamp) {
  if (task.status === "done") {
    if (previousStatus !== "done") {
      task.completedAt = timestamp;
    }
  } else {
    task.completedAt = null;
  }
}

const taskSlice = createSlice({
  name: "tasks",
  initialState,

  reducers: {
    // Add a new task.
    addTask: {
      reducer: (state, action) => {
        const task = {
          ...action.payload,
          subtasks: action.payload.subtasks ?? [],
          comments: action.payload.comments ?? [],
          completedAt:
            action.payload.status === "done"
              ? action.meta.timestamp
              : null,
        };

        state.tasks.push(task);
      },

      prepare: (task) => ({
        payload: task,
        meta: {
          timestamp: new Date().toISOString(),
        },
      }),
    },

    // Update existing task.
    updateTask: {
      reducer: (state, action) => {
        const { id, updates } = action.payload;

        const task = state.tasks.find(
          (task) => task.id === id
        );

        if (task) {
          const previousStatus = task.status;
          const previousCompletedAt = task.completedAt;

          Object.assign(task, updates);

          // Preserve completion history during normal edits.
          task.completedAt = previousCompletedAt ?? null;

          updateCompletionTimestamp(
            task,
            previousStatus,
            action.meta.timestamp
          );
        }
      },

      prepare: (payload) => ({
        payload,
        meta: {
          timestamp: new Date().toISOString(),
        },
      }),
    },

    // Delete a task.
    deleteTask: (state, action) => {
      state.tasks = state.tasks.filter(
        (task) => task.id !== action.payload
      );
    },

    // Move task between statuses.
    moveTask: {
      reducer: (state, action) => {
        const { id, newStatus } = action.payload;

        const task = state.tasks.find(
          (task) => task.id === id
        );

        if (task) {
          const previousStatus = task.status;

          task.status = newStatus;

          updateCompletionTimestamp(
            task,
            previousStatus,
            action.meta.timestamp
          );
        }
      },

      prepare: (payload) => ({
        payload,
        meta: {
          timestamp: new Date().toISOString(),
        },
      }),
    },

    // Reorder tasks within or between columns.
    reorderTask: {
      reducer: (state, action) => {
        const {
          taskId,
          destinationStatus,
          destinationIndex,
        } = action.payload;

        const sourceIndex = state.tasks.findIndex(
          (task) => task.id === taskId
        );

        if (sourceIndex === -1) return;

        // Remove task from its current position.
        const [movedTask] = state.tasks.splice(
          sourceIndex,
          1
        );

        const previousStatus = movedTask.status;

        // Update task status.
        movedTask.status = destinationStatus;

        // Record or clear completion timestamp.
        updateCompletionTimestamp(
          movedTask,
          previousStatus,
          action.meta.timestamp
        );

        // Find tasks in the destination column.
        const destinationTasks = state.tasks.filter(
          (task) => task.status === destinationStatus
        );

        // Find the task that should follow the moved task.
        const targetTask =
          destinationTasks[destinationIndex];

        let insertionIndex;

        if (targetTask) {
          insertionIndex = state.tasks.findIndex(
            (task) => task.id === targetTask.id
          );
        } else {
          // Insert after the last task in the column.
          const lastTask =
            destinationTasks[destinationTasks.length - 1];

          insertionIndex = lastTask
            ? state.tasks.findIndex(
              (task) => task.id === lastTask.id
            ) + 1
            : state.tasks.length;
        }

        state.tasks.splice(
          insertionIndex,
          0,
          movedTask
        );
      },

      prepare: (payload) => ({
        payload,
        meta: {
          timestamp: new Date().toISOString(),
        },
      }),
    },

    // Global task search.
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
  },
});

export const {
  addTask,
  updateTask,
  deleteTask,
  moveTask,
  reorderTask,
  setSearchQuery,
} = taskSlice.actions;

export default taskSlice.reducer;
