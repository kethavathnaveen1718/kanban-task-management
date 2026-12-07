import { createSlice } from "@reduxjs/toolkit";

import {
  loadSession,
  saveSession,
  clearSession,
} from "../../utils/demoAuth";

const session = loadSession();

const initialState = {
  user: session?.user || null,
  isAuthenticated: Boolean(session?.user),
  rememberMe: session?.rememberMe || false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.rememberMe =
        Boolean(action.payload.rememberMe);
    },

    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.rememberMe = false;
    },

    updateProfile: (state, action) => {
      if (state.user) {
        Object.assign(state.user, action.payload);
      }
    },
  },
});

export const {
  loginSuccess,
  logout,
  updateProfile,
} = authSlice.actions;

export const selectCurrentUser = (state) =>
  state.auth.user;

export const selectIsAuthenticated = (state) =>
  state.auth.isAuthenticated;

export function saveAuthSession(auth) {
  if (auth.isAuthenticated && auth.user) {
    saveSession(auth.user, auth.rememberMe);
  } else {
    clearSession();
  }
}

export default authSlice.reducer;
