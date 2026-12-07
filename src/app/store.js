import { configureStore } from "@reduxjs/toolkit";

import taskReducer from "../features/tasks/taskSlice";

import authReducer, {
  saveAuthSession,
} from "../features/auth/authSlice";

const loadTasks = () => {
  try {
    const savedTasks = localStorage.getItem(
      "kanban_tasks"
    );

    const parsed = savedTasks
      ? JSON.parse(savedTasks)
      : undefined;

    return Array.isArray(parsed)
      ? parsed
      : undefined;
  } catch (error) {
    console.error("Unable to load saved tasks:", error);
    return undefined;
  }
};

const savedTasks = loadTasks();

export const store = configureStore({
  reducer: {
    tasks: taskReducer,
    auth: authReducer,
  },

  preloadedState: savedTasks
    ? {
        tasks: {
          tasks: savedTasks,
          searchQuery: "",
        },
      }
    : undefined,
});

let previousTasks = store.getState().tasks.tasks;
let previousAuth = store.getState().auth;

store.subscribe(() => {
  const state = store.getState();

  if (state.tasks.tasks !== previousTasks) {
    previousTasks = state.tasks.tasks;

    try {
      localStorage.setItem(
        "kanban_tasks",
        JSON.stringify(previousTasks)
      );
    } catch (error) {
      console.error("Unable to save tasks:", error);
    }
  }

  if (state.auth !== previousAuth) {
    previousAuth = state.auth;
    saveAuthSession(state.auth);
  }
});
