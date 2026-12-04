"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { FaCircleCheck } from "react-icons/fa6";
import { MdDoNotDisturbAlt } from "react-icons/md";
import { isFaculty, useAccountContext } from "../../../../../account/AccountContext";
import { useQuizEditorStore } from "../../../../../store/quizEditorStore";
import * as client from "../../client";
import { dateProblem, totalPoints } from "../../types";
export default function QuizEditorLayout({ children }: { children: ReactNode }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const quiz = useQuizEditorStore((state) => state.quiz);
  const setQuiz = useQuizEditorStore((state) => state.setQuiz);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const listUrl = `/courses/${cid}/quizzes`;
  const editorUrl = `${listUrl}/${qid}/editor`;
  useEffect(() => {
    if (!isFaculty(currentUser)) {
      router.replace(`${listUrl}/${qid}`);
      return;
    }
    // Always start from the saved quiz so Cancel really discards edits.
    setQuiz(null);
    client.findQuizById(qid).then(setQuiz);
  }, [qid, currentUser]);
  // A save error is out of date as soon as the quiz is edited again.
  useEffect(() => {
    setError("");
  }, [quiz]);
  if (!quiz || quiz._id !== qid) return null;
  const save = async (publish: boolean) => {
    if (!quiz.title.trim()) {
      setError("The quiz needs a title.");
      return;
    }
    const problem = dateProblem(quiz);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      await client.updateQuiz(publish ? { ...quiz, published: true } : quiz);
      router.push(publish ? listUrl : `${listUrl}/${qid}`);
    } catch (e: unknown) {
      const message = (e as { response?: { data?: { message?: string } } })
        .response?.data?.message;
      setError(message ?? "Could not save the quiz. Try again.");
      setSaving(false);
    }
  };
  const tabs = [
    { label: "Details", href: editorUrl, active: pathname === editorUrl },
    {
      label: "Questions",
      href: `${editorUrl}/questions`,
      active: pathname.startsWith(`${editorUrl}/questions`),
    },
  ];
  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      <div className="mb-2 flex items-center justify-end gap-4 text-sm">
        <span>
          Points <b id="wd-quiz-editor-points">{totalPoints(quiz.questions)}</b>
        </span>
        <span className="inline-flex items-center gap-1 text-neutral-600">
          {quiz.published ? (
            <>
              <FaCircleCheck className="text-green-600" /> Published
            </>
          ) : (
            <>
              <MdDoNotDisturbAlt /> Not Published
            </>
          )}
        </span>
      </div>
      <nav className="mb-4 flex gap-1 border-b border-neutral-300" aria-label="Quiz editor tabs">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            id={`wd-quiz-editor-tab-${tab.label.toLowerCase()}`}
            aria-current={tab.active ? "page" : undefined}
            className={`-mb-px rounded-t border px-4 py-2 no-underline ${
              tab.active
                ? "border-neutral-300 border-b-white bg-white text-neutral-900"
                : "border-transparent text-red-600"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {children}
      {error && (
        <div className="mt-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-neutral-300 pt-4">
        <Link
          id="wd-quiz-cancel"
          href={listUrl}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline"
        >
          Cancel
        </Link>
        <button
          type="button"
          id="wd-quiz-save-publish"
          disabled={saving}
          onClick={() => save(true)}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 disabled:opacity-50"
        >
          Save &amp; Publish
        </button>
        <button
          type="button"
          id="wd-quiz-save"
          disabled={saving}
          onClick={() => save(false)}
          className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Save
        </button>
      </div>
    </div>
  );
}
