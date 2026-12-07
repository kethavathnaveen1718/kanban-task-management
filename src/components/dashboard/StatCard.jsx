
function StatCard({ title, value, icon: Icon, color, description }) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                    {title}
                </p>

                <div className={`rounded-xl p-3 ${color}`}>
                    <Icon size={22} />
                </div>
            </div>

            <h2 className="mt-4 text-3xl font-bold text-slate-800">
                {value}
            </h2>

            <p className="mt-2 text-xs text-gray-500">
                {description}
            </p>
        </div>
    );
}

export default StatCard;
