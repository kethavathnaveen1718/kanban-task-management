import { useState } from "react";
import { useSelector } from "react-redux";
import { Users, Plus, Trash2, ClipboardList, CheckCircle2 } from "lucide-react";

export default function Workspace() {
    const user = useSelector(state => state.auth.user);
    const tasks = useSelector(state => state.tasks.tasks);

    const storageKey = `kanban_workspace_${user.id}`;

    const [workspace, setWorkspace] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));
            if (saved && Array.isArray(saved.members)) return saved;
        } catch {
            // Use the default workspace if saved data is invalid.
        }

        return {
            name: "My Workspace",
            members: [],
        };
    });

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("Member");
    const [error, setError] = useState("");

    const members = [
        { ...user, role: "Admin" },
        ...workspace.members,
    ];

    function save(next) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(next));
            setWorkspace(next);
            setError("");
        } catch {
            setError("Unable to save workspace changes.");
        }
    }

    function addMember(event) {
        event.preventDefault();

        const normalizedEmail = email.trim().toLowerCase();

        if (!name.trim() || !normalizedEmail) {
            setError("Enter a name and email.");
            return;
        }

        if (members.some(member =>
            member.email.toLowerCase() === normalizedEmail
        )) {
            setError("This member already exists.");
            return;
        }

        save({
            ...workspace,
            members: [
                ...workspace.members,
                {
                    id: crypto.randomUUID(),
                    name: name.trim(),
                    email: normalizedEmail,
                    role,
                },
            ],
        });

        setName("");
        setEmail("");
        setRole("Member");
    }

    const stats = [
        { label: "Team Members", value: members.length, icon: Users },
        { label: "Total Tasks", value: tasks.length, icon: ClipboardList },
        {
            label: "Completed Tasks",
            value: tasks.filter(task => task.status === "done").length,
            icon: CheckCircle2,
        },
    ];

    const field = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500";

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Workspace
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    Manage your workspace and team directory.
                </p>
            </div>

            <section className="rounded-xl border bg-white p-5">
                <label className="mb-2 block text-sm font-semibold">
                    Workspace name
                </label>
                <input
                    className={field}
                    defaultValue={workspace.name}
                    maxLength={80}
                    onBlur={event => {
                        const value = event.target.value.trim();
                        if (value) save({ ...workspace, name: value });
                        else event.target.value = workspace.name;
                    }}
                    aria-label="Workspace name"
                />
                <p className="mt-2 text-xs text-gray-500">
                    Changes are saved when you leave the field.
                </p>
            </section>

            <div className="grid gap-4 sm:grid-cols-3">
                {stats.map(({ label, value, icon: Icon }) => (
                    <div key={label} className="flex items-center gap-4 rounded-xl border bg-white p-5">
                        <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                            <Icon size={22} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">{label}</p>
                            <p className="text-2xl font-bold">{value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <section className="rounded-xl border bg-white p-5">
                <h2 className="mb-4 font-semibold">Add team member</h2>

                <form onSubmit={addMember} className="grid gap-3 lg:grid-cols-4">
                    <input
                        required
                        value={name}
                        maxLength={80}
                        onChange={event => setName(event.target.value)}
                        placeholder="Full name"
                        aria-label="Member name"
                        className={field}
                    />

                    <input
                        required
                        type="email"
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                        placeholder="Email address"
                        aria-label="Member email"
                        className={field}
                    />

                    <select
                        value={role}
                        onChange={event => setRole(event.target.value)}
                        aria-label="Member role"
                        className={field}
                    >
                        <option>Member</option>
                        <option>Admin</option>
                    </select>

                    <button className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white">
                        <Plus size={17} />
                        Add Member
                    </button>
                </form>

                {error && (
                    <p role="alert" className="mt-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <p className="mt-3 text-xs text-gray-500">
                    Local team directory. Adding a member does not send an invitation.
                </p>
            </section>

            <section className="overflow-hidden rounded-xl border bg-white">
                <h2 className="border-b p-5 font-semibold">
                    Team Members
                </h2>

                {members.map(member => {
                    const assigned = tasks.filter(task =>
                        task.assignee === member.name
                    );

                    return (
                        <div key={member.id} className="flex flex-wrap items-center justify-between gap-4 border-b p-5 last:border-0">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                                    {member.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="break-all font-medium">{member.name}</p>
                                    <p className="break-all text-xs text-gray-500">{member.email}</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-4">
                                <span className="text-xs text-gray-500">
                                    {assigned.length} tasks
                                </span>

                                {member.id === user.id ? (
                                    <span className="text-sm font-medium text-indigo-600">
                                        Owner
                                    </span>
                                ) : (
                                    <>
                                        <select
                                            value={member.role}
                                            aria-label={`Role for ${member.name}`}
                                            className="rounded-lg border px-2 py-1 text-sm"
                                            onChange={event => save({
                                                ...workspace,
                                                members: workspace.members.map(item =>
                                                    item.id === member.id
                                                        ? { ...item, role: event.target.value }
                                                        : item
                                                ),
                                            })}
                                        >
                                            <option>Member</option>
                                            <option>Admin</option>
                                        </select>

                                        <button
                                            type="button"
                                            aria-label={`Remove ${member.name}`}
                                            className="text-red-500"
                                            onClick={() => {
                                                if (window.confirm(`Remove ${member.name}?`)) {
                                                    save({
                                                        ...workspace,
                                                        members: workspace.members.filter(item =>
                                                            item.id !== member.id
                                                        ),
                                                    });
                                                }
                                            }}
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
            </section>
        </div>
    );
}
