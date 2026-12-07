import { lazy, Suspense } from "react";
import Settings from "./pages/Settings";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { useSelector } from "react-redux";

import Navbar from "./components/common/Navbar";
import Sidebar from "./components/common/Sidebar";

import Dashboard from "./pages/Dashboard";
const Board = lazy(() => import("./pages/Board"));
const Analytics = lazy(() => import("./pages/Analytics"));
import Workspace from "./pages/Workspace";
import Login from "./pages/Login";
import Register from "./pages/Register";

function ProtectedRoute() {
  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace />;
}

function PublicRoute() {
  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <Outlet />;
}

function AppLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">

      <div className="hidden md:block">
        <Sidebar />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">

        <Navbar />

        <main className="flex-1 overflow-x-auto p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<p className="p-4 text-sm text-gray-500">Loading page...</p>}>
            <Outlet />
          </Suspense>
        </main>

        <div className="sticky bottom-0 z-40 md:hidden">
          <Sidebar mobile />
        </div>

      </div>

    </div>
  );
}

function App() {
  return (
    <BrowserRouter basename="/proxy/5173">

      <Routes>

        {/* Initial page */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Public routes */}
        <Route element={<PublicRoute />}>

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

        </Route>

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>

          <Route element={<AppLayout />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/board"
              element={<Board />}
            />

            <Route
              path="/analytics"
              element={<Analytics />}
            />

            <Route
              path="/workspace"
              element={<Workspace />}
            />
            <Route path="/settings" element={<Settings />} />


          </Route>

        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
