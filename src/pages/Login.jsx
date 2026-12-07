import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../features/auth/authSlice";
import { authenticate } from "../utils/demoAuth";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";

function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        rememberMe: false,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState(location.state?.message || "");

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: "",
            general: "",
        }));

        setMessage("");
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = "Email address is required.";
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                formData.email.trim()
            )
        ) {
            newErrors.email = "Enter a valid email address.";
        }

        if (!formData.password) {
            newErrors.password = "Password is required.";
        } else if (formData.password.length < 6) {
            newErrors.password =
                "Password must contain at least 6 characters.";
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");

        const validationErrors = validateForm();
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        try {
            const user = await authenticate(
                formData.email,
                formData.password
            );

            dispatch(loginSuccess({
                user,
                rememberMe: formData.rememberMe,
            }));

            navigate("/dashboard", {
                replace: true,
            });

        } catch (error) {
            setErrors({
                general: error.message || "Invalid email or password.",
            });
        }
    };


    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">

            <div className="w-full max-w-md">

                {/* Kanban Board for Task Management branding */}
                <div className="mb-7 text-center">

                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white shadow-lg">
                        K
                    </div>

                    <h1 className="text-2xl font-bold text-slate-800">
                        Kanban Board for Task Management
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage your work efficiently
                    </p>

                </div>

                {/* Login card */}
                <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

                    <div className="mb-7 text-center">

                        <h2 className="text-2xl font-bold text-slate-800">
                            Welcome back
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Sign in to your workspace
                        </p>

                    </div>

                    {/* General error */}
                    {errors.general && (
                        <div
                            role="alert"
                            className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                        >
                            <AlertCircle
                                size={18}
                                className="shrink-0"
                            />

                            {errors.general}
                        </div>
                    )}

                    {/* Success message */}
                    {message && (
                        <div
                            role="status"
                            className="mb-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                        >
                            <CheckCircle2
                                size={18}
                                className="shrink-0"
                            />

                            {message}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                        noValidate
                    >

                        {/* Email field */}
                        <div>

                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Email address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={19}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                    required
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={
                                        errors.email
                                            ? "email-error"
                                            : undefined
                                    }
                                    className={`w-full rounded-lg border bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-indigo-100 ${
                                        errors.email
                                            ? "border-red-500"
                                            : "border-gray-300 focus:border-indigo-500"
                                    }`}
                                />

                            </div>

                            {errors.email && (
                                <p
                                    id="email-error"
                                    className="mt-1.5 text-xs text-red-600"
                                >
                                    {errors.email}
                                </p>
                            )}

                        </div>

                        {/* Password field */}
                        <div>

                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Password
                            </label>

                            <div className="relative">

                                <LockKeyhole
                                    size={19}
                                    className="absolute left-3 top-3.5 text-gray-400"
                                />

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password
                                            ? "password-error"
                                            : undefined
                                    }
                                    className={`w-full rounded-lg border bg-white py-3 pl-10 pr-12 text-sm outline-none transition focus:ring-2 focus:ring-indigo-100 ${
                                        errors.password
                                            ? "border-red-500"
                                            : "border-gray-300 focus:border-indigo-500"
                                    }`}
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute right-3 top-3.5 text-gray-400 hover:text-indigo-600"
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>

                            </div>

                            {errors.password && (
                                <p
                                    id="password-error"
                                    className="mt-1.5 text-xs text-red-600"
                                >
                                    {errors.password}
                                </p>
                            )}

                        </div>

                        {/* Remember me */}
                        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">

                            <input
                                type="checkbox"
                                name="rememberMe"
                                checked={formData.rememberMe}
                                onChange={handleChange}
                                className="h-4 w-4 accent-indigo-600"
                            />

                            Remember me

                        </label>

                        {/* Sign in button */}
                        <button
                            type="submit"
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        >
                            Sign In
                            <ArrowRight size={18} />
                        </button>

                    </form>

                    {/* Registration link */}
                    <p className="mt-6 text-center text-sm text-gray-500">
                        Don't have an account?{" "}

                        <Link
                            to="/register"
                            className="font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                            Create account
                        </Link>
                    </p>

                </section>

                {/* Footer */}
                <p className="mt-6 text-center text-xs text-gray-400">
                    © {new Date().getFullYear()} Kanban Board for Task Management.
                    All rights reserved.
                </p>

            </div>

        </main>
    );
}

export default Login;
