import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateProfile } from "../features/auth/authSlice";

export default function Settings() {
    const user = useSelector(state => state.auth.user);
    const dispatch = useDispatch();
    const [name, setName] = useState(user.name);
    const [message, setMessage] = useState("");

    function save(event) {
        event.preventDefault();

        const updatedName = name.trim();

        if (updatedName.length < 2) {
            setMessage("Enter a valid name.");
            return;
        }

        try {
            const key = "taskflow_demo_accounts";
            const accounts = JSON.parse(localStorage.getItem(key) || "[]");

            if (!accounts.some(account => account.id === user.id)) {
                setMessage("Profile editing is available for registered accounts.");
                return;
            }

            localStorage.setItem(key, JSON.stringify(
                accounts.map(account =>
                    account.id === user.id
                        ? { ...account, name: updatedName }
                        : account
                )
            ));

            dispatch(updateProfile({ name: updatedName }));
            setMessage("Profile updated successfully.");
        } catch {
            setMessage("Unable to update profile.");
        }
    }

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Settings</h1>
                <p className="mt-1 text-sm text-gray-500">
                    Manage your account information.
                </p>
            </div>

            <form onSubmit={save} className="space-y-5 rounded-xl border bg-white p-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-2xl font-bold text-indigo-700">
                    {user.name.charAt(0).toUpperCase()}
                </div>

                <label className="block text-sm font-medium">
                    Full name
                    <input
                        required
                        value={name}
                        maxLength={80}
                        onChange={event => setName(event.target.value)}
                        className="mt-2 w-full rounded-lg border px-3 py-2"
                    />
                </label>

                <label className="block text-sm font-medium">
                    Email address
                    <input
                        readOnly
                        value={user.email}
                        className="mt-2 w-full rounded-lg border bg-gray-50 px-3 py-2 text-gray-500"
                    />
                </label>

                <label className="block text-sm font-medium">
                    Account role
                    <input
                        readOnly
                        value={user.role}
                        className="mt-2 w-full rounded-lg border bg-gray-50 px-3 py-2 text-gray-500"
                    />
                </label>

                <button className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white">
                    Save Changes
                </button>

                {message && (
                    <p role="status" className="text-sm text-slate-600">
                        {message}
                    </p>
                )}
            </form>
        </div>
    );
}
