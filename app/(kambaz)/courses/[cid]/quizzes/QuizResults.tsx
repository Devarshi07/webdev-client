"use client";
import { FaCircleCheck, FaCircleXmark } from "react-icons/fa6";
import { HtmlContent } from "./RichText";
import { formatDate, type Answer, type Attempt, type Quiz } from "./types";
const showAnswer = (
  quiz: Quiz,
  questionId: string,
  answer: Answer | undefined,
) => {
  if (answer === null || answer === undefined || answer === "") return "No answer";
  const question = quiz.questions.find((q) => q._id === questionId);
  if (question?.type === "TRUE_FALSE") return answer ? "True" : "False";
  if (question?.type === "MULTIPLE_CHOICE") {
    return question.choices.find((c) => c._id === answer)?.text ?? "No answer";
  }
  return String(answer);
};
export default function QuizResults({
  quiz,
  attempt,
  hiddenNote,
}: {
  quiz: Quiz;
  attempt: Attempt;
  hiddenNote?: string;
}) {
  const byQuestion = Object.fromEntries(
    attempt.answers.map((answer) => [answer.question, answer]),
  );
  return (
    <div id="wd-quiz-results">
      <div className="mb-4 rounded border border-neutral-300 bg-neutral-50 p-4">
        <div className="text-xl">
          Score for this {attempt.preview ? "preview" : "attempt"}:{" "}
          <b id="wd-quiz-score">
            {attempt.score} out of {attempt.totalPoints}
          </b>
        </div>
        <div className="mt-1 text-sm text-neutral-600">
          {attempt.preview
            ? "Preview answers are not saved."
            : `Attempt ${attempt.attemptNumber}, submitted ${formatDate(attempt.submittedAt)}`}
        </div>
        {!attempt.showCorrectAnswers && (
          <div className="mt-1 text-sm text-neutral-600">
            {hiddenNote ?? "Correct answers are hidden for this quiz."}
          </div>
        )}
      </div>
      <div className="space-y-4">
        {quiz.questions.map((question, index) => {
          const result = byQuestion[question._id];
          const correct = Boolean(result?.correct);
          const correctAnswer = attempt.correctAnswers?.[question._id];
          return (
            <div
              key={question._id}
              className={`wd-result-question rounded border-2 bg-white ${
                correct ? "border-green-500" : "border-red-500"
              }`}
            >
              <div
                className={`flex items-center justify-between gap-2 px-3 py-2 ${
                  correct ? "bg-green-50" : "bg-red-50"
                }`}
              >
                <span className="flex items-center gap-2 font-semibold">
                  {correct ? (
                    <FaCircleCheck className="text-green-600" aria-label="Correct" />
                  ) : (
                    <FaCircleXmark className="text-red-600" aria-label="Incorrect" />
                  )}
                  Question {index + 1}: {question.title}
                </span>
                <span className="text-sm">
                  {result?.pointsEarned ?? 0} / {question.points} pts
                </span>
              </div>
              <div className="space-y-3 p-3">
                <HtmlContent html={question.question} />
                {question.type === "MULTIPLE_CHOICE" ? (
                  <ul className="m-0 list-none space-y-1 p-0 text-sm">
                    {question.choices.map((choice) => {
                      const picked = result?.answer === choice._id;
                      const isCorrect = attempt.showCorrectAnswers && correctAnswer === choice._id;
                      return (
                        <li
                          key={choice._id}
                          className={`flex items-center gap-2 rounded px-2 py-1 ${
                            picked
                              ? correct
                                ? "bg-green-100"
                                : "bg-red-100"
                              : isCorrect
                                ? "bg-green-50"
                                : ""
                          }`}
                        >
                          <input type="radio" disabled checked={picked} readOnly />
                          <span className="whitespace-pre-wrap">{choice.text}</span>
                          {picked && <span className="text-xs text-neutral-600">(your answer)</span>}
                          {isCorrect && (
                            <span className="text-xs font-semibold text-green-700">Correct answer</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="text-sm">
                    <div>
                      Your answer:{" "}
                      <b className={correct ? "text-green-700" : "text-red-700"}>
                        {showAnswer(quiz, question._id, result?.answer)}
                      </b>
                    </div>
                    {attempt.showCorrectAnswers && correctAnswer !== undefined && (
                      <div className="mt-1 text-green-700">
                        Correct answer
                        {Array.isArray(correctAnswer) && correctAnswer.length > 1 ? "s" : ""}:{" "}
                        <b>
                          {Array.isArray(correctAnswer)
                            ? correctAnswer.join(", ")
                            : correctAnswer
                              ? "True"
                              : "False"}
                        </b>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
