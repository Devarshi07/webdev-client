"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import QuizResults from "../../QuizResults";
import * as client from "../../client";
import {
  availabilityOf,
  formatDate,
  type AttemptsInfo,
  type Quiz,
} from "../../types";
export default function LastAttemptResults() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [info, setInfo] = useState<AttemptsInfo | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const load = async () => {
      try {
        setQuiz(await client.findQuizById(qid));
        setInfo(await client.findMyAttempts(qid));
      } catch {
        setFailed(true);
      }
    };
    load();
  }, [qid]);
  const quizUrl = `/courses/${cid}/quizzes/${qid}`;
  if (failed) {
    return (
      <p>
        This quiz is not available.{" "}
        <Link href={`/courses/${cid}/quizzes`} className="text-red-600">
          Back to Quizzes
        </Link>
      </p>
    );
  }
  if (!quiz || !info) return null;
  const canRetake =
    info.attemptsUsed < info.maxAttempts &&
    availabilityOf(quiz).status === "AVAILABLE";
  return (
    <div id="wd-quiz-last-attempt-results" className="max-w-3xl">
      <h1 className="mb-1 text-3xl">{quiz.title}</h1>
      <p className="mt-0 text-sm text-neutral-600">
        Attempts used: {info.attemptsUsed} of {info.maxAttempts}
      </p>
      {info.latest ? (
        <QuizResults
          quiz={quiz}
          attempt={info.latest}
          hiddenNote={
            quiz.showCorrectAnswers === "AFTER_DUE_DATE"
              ? `Correct answers will be shown after the due date${quiz.dueDate ? ` (${formatDate(quiz.dueDate)})` : ""}.`
              : "Correct answers are not shown for this quiz."
          }
        />
      ) : (
        <p>You have not taken this quiz yet.</p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {canRetake && (
          <Link
            href={`${quizUrl}/take`}
            className="rounded bg-red-600 px-4 py-2 text-white no-underline"
          >
            {info.attemptsUsed > 0 ? "Retake the Quiz" : "Start the Quiz"}
          </Link>
        )}
        <Link href={quizUrl} className="text-red-600">
          Back to quiz
        </Link>
      </div>
    </div>
  );
}
