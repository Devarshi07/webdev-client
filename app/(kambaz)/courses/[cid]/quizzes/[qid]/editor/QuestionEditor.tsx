"use client";
import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import { RichTextEditor } from "../../RichText";
import {
  QUESTION_TYPES,
  newId,
  type Question,
  type QuestionType,
} from "../../types";
const INSTRUCTIONS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE:
    "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE:
    "Enter your question text, then select if True or False is the correct answer.",
  FILL_IN_BLANK:
    "Enter your question text, then define all possible correct answers for the blank. Students will see the question followed by a small text box to type their answer. Answers are not case sensitive.",
};
// Makes sure a question has the fields its type needs.
const withTypeDefaults = (question: Question, type: QuestionType): Question => {
  const next = { ...question, type };
  if (type === "MULTIPLE_CHOICE" && next.choices.length < 2) {
    next.choices = [
      { _id: newId(), text: "", correct: true },
      { _id: newId(), text: "", correct: false },
    ];
  }
  if (type === "TRUE_FALSE" && typeof next.correctAnswer !== "boolean") {
    next.correctAnswer = true;
  }
  if (type === "FILL_IN_BLANK" && !next.possibleAnswers?.length) {
    next.possibleAnswers = [""];
  }
  return next;
};
const validate = (question: Question) => {
  if (!question.title.trim()) return "Give the question a title.";
  if (question.type === "MULTIPLE_CHOICE") {
    const filled = question.choices.filter((c) => c.text.trim());
    if (filled.length < 2) return "Add at least two answers.";
    if (!filled.some((c) => c.correct)) return "Select the correct answer.";
  }
  if (
    question.type === "FILL_IN_BLANK" &&
    !(question.possibleAnswers ?? []).some((a) => a.trim())
  ) {
    return "Add at least one possible answer.";
  }
  return "";
};
export default function QuestionEditor({
  question: saved,
  isNew,
  onSave,
  onCancel,
}: {
  question: Question;
  isNew: boolean;
  onSave: (question: Question) => void;
  onCancel: () => void;
}) {
  const [question, setQuestion] = useState<Question>(saved);
  const [error, setError] = useState("");
  const update = (updates: Partial<Question>) =>
    setQuestion({ ...question, ...updates });
  const save = () => {
    const message = validate(question);
    if (message) {
      setError(message);
      return;
    }
    onSave({
      ...question,
      // Drop empty answer rows before saving.
      choices:
        question.type === "MULTIPLE_CHOICE"
          ? question.choices.filter((c) => c.text.trim())
          : question.choices,
      possibleAnswers: (question.possibleAnswers ?? []).filter((a) => a.trim()),
    });
  };
  const setCorrectChoice = (choiceId: string) =>
    update({
      choices: question.choices.map((c) => ({ ...c, correct: c._id === choiceId })),
    });
  const answers = question.possibleAnswers ?? [];
  return (
    <div className="wd-question-editor rounded border border-neutral-400 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 bg-neutral-100 p-3">
        <input
          aria-label="Question title"
          className="wd-question-title min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1"
          value={question.title}
          onChange={(e) => update({ title: e.target.value })}
        />
        <select
          aria-label="Question type"
          className="wd-question-type rounded border border-neutral-300 bg-white px-2 py-1"
          value={question.type}
          onChange={(e) =>
            setQuestion(withTypeDefaults(question, e.target.value as QuestionType))
          }
        >
          {QUESTION_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1 text-sm">
          pts:
          <input
            aria-label="Question points"
            type="number"
            min={0}
            className="wd-question-points w-20 rounded border border-neutral-300 px-2 py-1"
            value={question.points}
            onChange={(e) => update({ points: Math.max(0, Number(e.target.value) || 0) })}
          />
        </label>
      </div>
      <div className="space-y-4 p-4">
        <p className="m-0 text-sm text-neutral-700">{INSTRUCTIONS[question.type]}</p>
        <div>
          <span className="mb-1 block font-semibold">Question:</span>
          <RichTextEditor
            value={question.question}
            onChange={(html) => setQuestion((q) => ({ ...q, question: html }))}
          />
        </div>
        <div>
          <span className="mb-2 block font-semibold">Answers:</span>
          {question.type === "MULTIPLE_CHOICE" && (
            <div className="space-y-2">
              {question.choices.map((choice, index) => (
                <div
                  key={choice._id}
                  className={`flex items-start gap-2 rounded border p-2 ${
                    choice.correct ? "border-green-500 bg-green-50" : "border-neutral-200"
                  }`}
                >
                  <label className="flex w-36 shrink-0 items-center gap-2 pt-1 text-sm">
                    <input
                      type="radio"
                      name={`correct-${question._id}`}
                      checked={Boolean(choice.correct)}
                      onChange={() => setCorrectChoice(choice._id)}
                    />
                    {choice.correct ? (
                      <span className="font-semibold text-green-700">Correct Answer</span>
                    ) : (
                      "Possible Answer"
                    )}
                  </label>
                  <textarea
                    aria-label={`Answer ${index + 1}`}
                    rows={2}
                    className="wd-choice-text min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1 text-sm"
                    value={choice.text}
                    onChange={(e) =>
                      update({
                        choices: question.choices.map((c) =>
                          c._id === choice._id ? { ...c, text: e.target.value } : c,
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove answer"
                    className="border-0 bg-transparent pt-1 text-red-600"
                    onClick={() =>
                      update({ choices: question.choices.filter((c) => c._id !== choice._id) })
                    }
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="wd-add-choice inline-flex items-center gap-1 border-0 bg-transparent p-0 text-sm text-red-600"
                onClick={() =>
                  update({
                    choices: [
                      ...question.choices,
                      { _id: newId(), text: "", correct: question.choices.length === 0 },
                    ],
                  })
                }
              >
                <FaPlus /> Add Another Answer
              </button>
            </div>
          )}
          {question.type === "TRUE_FALSE" && (
            <div className="space-y-2">
              {[true, false].map((value) => (
                <label
                  key={String(value)}
                  className={`flex items-center gap-2 rounded border p-2 text-sm ${
                    question.correctAnswer === value
                      ? "border-green-500 bg-green-50 font-semibold text-green-700"
                      : "border-neutral-200"
                  }`}
                >
                  <input
                    type="radio"
                    name={`tf-${question._id}`}
                    checked={question.correctAnswer === value}
                    onChange={() => update({ correctAnswer: value })}
                  />
                  {value ? "True" : "False"}
                </label>
              ))}
            </div>
          )}
          {question.type === "FILL_IN_BLANK" && (
            <div className="space-y-2">
              {answers.map((answer, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="w-36 shrink-0 text-sm">Possible Answer</span>
                  <input
                    aria-label={`Possible answer ${index + 1}`}
                    className="wd-blank-answer min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1 text-sm"
                    value={answer}
                    onChange={(e) =>
                      update({
                        possibleAnswers: answers.map((a, i) =>
                          i === index ? e.target.value : a,
                        ),
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove possible answer"
                    className="border-0 bg-transparent text-red-600"
                    onClick={() =>
                      update({ possibleAnswers: answers.filter((_, i) => i !== index) })
                    }
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="wd-add-blank-answer inline-flex items-center gap-1 border-0 bg-transparent p-0 text-sm text-red-600"
                onClick={() => update({ possibleAnswers: [...answers, ""] })}
              >
                <FaPlus /> Add Another Answer
              </button>
            </div>
          )}
        </div>
        {error && (
          <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="flex justify-end gap-2 border-t border-neutral-200 pt-3">
          <button
            type="button"
            className="wd-question-cancel rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="wd-question-save rounded bg-red-600 px-3 py-1.5 text-sm text-white"
            onClick={save}
          >
            {isNew ? "Save Question" : "Update Question"}
          </button>
        </div>
      </div>
    </div>
  );
}
