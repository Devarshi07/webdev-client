"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { FaCircleCheck } from "react-icons/fa6";
import { MdDoNotDisturbAlt } from "react-icons/md";
import { isFaculty, useAccountContext } from "../../../../account/AccountContext";
import { HtmlContent } from "../RichText";
import * as client from "../client";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  availabilityOf,
  formatDate,
  labelFor,
  maxAttempts,
  totalPoints,
  type AttemptsInfo,
  type Quiz,
} from "../types";
const yesNo = (value: boolean) => (value ? "Yes" : "No");
export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<AttemptsInfo | null>(null);
  const [notFound, setNotFound] = useState(false);
  const load = async () => {
    try {
      setQuiz(await client.findQuizById(qid));
      if (!faculty) setAttempts(await client.findMyAttempts(qid));
    } catch {
      setNotFound(true);
    }
  };
  useEffect(() => {
    load();
  }, [qid, faculty]);
  const listUrl = `/courses/${cid}/quizzes`;
  if (notFound) {
    return (
      <div id="wd-quiz-details">
        <p>This quiz is not available.</p>
        <Link href={listUrl} className="text-red-600">
          Back to Quizzes
        </Link>
      </div>
    );
  }
  if (!quiz) return null;
  const points = totalPoints(quiz.questions);
  const togglePublish = async () => {
    setQuiz(await client.updateQuiz({ _id: quiz._id, published: !quiz.published }));
  };
  if (faculty) {
    const rows: [string, string][] = [
      ["Quiz Type", labelFor(QUIZ_TYPES, quiz.quizType)],
      ["Points", String(points)],
      ["Assignment Group", labelFor(ASSIGNMENT_GROUPS, quiz.assignmentGroup)],
      ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
      ["Time Limit", quiz.timeLimit > 0 ? `${quiz.timeLimit} Minutes` : "No time limit"],
      ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
      ["How Many Attempts", String(maxAttempts(quiz))],
      ["Show Correct Answers", labelFor(SHOW_CORRECT_ANSWERS, quiz.showCorrectAnswers)],
      ["Access Code", quiz.accessCode || "None"],
      ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
      ["Webcam Required", yesNo(quiz.webcamRequired)],
      ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
    ];
    return (
      <div id="wd-quiz-details" className="max-w-4xl">
        <div className="mb-3 flex flex-wrap justify-end gap-2 border-b border-neutral-300 pb-3">
          <button
            type="button"
            id="wd-quiz-details-publish"
            onClick={togglePublish}
            className={`inline-flex items-center gap-1 rounded px-3 py-1.5 text-sm font-medium ${
              quiz.published
                ? "border-0 bg-green-600 text-white"
                : "border border-neutral-300 bg-neutral-100"
            }`}
          >
            {quiz.published ? <FaCircleCheck /> : <MdDoNotDisturbAlt />}
            {quiz.published ? "Published" : "Unpublished"}
          </button>
          <Link
            id="wd-quiz-student-results-btn"
            href={`${listUrl}/${quiz._id}/submissions`}
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline"
          >
            Student Results
          </Link>
          <Link
            id="wd-quiz-preview-btn"
            href={`${listUrl}/${quiz._id}/preview`}
            className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline"
          >
            Preview
          </Link>
          <Link
            id="wd-quiz-edit-btn"
            href={`${listUrl}/${quiz._id}/editor`}
            className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm text-neutral-900 no-underline"
          >
            <FaPencilAlt /> Edit
          </Link>
        </div>
        <h1 className="mb-4 text-3xl">{quiz.title}</h1>
        <dl className="grid grid-cols-[minmax(0,260px)_1fr] gap-x-4 gap-y-2 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-right font-semibold">{label}</dt>
              <dd className="m-0">{value}</dd>
            </div>
          ))}
        </dl>
        <table className="mt-6 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className="p-2">Due</th>
              <th className="p-2">For</th>
              <th className="p-2">Available from</th>
              <th className="p-2">Until</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-neutral-200">
              <td className="p-2">{formatDate(quiz.dueDate) || "-"}</td>
              <td className="p-2">Everyone</td>
              <td className="p-2">{formatDate(quiz.availableDate) || "-"}</td>
              <td className="p-2">{formatDate(quiz.untilDate) || "-"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }
  const availability = availabilityOf(quiz);
  const used = attempts?.attemptsUsed ?? 0;
  const allowed = attempts?.maxAttempts ?? maxAttempts(quiz);
  const latest = attempts?.latest;
  const canStart = availability.status === "AVAILABLE" && used < allowed;
  return (
    <div id="wd-quiz-details" className="max-w-4xl">
      <h1 className="mb-3 text-3xl">{quiz.title}</h1>
      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 border-y border-neutral-300 py-3 text-sm">
        <span><b>Due</b> {formatDate(quiz.dueDate) || "No due date"}</span>
        <span><b>Points</b> {quiz.points ?? points}</span>
        <span><b>Questions</b> {quiz.questionCount ?? quiz.questions.length}</span>
        <span><b>Available</b> {availability.label}</span>
        <span>
          <b>Time Limit</b>{" "}
          {quiz.timeLimit > 0 ? `${quiz.timeLimit} Minutes` : "None"}
        </span>
        <span><b>Allowed Attempts</b> {allowed}</span>
      </div>
      <HtmlContent html={quiz.description} className="mb-4" />
      {quiz.webcamRequired && (
        <p className="text-sm text-neutral-700">This quiz requires a webcam.</p>
      )}
      {quiz.accessCodeRequired && (
        <p className="text-sm text-neutral-700">
          You will need an access code from your instructor to start this quiz.
        </p>
      )}
      <p className="text-sm">
        Attempts used: <b>{used}</b> of {allowed}
      </p>
      {latest && (
        <div
          id="wd-quiz-last-attempt"
          className="mb-4 rounded border border-neutral-300 bg-neutral-50 p-3 text-sm"
        >
          Last attempt (#{latest.attemptNumber}) on {formatDate(latest.submittedAt)}:{" "}
          <b>
            {latest.score} out of {latest.totalPoints}
          </b>
          <Link
            href={`${listUrl}/${quiz._id}/results`}
            className="ms-3 text-red-600"
            id="wd-quiz-view-results"
          >
            View last attempt
          </Link>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {canStart ? (
          <Link
            id="wd-quiz-start-btn"
            href={`${listUrl}/${quiz._id}/take`}
            className="rounded bg-red-600 px-4 py-2 text-white no-underline"
          >
            {used > 0 ? "Retake the Quiz" : "Start the Quiz"}
          </Link>
        ) : (
          <span className="text-sm text-neutral-600">
            {used >= allowed
              ? "You have used all of your attempts for this quiz."
              : availability.status === "CLOSED"
                ? "This quiz is closed."
                : `This quiz is ${availability.label.toLowerCase()}.`}
          </span>
        )}
        <Link href={listUrl} className="text-red-600">
          Back to Quizzes
        </Link>
      </div>
    </div>
  );
}
