"use client";
import { useState } from "react";
import { FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import { FaCircleCheck } from "react-icons/fa6";
import { useQuizEditorStore } from "../../../../../../store/quizEditorStore";
import { HtmlContent } from "../../../RichText";
import {
  QUESTION_TYPES,
  labelFor,
  newQuestion,
  totalPoints,
  type Question,
} from "../../../types";
import QuestionEditor from "../QuestionEditor";
function QuestionPreview({
  question,
  index,
  onEdit,
  onDelete,
}: {
  question: Question;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const answers =
    question.type === "MULTIPLE_CHOICE"
      ? question.choices.map((c) => ({ text: c.text, correct: Boolean(c.correct) }))
      : question.type === "TRUE_FALSE"
        ? [true, false].map((v) => ({
            text: v ? "True" : "False",
            correct: question.correctAnswer === v,
          }))
        : (question.possibleAnswers ?? []).map((text) => ({ text, correct: true }));
  return (
    <div className="wd-question-preview rounded border border-neutral-300 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <span className="font-semibold">
          Question {index + 1}: {question.title}
          <span className="ms-2 text-sm font-normal text-neutral-600">
            ({labelFor(QUESTION_TYPES, question.type)})
          </span>
        </span>
        <div className="flex items-center gap-3">
          <span className="text-sm">{question.points} pts</span>
          <button type="button" aria-label="Edit question" className="wd-question-edit border-0 bg-transparent text-neutral-700" onClick={onEdit}>
            <FaPencilAlt />
          </button>
          <button type="button" aria-label="Delete question" className="wd-question-delete border-0 bg-transparent text-red-600" onClick={onDelete}>
            <FaTrash />
          </button>
        </div>
      </div>
      <div className="p-3">
        <HtmlContent html={question.question} className="mb-3" />
        {question.type === "FILL_IN_BLANK" && (
          <div className="mb-1 text-xs text-neutral-500 uppercase">Possible answers</div>
        )}
        <ul className="m-0 list-none space-y-1 p-0 text-sm">
          {answers.map((answer, i) => (
            <li
              key={i}
              className={`flex items-center gap-2 ${answer.correct ? "font-semibold text-green-700" : "text-neutral-700"}`}
            >
              {answer.correct ? <FaCircleCheck /> : <span className="inline-block w-[1em]" />}
              <span className="whitespace-pre-wrap">{answer.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
export default function QuizQuestionsEditor() {
  const quiz = useQuizEditorStore((state) => state.quiz);
  const addQuestion = useQuizEditorStore((state) => state.addQuestion);
  const updateQuestion = useQuizEditorStore((state) => state.updateQuestion);
  const deleteQuestion = useQuizEditorStore((state) => state.deleteQuestion);
  const [editing, setEditing] = useState<string[]>([]);
  const [unsavedNew, setUnsavedNew] = useState<string[]>([]);
  if (!quiz) return null;
  const stopEditing = (id: string) => {
    setEditing((ids) => ids.filter((x) => x !== id));
    setUnsavedNew((ids) => ids.filter((x) => x !== id));
  };
  const onNewQuestion = () => {
    const question = newQuestion();
    addQuestion(question);
    setEditing([...editing, question._id]);
    setUnsavedNew([...unsavedNew, question._id]);
  };
  return (
    <div id="wd-quiz-questions-editor">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm">
          {quiz.questions.length} Questions | Points{" "}
          <b>{totalPoints(quiz.questions)}</b>
        </span>
        <button
          type="button"
          id="wd-new-question"
          onClick={onNewQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
        >
          <FaPlus /> New Question
        </button>
      </div>
      {quiz.questions.length === 0 && (
        <div className="rounded border border-dashed border-neutral-300 p-6 text-center text-neutral-600">
          This quiz has no questions yet. Click New Question to add one.
        </div>
      )}
      <div className="space-y-4">
        {quiz.questions.map((question, index) =>
          editing.includes(question._id) ? (
            <QuestionEditor
              key={question._id}
              question={question}
              isNew={unsavedNew.includes(question._id)}
              onSave={(updated) => {
                updateQuestion(updated);
                stopEditing(question._id);
              }}
              onCancel={() => {
                // A new question that was never saved goes away on cancel.
                if (unsavedNew.includes(question._id)) deleteQuestion(question._id);
                stopEditing(question._id);
              }}
            />
          ) : (
            <QuestionPreview
              key={question._id}
              question={question}
              index={index}
              onEdit={() => setEditing([...editing, question._id])}
              onDelete={() => deleteQuestion(question._id)}
            />
          ),
        )}
      </div>
      <p className="mt-4 mb-0 text-xs text-neutral-500">
        Question changes are kept here until you click Save below. Save does not
        publish the quiz.
      </p>
    </div>
  );
}
