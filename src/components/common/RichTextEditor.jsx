import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import DOMPurify from "dompurify";
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Strikethrough,
    Undo2,
    Redo2,
} from "lucide-react";

export default function RichTextEditor({
    value,
    onChange,
}) {
    const editor = useEditor({
        extensions: [StarterKit],
        content: DOMPurify.sanitize(value || ""),
        editorProps: {
            attributes: {
                class: "min-h-28 p-3 text-sm outline-none [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5",
                "aria-label": "Task description",
                id: "description",
                role: "textbox",
                "aria-multiline": "true",
            },
        },
        onUpdate: ({ editor }) => {
            onChange(
                DOMPurify.sanitize(editor.getHTML()),
                editor.getText()
            );
        },
    });

    if (!editor) return null;

    const tools = [
        [Bold, "Bold", () => editor.chain().focus().toggleBold().run()],
        [Italic, "Italic", () => editor.chain().focus().toggleItalic().run()],
        [Strikethrough, "Strike", () => editor.chain().focus().toggleStrike().run()],
        [List, "Bullet list", () => editor.chain().focus().toggleBulletList().run()],
        [ListOrdered, "Numbered list", () => editor.chain().focus().toggleOrderedList().run()],
        [Undo2, "Undo", () => editor.chain().focus().undo().run()],
        [Redo2, "Redo", () => editor.chain().focus().redo().run()],
    ];

    return (
        <div className="overflow-hidden rounded-lg border border-gray-300">
            <div className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-50 p-2">
                {tools.map(([Icon, label, action]) => (
                    <button
                        key={label}
                        type="button"
                        title={label}
                        aria-label={label}
                        onClick={action}
                        className="rounded p-2 text-gray-600 hover:bg-indigo-100 hover:text-indigo-700"
                    >
                        <Icon size={16} />
                    </button>
                ))}
            </div>

            <EditorContent editor={editor} />
        </div>
    );
}
