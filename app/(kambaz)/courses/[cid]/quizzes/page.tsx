"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import { FaCaretDown, FaCircleCheck } from "react-icons/fa6";
import { IoRocketOutline } from "react-icons/io5";
import { MdDoNotDisturbAlt } from "react-icons/md";
import { isFaculty, useAccountContext } from "../../../account/AccountContext";
import QuizContextMenu, { type SortKey } from "./QuizContextMenu";
import { CopyQuizDialog, DeleteQuizDialog } from "./QuizDialogs";
import * as client from "./client";
import {
  availabilityOf,
  formatDate,
  type AttemptSummary,
  type Quiz,
} from "./types";
const sortValue = (quiz: Quiz, key: SortKey) => {
  if (key === "due") return quiz.dueDate ?? "9999";
  if (key === "available") return quiz.availableDate ?? "0000";
  return quiz.title.toLowerCase();
};
export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [scores, setScores] = useState<Record<string, AttemptSummary>>({});
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("");
  const [toDelete, setToDelete] = useState<Quiz | null>(null);
  const [toCopy, setToCopy] = useState<Quiz | null>(null);
  const [message, setMessage] = useState("");
  const fetchQuizzes = async () => {
    setQuizzes(await client.findQuizzesForCourse(cid));
    if (!faculty) {
      const attempts = await client.findMyLatestAttemptsForCourse(cid);
      setScores(Object.fromEntries(attempts.map((a) => [a.quiz, a])));
    }
    setLoaded(true);
  };
  useEffect(() => {
    fetchQuizzes();
  }, [cid, faculty]);
  const visibleQuizzes = useMemo(() => {
    const filtered = quizzes.filter((quiz) =>
      quiz.title.toLowerCase().includes(search.toLowerCase()),
    );
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) =>
      sortValue(a, sortKey).localeCompare(sortValue(b, sortKey)),
    );
  }, [quizzes, search, sortKey]);
  const addQuiz = async () => {
    const quiz = await client.createQuizForCourse(cid);
    router.push(`/courses/${cid}/quizzes/${quiz._id}/editor`);
  };
  const togglePublish = async (quiz: Quiz) => {
    const updated = await client.updateQuiz({
      _id: quiz._id,
      published: !quiz.published,
    });
    setQuizzes(quizzes.map((q) => (q._id === quiz._id ? updated : q)));
  };
  const deleteQuiz = async (quiz: Quiz) => {
    await client.deleteQuiz(quiz._id);
    setQuizzes(quizzes.filter((q) => q._id !== quiz._id));
    setToDelete(null);
  };
  const copyQuiz = async (quiz: Quiz, courseId: string) => {
    const copy = await client.copyQuiz(quiz._id, courseId);
    setToCopy(null);
    if (courseId === cid) setQuizzes([...quizzes, copy]);
    setMessage(`Copied "${quiz.title}".`);
  };
  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            id="wd-search-quiz"
            placeholder="Search for Quiz"
            aria-label="Search for Quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border border-neutral-300 py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            id="wd-sort-quizzes"
            aria-label="Sort quizzes"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm"
          >
            <option value="">Default order</option>
            <option value="name">Sort by name</option>
            <option value="due">Sort by due date</option>
            <option value="available">Sort by available date</option>
          </select>
          {faculty && (
            <button
              id="wd-add-quiz"
              type="button"
              onClick={addQuiz}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Quiz
            </button>
          )}
        </div>
      </div>
      {message && (
        <div className="mb-3 rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
          {message}
        </div>
      )}
      <h3
        id="wd-quizzes-title"
        className="m-0 flex items-center gap-2 border border-neutral-300 bg-neutral-200 p-3 text-lg font-semibold"
      >
        <FaCaretDown /> Assignment Quizzes
      </h3>
      {loaded && visibleQuizzes.length === 0 && (
        <div
          id="wd-quizzes-empty"
          className="border border-t-0 border-neutral-300 bg-white p-6 text-center text-neutral-600"
        >
          {quizzes.length > 0
            ? "No quizzes match your search."
            : faculty
              ? "No quizzes yet. Click the + Quiz button to add your first quiz."
              : "No quizzes are available in this course yet."}
        </div>
      )}
      <ul id="wd-quiz-list" className="m-0 list-none p-0">
        {visibleQuizzes.map((quiz) => {
          const availability = availabilityOf(quiz);
          const score = scores[quiz._id];
          return (
            <li
              key={quiz._id}
              className="wd-quiz-list-item flex items-start gap-3 border border-t-0 border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3"
            >
              <IoRocketOutline
                className={`mt-1 shrink-0 text-2xl ${
                  quiz.published ? "text-green-700" : "text-neutral-400"
                }`}
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/courses/${cid}/quizzes/${quiz._id}`}
                  className="wd-quiz-link font-semibold text-neutral-900 no-underline hover:underline"
                >
                  {quiz.title}
                </Link>
                <div className="mt-1 flex flex-wrap gap-x-2 text-sm text-neutral-600">
                  <span className="wd-quiz-availability font-semibold">
                    {availability.label}
                  </span>
                  {quiz.dueDate && (
                    <>
                      <span>|</span>
                      <span>
                        <b>Due</b> {formatDate(quiz.dueDate)}
                      </span>
                    </>
                  )}
                  <span>|</span>
                  <span>{quiz.points ?? 0} pts</span>
                  <span>|</span>
                  <span>
                    {quiz.questionCount ?? quiz.questions.length} Questions
                  </span>
                  {!faculty && score && (
                    <>
                      <span>|</span>
                      <span className="wd-quiz-score font-semibold text-neutral-900">
                        Score {score.score}/{score.totalPoints}
                      </span>
                    </>
                  )}
                </div>
              </div>
              {faculty && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    className="wd-quiz-publish-toggle border-0 bg-transparent p-1"
                    title={
                      quiz.published
                        ? "Published. Click to unpublish"
                        : "Unpublished. Click to publish"
                    }
                    aria-label={quiz.published ? "Unpublish quiz" : "Publish quiz"}
                    onClick={() => togglePublish(quiz)}
                  >
                    {quiz.published ? (
                      <FaCircleCheck className="text-xl text-green-600" />
                    ) : (
                      <MdDoNotDisturbAlt className="text-xl text-neutral-500" />
                    )}
                  </button>
                  <QuizContextMenu
                    published={quiz.published}
                    onEdit={() =>
                      router.push(`/courses/${cid}/quizzes/${quiz._id}`)
                    }
                    onDelete={() => setToDelete(quiz)}
                    onTogglePublish={() => togglePublish(quiz)}
                    onCopy={() => setToCopy(quiz)}
                    onSort={setSortKey}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {toDelete && (
        <DeleteQuizDialog
          title={toDelete.title}
          onCancel={() => setToDelete(null)}
          onConfirm={() => deleteQuiz(toDelete)}
        />
      )}
      {toCopy && (
        <CopyQuizDialog
          title={toCopy.title}
          currentCourseId={cid}
          onCancel={() => setToCopy(null)}
          onCopy={(courseId) => copyQuiz(toCopy, courseId)}
        />
      )}
    </div>
  );
}
