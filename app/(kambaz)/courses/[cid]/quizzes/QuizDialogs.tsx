"use client";
import { useEffect, useState, type ReactNode } from "react";
import * as coursesClient from "../../client";
function Dialog({
  id,
  title,
  onClose,
  children,
  footer,
}: {
  id: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div
      id={id}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
          <h3 className="m-0 text-lg font-semibold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="border-0 bg-transparent text-2xl leading-none text-neutral-500"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="px-4 py-3">{children}</div>
        <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
          {footer}
        </div>
      </div>
    </div>
  );
}
const cancelClass =
  "rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm";
export function DeleteQuizDialog({
  title,
  onCancel,
  onConfirm,
}: {
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      id="wd-delete-quiz-dialog"
      title="Delete Quiz"
      onClose={onCancel}
      footer={
        <>
          <button type="button" onClick={onCancel} className={cancelClass}>
            Cancel
          </button>
          <button
            type="button"
            id="wd-delete-quiz-yes"
            onClick={onConfirm}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Delete
          </button>
        </>
      }
    >
      <p className="m-0">
        Delete <b>{title}</b>? Its questions and every student attempt will be
        removed.
      </p>
    </Dialog>
  );
}
export function CopyQuizDialog({
  title,
  currentCourseId,
  onCancel,
  onCopy,
}: {
  title: string;
  currentCourseId: string;
  onCancel: () => void;
  onCopy: (courseId: string) => void;
}) {
  const [courses, setCourses] = useState<{ _id: string; name: string }[]>([]);
  const [courseId, setCourseId] = useState("");
  useEffect(() => {
    const load = async () => {
      const mine = await coursesClient.findMyCourses();
      setCourses(mine);
      const other = mine.find((c: { _id: string }) => c._id !== currentCourseId);
      setCourseId((other ?? mine[0])?._id ?? "");
    };
    load();
  }, [currentCourseId]);
  return (
    <Dialog
      id="wd-copy-quiz-dialog"
      title="Copy Quiz"
      onClose={onCancel}
      footer={
        <>
          <button type="button" onClick={onCancel} className={cancelClass}>
            Cancel
          </button>
          <button
            type="button"
            id="wd-copy-quiz-confirm"
            disabled={!courseId}
            onClick={() => onCopy(courseId)}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          >
            Copy
          </button>
        </>
      }
    >
      <p className="mt-0 mb-2">
        Copy <b>{title}</b> into one of your courses. The copy starts
        unpublished.
      </p>
      <label htmlFor="wd-copy-quiz-course" className="mb-1 block text-sm font-medium">
        Course
      </label>
      <select
        id="wd-copy-quiz-course"
        value={courseId}
        onChange={(e) => setCourseId(e.target.value)}
        className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm"
      >
        {courses.map((course) => (
          <option key={course._id} value={course._id}>
            {course.name}
            {course._id === currentCourseId ? " (this course)" : ""}
          </option>
        ))}
      </select>
    </Dialog>
  );
}
