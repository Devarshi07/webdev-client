"use client";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import "./quizzes.css";
// Quill touches `document`, so it only loads in the browser.
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-40 rounded border border-neutral-300 bg-neutral-50" />
  ),
});
const MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "blockquote", "code-block"],
    ["clean"],
  ],
};
export function RichTextEditor({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (html: string) => void;
}) {
  return (
    <div id={id} className="wd-rich-text bg-white">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={MODULES}
      />
    </div>
  );
}
// Shows HTML written with the editor, using Quill's own styles so lists
// and headings look the same as while editing.
export function HtmlContent({
  html,
  className = "",
}: {
  html: string;
  className?: string;
}) {
  if (!html || html === "<p><br></p>") return null;
  return (
    <div className={`ql-snow ${className}`}>
      <div
        className="ql-editor wd-html-content"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
