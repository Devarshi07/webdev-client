"use client";
import { create } from "zustand";
import type {
  Question,
  Quiz,
} from "../courses/[cid]/quizzes/types";
// Holds the quiz being edited so the Details and Questions tabs share one
// unsaved copy until the faculty clicks Save.
type QuizEditorStore = {
  quiz: Quiz | null;
  setQuiz: (quiz: Quiz | null) => void;
  updateQuiz: (updates: Partial<Quiz>) => void;
  addQuestion: (question: Question) => void;
  updateQuestion: (question: Question) => void;
  deleteQuestion: (questionId: string) => void;
};
export const useQuizEditorStore = create<QuizEditorStore>((set) => ({
  quiz: null,
  setQuiz: (quiz) => set({ quiz }),
  updateQuiz: (updates) =>
    set((state) => (state.quiz ? { quiz: { ...state.quiz, ...updates } } : {})),
  addQuestion: (question) =>
    set((state) =>
      state.quiz
        ? {
            quiz: {
              ...state.quiz,
              questions: [...state.quiz.questions, question],
            },
          }
        : {},
    ),
  updateQuestion: (question) =>
    set((state) =>
      state.quiz
        ? {
            quiz: {
              ...state.quiz,
              questions: state.quiz.questions.map((q) =>
                q._id === question._id ? question : q,
              ),
            },
          }
        : {},
    ),
  deleteQuestion: (questionId) =>
    set((state) =>
      state.quiz
        ? {
            quiz: {
              ...state.quiz,
              questions: state.quiz.questions.filter(
                (q) => q._id !== questionId,
              ),
            },
          }
        : {},
    ),
}));
