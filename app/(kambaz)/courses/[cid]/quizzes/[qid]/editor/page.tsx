"use client";
import { type ReactNode } from "react";
import { useQuizEditorStore } from "../../../../../store/quizEditorStore";
import { RichTextEditor } from "../../RichText";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  dateProblem,
  fromInputValue,
  toInputValue,
  totalPoints,
  type ShowCorrectAnswers,
} from "../../types";
const inputClass =
  "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm disabled:bg-neutral-100";
function Row({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr] sm:items-start sm:gap-4">
      <label htmlFor={htmlFor} className="font-medium sm:pt-2 sm:text-right">
        {label}
      </label>
      <div>{children}</div>
    </div>
  );
}
function Check({
  id,
  label,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label htmlFor={id} className={`flex items-center gap-2 text-sm ${disabled ? "text-neutral-400" : ""}`}>
      <input
        type="checkbox"
        id={id}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}
export default function QuizDetailsEditor() {
  const quiz = useQuizEditorStore((state) => state.quiz);
  const updateQuiz = useQuizEditorStore((state) => state.updateQuiz);
  if (!quiz) return null;
  const datesProblem = dateProblem(quiz);
  return (
    <div id="wd-quiz-details-editor" className="space-y-5">
      <div>
        <label htmlFor="wd-quiz-title" className="mb-1 block font-medium">
          Title
        </label>
        <input
          id="wd-quiz-title"
          value={quiz.title}
          onChange={(e) => updateQuiz({ title: e.target.value })}
          className={inputClass}
        />
      </div>
      <div>
        <span className="mb-1 block font-medium">Quiz Instructions</span>
        <RichTextEditor
          id="wd-quiz-description"
          value={quiz.description}
          onChange={(description) => updateQuiz({ description })}
        />
      </div>
      <Row label="Quiz Type" htmlFor="wd-quiz-type">
        <select
          id="wd-quiz-type"
          value={quiz.quizType}
          onChange={(e) => updateQuiz({ quizType: e.target.value })}
          className={inputClass}
        >
          {QUIZ_TYPES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Points" htmlFor="wd-quiz-points">
        <input
          id="wd-quiz-points"
          value={totalPoints(quiz.questions)}
          readOnly
          disabled
          className={inputClass}
        />
        <p className="mt-1 mb-0 text-xs text-neutral-500">
          The sum of the points of all questions. Change it in the Questions tab.
        </p>
      </Row>
      <Row label="Assignment Group" htmlFor="wd-quiz-group">
        <select
          id="wd-quiz-group"
          value={quiz.assignmentGroup}
          onChange={(e) => updateQuiz({ assignmentGroup: e.target.value })}
          className={inputClass}
        >
          {ASSIGNMENT_GROUPS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Options">
        <div className="space-y-3 rounded border border-neutral-300 p-4">
          <Check
            id="wd-quiz-shuffle"
            label="Shuffle Answers"
            checked={quiz.shuffleAnswers}
            onChange={(shuffleAnswers) => updateQuiz({ shuffleAnswers })}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Check
              id="wd-quiz-time-limit-enabled"
              label="Time Limit"
              checked={quiz.timeLimit > 0}
              onChange={(on) => updateQuiz({ timeLimit: on ? 20 : 0 })}
            />
            {quiz.timeLimit > 0 && (
              <label className="flex items-center gap-2 text-sm">
                <input
                  id="wd-quiz-time-limit"
                  type="number"
                  min={1}
                  value={quiz.timeLimit}
                  onChange={(e) =>
                    updateQuiz({ timeLimit: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-20 rounded border border-neutral-300 px-2 py-1"
                />
                Minutes
              </label>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Check
              id="wd-quiz-multiple-attempts"
              label="Allow Multiple Attempts"
              checked={quiz.multipleAttempts}
              onChange={(multipleAttempts) =>
                updateQuiz({
                  multipleAttempts,
                  howManyAttempts: multipleAttempts
                    ? Math.max(2, quiz.howManyAttempts)
                    : 1,
                })
              }
            />
            {quiz.multipleAttempts && (
              <label className="flex items-center gap-2 text-sm">
                How Many Attempts
                <input
                  id="wd-quiz-attempts"
                  type="number"
                  min={1}
                  value={quiz.howManyAttempts}
                  onChange={(e) =>
                    updateQuiz({
                      howManyAttempts: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-20 rounded border border-neutral-300 px-2 py-1"
                />
              </label>
            )}
          </div>
          <label htmlFor="wd-quiz-show-correct" className="block text-sm">
            Show Correct Answers
            <select
              id="wd-quiz-show-correct"
              value={quiz.showCorrectAnswers}
              onChange={(e) =>
                updateQuiz({
                  showCorrectAnswers: e.target.value as ShowCorrectAnswers,
                })
              }
              className={`${inputClass} mt-1`}
            >
              {SHOW_CORRECT_ANSWERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="wd-quiz-access-code" className="block text-sm">
            Access Code
            <input
              id="wd-quiz-access-code"
              value={quiz.accessCode ?? ""}
              placeholder="Leave blank for no access code"
              onChange={(e) => updateQuiz({ accessCode: e.target.value })}
              className={`${inputClass} mt-1`}
            />
          </label>
          <Check
            id="wd-quiz-one-at-a-time"
            label="One Question at a Time"
            checked={quiz.oneQuestionAtATime}
            onChange={(oneQuestionAtATime) =>
              updateQuiz({
                oneQuestionAtATime,
                lockQuestionsAfterAnswering: oneQuestionAtATime
                  ? quiz.lockQuestionsAfterAnswering
                  : false,
              })
            }
          />
          <div className="ps-6">
            <Check
              id="wd-quiz-lock-questions"
              label="Lock Questions After Answering"
              checked={quiz.lockQuestionsAfterAnswering}
              disabled={!quiz.oneQuestionAtATime}
              onChange={(lockQuestionsAfterAnswering) =>
                updateQuiz({ lockQuestionsAfterAnswering })
              }
            />
            {!quiz.oneQuestionAtATime && (
              <p className="mt-1 mb-0 text-xs text-neutral-500">
                Turn on One Question at a Time to lock questions.
              </p>
            )}
          </div>
          <Check
            id="wd-quiz-webcam"
            label="Webcam Required"
            checked={quiz.webcamRequired}
            onChange={(webcamRequired) => updateQuiz({ webcamRequired })}
          />
        </div>
      </Row>
      <Row label="Assign">
        <div className="space-y-4 rounded border border-neutral-300 p-4">
          <div>
            <label htmlFor="wd-quiz-assign-to" className="mb-1 block font-medium">
              Assign to
            </label>
            <input id="wd-quiz-assign-to" value="Everyone" readOnly disabled className={inputClass} />
          </div>
          <div>
            <label htmlFor="wd-quiz-due-date" className="mb-1 block font-medium">
              Due
            </label>
            <input
              type="datetime-local"
              id="wd-quiz-due-date"
              value={toInputValue(quiz.dueDate)}
              min={toInputValue(quiz.availableDate) || undefined}
              max={toInputValue(quiz.untilDate) || undefined}
              onChange={(e) => updateQuiz({ dueDate: fromInputValue(e.target.value) })}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wd-quiz-available-date" className="mb-1 block font-medium">
                Available from
              </label>
              <input
                type="datetime-local"
                id="wd-quiz-available-date"
                value={toInputValue(quiz.availableDate)}
                max={toInputValue(quiz.untilDate) || undefined}
                onChange={(e) =>
                  updateQuiz({ availableDate: fromInputValue(e.target.value) })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="wd-quiz-until-date" className="mb-1 block font-medium">
                Until
              </label>
              <input
                type="datetime-local"
                id="wd-quiz-until-date"
                value={toInputValue(quiz.untilDate)}
                min={toInputValue(quiz.availableDate) || undefined}
                onChange={(e) =>
                  updateQuiz({ untilDate: fromInputValue(e.target.value) })
                }
                className={inputClass}
              />
            </div>
          </div>
          {datesProblem && (
            <p
              id="wd-quiz-dates-error"
              role="alert"
              className="m-0 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {datesProblem}
            </p>
          )}
        </div>
      </Row>
    </div>
  );
}
