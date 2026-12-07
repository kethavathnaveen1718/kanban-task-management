
import { useEffect, useId } from "react";
import { X } from "lucide-react";

function Modal({
    isOpen,
    onClose,
    title,
    children,
    size = "max-w-lg",
}) {
    const titleId = useId();

    useEffect(() => {
        if (!isOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const handleKey = event => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleKey);
        return () => {
            document.body.style.overflow = previous;
            document.removeEventListener("keydown", handleKey);
        };
    }, [isOpen, onClose]);
    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            {/* Modal container */}
            <div
                role="dialog" aria-modal="true" aria-labelledby={titleId}
                className={`w-full ${size} max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl`}
                onClick={(event) => event.stopPropagation()}
            >
                {/* Modal header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4 sm:px-6">
                    <h2 id={titleId} className="text-lg font-bold text-slate-800">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                        aria-label="Close modal"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Modal body */}
                <div className="p-4 sm:p-6">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default Modal;
