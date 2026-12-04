"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { isFaculty, useAccountContext } from "../../../../../account/AccountContext";
import QuizResults from "../../QuizResults";
import * as client from "../../client";
import {
  formatDate,
  maxAttempts,
  totalPoints,
  type Quiz,
  type Submission,
} from "../../types";
const fullName = (user: Submission["user"]) =>
  `${user.firstName} ${user.lastName}`.trim() || user.username;
export default function StudentResults() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [attemptIndex, setAttemptIndex] = useState(0);
  const quizUrl = `/courses/${cid}/quizzes/${qid}`;
  useEffect(() => {
    if (!isFaculty(currentUser)) {
      router.replace(quizUrl);
      return;
    }
    const load = async () => {
      setQuiz(await client.findQuizById(qid));
      setSubmissions(await client.findSubmissions(qid));
    };
    load();
  }, [qid, currentUser]);
  if (!quiz) return null;
  const taken = submissions.filter((s) => s.attempts.length > 0);
  const lastScores = taken.map((s) => s.attempts[s.attempts.length - 1].score);
  const average =
    lastScores.length > 0
      ? (lastScores.reduce((sum, score) => sum + score, 0) / lastScores.length).toFixed(1)
      : null;
  const selected = submissions.find((s) => s.user._id === selectedUser);
  const selectedAttempt = selected?.attempts[attemptIndex];
  const view = (submission: Submission) => {
    setSelectedUser(submission.user._id);
    setAttemptIndex(submission.attempts.length - 1);
  };
  return (
    <div id="wd-quiz-student-results" className="max-w-4xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="m-0 text-3xl">Student Results: {quiz.title}</h1>
        <Link href={quizUrl} className="text-red-600">
          Back to quiz
        </Link>
      </div>
      <p className="mt-0 text-sm text-neutral-600">
        {taken.length} of {submissions.length} students have taken this quiz
        {average !== null &&
          ` · Average of last attempts: ${average} / ${totalPoints(quiz.questions)}`}
        {` · ${maxAttempts(quiz)} attempt${maxAttempts(quiz) > 1 ? "s" : ""} allowed`}
      </p>
      {submissions.length === 0 ? (
        <p>No students are enrolled in this course yet.</p>
      ) : (
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300 bg-neutral-100">
              <th className="p-2">Student</th>
              <th className="p-2">Username</th>
              <th className="p-2">Attempts</th>
              <th className="p-2">Last score</th>
              <th className="p-2">Submitted</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {submissions.map((submission) => {
              const last = submission.attempts[submission.attempts.length - 1];
              const isSelected = submission.user._id === selectedUser;
              return (
                <tr
                  key={submission.user._id}
                  className={`wd-student-result border-b border-neutral-200 ${isSelected ? "bg-red-50" : ""}`}
                >
                  <td className="p-2">{fullName(submission.user)}</td>
                  <td className="p-2 text-neutral-600">{submission.user.username}</td>
                  <td className="p-2">{submission.attempts.length}</td>
                  <td className="p-2 font-semibold">
                    {last ? `${last.score} / ${last.totalPoints}` : <span className="font-normal text-neutral-500">Not taken</span>}
                  </td>
                  <td className="p-2">{last ? formatDate(last.submittedAt) : "-"}</td>
                  <td className="p-2 text-right">
                    {last && (
                      <button
                        type="button"
                        className="wd-view-student-answers rounded border border-neutral-300 bg-white px-2 py-1 text-xs"
                        onClick={() => view(submission)}
                      >
                        View answers
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {selected && selectedAttempt && (
        <div id="wd-student-answers" className="mt-6">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 className="m-0 text-xl">{fullName(selected.user)}&apos;s answers</h2>
            {selected.attempts.length > 1 && (
              <select
                aria-label="Attempt"
                value={attemptIndex}
                onChange={(e) => setAttemptIndex(Number(e.target.value))}
                className="rounded border border-neutral-300 bg-white px-2 py-1 text-sm"
              >
                {selected.attempts.map((attempt, index) => (
                  <option key={attempt._id ?? index} value={index}>
                    Attempt {attempt.attemptNumber}: {attempt.score} / {attempt.totalPoints}
                  </option>
                ))}
              </select>
            )}
          </div>
          <QuizResults quiz={quiz} attempt={selectedAttempt} />
        </div>
      )}
    </div>
  );
}
