"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { FaCircleQuestion, FaRegCircle, FaCircleCheck } from "react-icons/fa6";
import { isFaculty, useAccountContext } from "../../../account/AccountContext";
import { HtmlContent } from "./RichText";
import QuizResults from "./QuizResults";
import * as client from "./client";
import {
  availabilityOf,
  formatDate,
  type Answer,
  type Attempt,
  type AttemptsInfo,
  type Choice,
  type Question,
  type Quiz,
} from "./types";
type Phase = "loading" | "blocked" | "access" | "taking" | "done";
const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const isBlank = (answer: Answer | undefined) =>
  answer === undefined || answer === null || (typeof answer === "string" && !answer.trim());
const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
function QuestionCard({
  question,
  index,
  choices,
  answer,
  locked,
  onAnswer,
}: {
  question: Question;
  index: number;
  choices: Choice[];
  answer: Answer | undefined;
  locked: boolean;
  onAnswer: (answer: Answer) => void;
}) {
  return (
    <div className="wd-take-question rounded border border-neutral-400 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-300 bg-neutral-100 px-4 py-2">
        <span className="font-semibold">
          Question {index + 1}: {question.title}
        </span>
        <span className="text-sm">{question.points} pts</span>
      </div>
      <div className="p-4">
        <HtmlContent html={question.question} className="mb-4" />
        {question.type === "MULTIPLE_CHOICE" && (
          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {choices.map((choice) => (
              <label key={choice._id} className="flex items-start gap-3 py-2 text-sm">
                <input
                  type="radio"
                  className="mt-1"
                  name={`answer-${question._id}`}
                  checked={answer === choice._id}
                  disabled={locked}
                  onChange={() => onAnswer(choice._id)}
                />
                <span className="whitespace-pre-wrap">{choice.text}</span>
              </label>
            ))}
          </div>
        )}
        {question.type === "TRUE_FALSE" && (
          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {[true, false].map((value) => (
              <label key={String(value)} className="flex items-center gap-3 py-2 text-sm">
                <input
                  type="radio"
                  name={`answer-${question._id}`}
                  checked={answer === value}
                  disabled={locked}
                  onChange={() => onAnswer(value)}
                />
                {value ? "True" : "False"}
              </label>
            ))}
          </div>
        )}
        {question.type === "FILL_IN_BLANK" && (
          <input
            aria-label={`Answer for question ${index + 1}`}
            className="wd-blank-input w-full max-w-sm rounded border border-neutral-300 px-3 py-2 text-sm"
            value={typeof answer === "string" ? answer : ""}
            disabled={locked}
            onChange={(e) => onAnswer(e.target.value)}
          />
        )}
      </div>
    </div>
  );
}
export default function QuizTaker({ mode }: { mode: "preview" | "take" }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const preview = mode === "preview";
  const quizUrl = `/courses/${cid}/quizzes/${qid}`;
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [blockedReason, setBlockedReason] = useState("");
  const [attemptsInfo, setAttemptsInfo] = useState<AttemptsInfo | null>(null);
  const [choiceOrder, setChoiceOrder] = useState<Record<string, Choice[]>>({});
  const [accessCode, setAccessCode] = useState("");
  const [accessError, setAccessError] = useState("");
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [current, setCurrent] = useState(0);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [result, setResult] = useState<Attempt | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // Refs so the timer's auto-submit sees the latest answers.
  const answersRef = useRef<Record<string, Answer>>({});
  const accessCodeRef = useRef("");
  const submittedRef = useRef(false);
  const begin = (loaded: Quiz) => {
    answersRef.current = {};
    submittedRef.current = false;
    setAnswers({});
    setCurrent(0);
    setResult(null);
    setError("");
    setSubmitting(false);
    setChoiceOrder(
      Object.fromEntries(
        loaded.questions.map((q) => [
          q._id,
          loaded.shuffleAnswers ? shuffle(q.choices) : q.choices,
        ]),
      ),
    );
    setStartedAt(new Date());
    setRemaining(loaded.timeLimit > 0 ? loaded.timeLimit * 60 : null);
    setPhase("taking");
  };
  const block = (reason: string) => {
    setBlockedReason(reason);
    setPhase("blocked");
  };
  useEffect(() => {
    if (preview && !faculty) {
      router.replace(quizUrl);
      return;
    }
    if (!preview && faculty) {
      router.replace(`${quizUrl}/preview`);
      return;
    }
    const load = async () => {
      let loaded: Quiz;
      try {
        loaded = await client.findQuizById(qid);
      } catch {
        block("This quiz is not available.");
        return;
      }
      setQuiz(loaded);
      if (preview) {
        begin(loaded);
        return;
      }
      const info = await client.findMyAttempts(qid);
      setAttemptsInfo(info);
      const availability = availabilityOf(loaded);
      if (availability.status === "CLOSED") return block("This quiz is closed.");
      if (availability.status === "NOT_AVAILABLE_YET") {
        return block(`This quiz is ${availability.label.toLowerCase()}.`);
      }
      if (info.attemptsUsed >= info.maxAttempts) {
        return block(
          `You have used all ${info.maxAttempts} of your attempts for this quiz.`,
        );
      }
      if (loaded.accessCodeRequired) {
        setPhase("access");
        return;
      }
      begin(loaded);
    };
    load();
  }, [qid, preview, faculty]);
  const submit = async (auto = false) => {
    if (submittedRef.current || !quiz) return;
    if (!auto) {
      const unanswered = quiz.questions.filter((q) =>
        isBlank(answersRef.current[q._id]),
      ).length;
      if (
        unanswered > 0 &&
        !window.confirm(
          `You have ${unanswered} unanswered question${unanswered > 1 ? "s" : ""}. Submit anyway?`,
        )
      ) {
        return;
      }
    }
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const attempt = await client.submitAttempt(
        qid,
        answersRef.current,
        accessCodeRef.current,
      );
      setResult(attempt);
      setPhase("done");
      window.scrollTo(0, 0);
    } catch (e: unknown) {
      submittedRef.current = false;
      setSubmitting(false);
      const message = (e as { response?: { data?: { message?: string } } })
        .response?.data?.message;
      setError(message ?? "Could not submit the quiz. Try again.");
    }
  };
  useEffect(() => {
    if (phase !== "taking" || !startedAt || !quiz || quiz.timeLimit <= 0) return;
    const tick = () => {
      const elapsed = Math.floor((Date.now() - startedAt.getTime()) / 1000);
      const left = Math.max(0, quiz.timeLimit * 60 - elapsed);
      setRemaining(left);
      if (left === 0) submit(true);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [phase, startedAt, quiz]);
  useEffect(() => {
    if (phase !== "taking" || preview) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase, preview]);
  if (phase === "loading" || (!quiz && phase !== "blocked")) return null;
  if (phase === "blocked" || !quiz) {
    return (
      <div id="wd-quiz-taker" className="max-w-3xl">
        {quiz && <h1 className="mb-3 text-3xl">{quiz.title}</h1>}
        <p id="wd-quiz-blocked">{blockedReason}</p>
        <div className="flex gap-4">
          {attemptsInfo?.latest && (
            <Link href={`${quizUrl}/results`} className="text-red-600">
              View your last attempt
            </Link>
          )}
          <Link href={quizUrl} className="text-red-600">
            Back to quiz
          </Link>
        </div>
      </div>
    );
  }
  if (phase === "access") {
    const checkCode = async () => {
      const valid = await client.checkAccessCode(qid, accessCode);
      if (!valid) {
        setAccessError("That access code is not correct.");
        return;
      }
      accessCodeRef.current = accessCode;
      begin(quiz);
    };
    return (
      <div id="wd-quiz-access" className="max-w-md">
        <h1 className="mb-3 text-3xl">{quiz.title}</h1>
        <p>This quiz needs an access code. Ask your instructor for it.</p>
        {accessError && (
          <div className="mb-2 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
            {accessError}
          </div>
        )}
        <input
          id="wd-quiz-access-code-input"
          aria-label="Access code"
          placeholder="Access code"
          value={accessCode}
          onChange={(e) => setAccessCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") checkCode();
          }}
          className="mb-3 w-full rounded border border-neutral-300 px-3 py-2"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            id="wd-quiz-access-begin"
            onClick={checkCode}
            className="rounded bg-red-600 px-4 py-2 text-white"
          >
            Begin Quiz
          </button>
          <Link href={quizUrl} className="text-red-600">
            Cancel
          </Link>
        </div>
      </div>
    );
  }
  if (phase === "done" && result) {
    const hiddenNote =
      quiz.showCorrectAnswers === "AFTER_DUE_DATE"
        ? `Correct answers will be shown after the due date${quiz.dueDate ? ` (${formatDate(quiz.dueDate)})` : ""}.`
        : "Correct answers are not shown for this quiz.";
    const attemptsLeft = attemptsInfo
      ? attemptsInfo.maxAttempts - result.attemptNumber
      : 0;
    return (
      <div className="max-w-3xl">
        <h1 className="mb-3 text-3xl">{quiz.title}</h1>
        <QuizResults quiz={quiz} attempt={result} hiddenNote={hiddenNote} />
        <div className="mt-4 flex flex-wrap gap-3">
          {preview ? (
            <>
              <button
                type="button"
                onClick={() => begin(quiz)}
                className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
              >
                Preview Again
              </button>
              <Link
                href={`${quizUrl}/editor/questions`}
                className="inline-flex items-center gap-1 rounded bg-red-600 px-4 py-2 text-white no-underline"
              >
                <FaPencilAlt /> Edit Quiz
              </Link>
            </>
          ) : (
            <>
              <span className="text-sm text-neutral-600">
                {attemptsLeft > 0
                  ? `You have ${attemptsLeft} attempt${attemptsLeft > 1 ? "s" : ""} left.`
                  : "You have no attempts left."}
              </span>
              <Link href={quizUrl} className="text-red-600">
                Back to quiz
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }
  const questions = quiz.questions;
  const oneAtATime = quiz.oneQuestionAtATime && questions.length > 0;
  const lock = oneAtATime && quiz.lockQuestionsAfterAnswering;
  const setAnswer = (questionId: string, answer: Answer) => {
    answersRef.current = { ...answersRef.current, [questionId]: answer };
    setAnswers(answersRef.current);
  };
  const shown = oneAtATime
    ? [{ question: questions[current], index: current }]
    : questions.map((question, index) => ({ question, index }));
  const timer =
    remaining !== null ? (
      <div
        id="wd-quiz-timer"
        className={`rounded border px-3 py-2 text-sm ${
          remaining < 60 ? "border-red-400 bg-red-50 text-red-700" : "border-neutral-300"
        }`}
      >
        Time Remaining: <b>{formatClock(remaining)}</b>
      </div>
    ) : null;
  return (
    <div id="wd-quiz-taker" className="flex gap-6">
      <div className="max-w-3xl min-w-0 flex-1">
        {preview && (
          <div
            id="wd-quiz-preview-banner"
            className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            <span>
              This is a preview of the quiz as students see it. Your answers are
              not saved.
              {quiz.accessCode ? ` Students must enter access code "${quiz.accessCode}".` : ""}
            </span>
            <Link
              href={`${quizUrl}/editor/questions`}
              id="wd-quiz-preview-edit"
              className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-red-700 no-underline"
            >
              <FaPencilAlt /> Edit Quiz
            </Link>
          </div>
        )}
        <h1 className="mb-1 text-3xl">{quiz.title}</h1>
        <p className="mt-0 text-sm text-neutral-600">
          Started: {formatDate(startedAt?.toISOString())}
        </p>
        {quiz.webcamRequired && (
          <p className="text-sm text-neutral-700">This quiz requires a webcam.</p>
        )}
        <div className="md:hidden">{timer}</div>
        {quiz.description && quiz.description !== "<p><br></p>" && (
          <>
            <h2 className="mt-4 mb-2 text-xl">Quiz Instructions</h2>
            <HtmlContent html={quiz.description} />
          </>
        )}
        <hr className="my-4" />
        {questions.length === 0 && <p>This quiz has no questions.</p>}
        <div className="space-y-4">
          {shown.map(({ question, index }) => (
            <QuestionCard
              key={question._id}
              question={question}
              index={index}
              choices={choiceOrder[question._id] ?? question.choices}
              answer={answers[question._id]}
              locked={false}
              onAnswer={(answer) => setAnswer(question._id, answer)}
            />
          ))}
        </div>
        {oneAtATime && (
          <div className="mt-4 flex justify-between">
            {!lock && current > 0 ? (
              <button
                type="button"
                id="wd-quiz-prev"
                onClick={() => setCurrent(current - 1)}
                className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
              >
                ◀ Previous
              </button>
            ) : (
              <span />
            )}
            {current < questions.length - 1 && (
              <button
                type="button"
                id="wd-quiz-next"
                onClick={() => setCurrent(current + 1)}
                className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
              >
                Next ▶
              </button>
            )}
          </div>
        )}
        {lock && (
          <p className="mt-2 mb-0 text-xs text-neutral-500">
            Questions lock once you move on, so you cannot go back.
          </p>
        )}
        {error && (
          <div className="mt-4 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="mt-6 flex items-center justify-end gap-3 border border-neutral-300 bg-neutral-50 p-3">
          <span className="text-sm text-neutral-600">
            {Object.values(answers).filter((a) => !isBlank(a)).length} of{" "}
            {questions.length} answered
          </span>
          <button
            type="button"
            id="wd-quiz-submit"
            disabled={submitting}
            onClick={() => submit(false)}
            className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
          >
            Submit Quiz
          </button>
        </div>
      </div>
      <aside className="hidden w-56 shrink-0 md:block">
        <div className="sticky top-4 space-y-3">
          {timer}
          <div>
            <h3 className="mb-2 font-semibold">Questions</h3>
            <ul className="m-0 list-none space-y-1 p-0 text-sm">
              {questions.map((question, index) => {
                const answered = !isBlank(answers[question._id]);
                const canJump = oneAtATime && !lock;
                const Icon = answered ? FaCircleCheck : FaRegCircle;
                return (
                  <li key={question._id}>
                    <button
                      type="button"
                      disabled={oneAtATime && !canJump}
                      onClick={() => {
                        if (canJump) setCurrent(index);
                        else if (!oneAtATime) {
                          document
                            .querySelectorAll(".wd-take-question")
                            [index]?.scrollIntoView({ behavior: "smooth" });
                        }
                      }}
                      className={`flex w-full items-center gap-2 rounded border-0 px-2 py-1 text-left ${
                        oneAtATime && index === current ? "bg-neutral-200 font-semibold" : "bg-transparent"
                      } ${oneAtATime && !canJump ? "cursor-default" : "hover:bg-neutral-100"}`}
                    >
                      {oneAtATime && index === current ? (
                        <FaCircleQuestion className="text-red-600" />
                      ) : (
                        <Icon className={answered ? "text-green-600" : "text-neutral-400"} />
                      )}
                      Question {index + 1}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
