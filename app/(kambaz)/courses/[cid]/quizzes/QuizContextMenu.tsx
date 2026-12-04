"use client";
import { useEffect, useRef, useState } from "react";
import { IoEllipsisVertical } from "react-icons/io5";
import { FaCopy, FaPencilAlt, FaSort, FaTrash } from "react-icons/fa";
import { FaCircleCheck } from "react-icons/fa6";
import { MdDoNotDisturbAlt } from "react-icons/md";
export type SortKey = "" | "name" | "due" | "available";
export default function QuizContextMenu({
  published,
  onEdit,
  onDelete,
  onTogglePublish,
  onCopy,
  onSort,
}: {
  published: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
  onCopy: () => void;
  onSort: (key: SortKey) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const choose = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  const item =
    "flex w-full items-center gap-2 border-0 bg-transparent px-3 py-1.5 text-left text-sm hover:bg-neutral-100";
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Quiz menu"
        aria-expanded={open}
        className="wd-quiz-context-menu-btn rounded border-0 bg-transparent p-1 hover:bg-neutral-200"
        onClick={() => setOpen(!open)}
      >
        <IoEllipsisVertical className="text-xl" />
      </button>
      {open && (
        <div
          role="menu"
          className="wd-quiz-context-menu absolute right-0 z-30 mt-1 w-56 rounded border border-neutral-300 bg-white py-1 shadow-lg"
        >
          <button type="button" role="menuitem" className={item} onClick={choose(onEdit)}>
            <FaPencilAlt className="text-neutral-600" /> Edit
          </button>
          <button type="button" role="menuitem" className={item} onClick={choose(onDelete)}>
            <FaTrash className="text-red-600" /> Delete
          </button>
          <button type="button" role="menuitem" className={item} onClick={choose(onTogglePublish)}>
            {published ? (
              <>
                <MdDoNotDisturbAlt className="text-neutral-600" /> Unpublish
              </>
            ) : (
              <>
                <FaCircleCheck className="text-green-600" /> Publish
              </>
            )}
          </button>
          <button type="button" role="menuitem" className={item} onClick={choose(onCopy)}>
            <FaCopy className="text-neutral-600" /> Copy to another course
          </button>
          <div className="my-1 border-t border-neutral-200" />
          <div className="flex items-center gap-2 px-3 py-1 text-xs font-semibold text-neutral-500 uppercase">
            <FaSort /> Sort quizzes by
          </div>
          <button type="button" role="menuitem" className={`${item} ps-8`} onClick={choose(() => onSort("name"))}>
            Name
          </button>
          <button type="button" role="menuitem" className={`${item} ps-8`} onClick={choose(() => onSort("due"))}>
            Due date
          </button>
          <button type="button" role="menuitem" className={`${item} ps-8`} onClick={choose(() => onSort("available"))}>
            Available date
          </button>
        </div>
      )}
    </div>
  );
}
