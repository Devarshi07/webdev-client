import axios from "axios";
import type {
  Answer,
  Attempt,
  AttemptsInfo,
  AttemptSummary,
  Quiz,
  Submission,
} from "./types";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;
export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(
    `${COURSES_API}/${courseId}/quizzes`,
  );
  return data as Quiz[];
};
export const createQuizForCourse = async (
  courseId: string,
  quiz: Partial<Quiz> = {},
) => {
  const { data } = await axiosWithCredentials.post(
    `${COURSES_API}/${courseId}/quizzes`,
    quiz,
  );
  return data as Quiz;
};
export const findQuizById = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data as Quiz;
};
export const updateQuiz = async (quiz: Partial<Quiz> & { _id: string }) => {
  const { data } = await axiosWithCredentials.put(
    `${QUIZZES_API}/${quiz._id}`,
    quiz,
  );
  return data as Quiz;
};
export const deleteQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.delete(
    `${QUIZZES_API}/${quizId}`,
  );
  return data;
};
export const copyQuiz = async (quizId: string, courseId: string) => {
  const { data } = await axiosWithCredentials.post(
    `${QUIZZES_API}/${quizId}/copy`,
    { courseId },
  );
  return data as Quiz;
};
export const checkAccessCode = async (quizId: string, accessCode: string) => {
  const { data } = await axiosWithCredentials.post(
    `${QUIZZES_API}/${quizId}/access`,
    { accessCode },
  );
  return data.valid as boolean;
};
export const findMyAttempts = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(
    `${QUIZZES_API}/${quizId}/attempts`,
  );
  return data as AttemptsInfo;
};
export const submitAttempt = async (
  quizId: string,
  answers: Record<string, Answer>,
  accessCode = "",
) => {
  const { data } = await axiosWithCredentials.post(
    `${QUIZZES_API}/${quizId}/attempts`,
    { answers, accessCode },
  );
  return data as Attempt;
};
export const findSubmissions = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(
    `${QUIZZES_API}/${quizId}/submissions`,
  );
  return data as Submission[];
};
export const findMyLatestAttemptsForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(
    `${COURSES_API}/${courseId}/quizzes/attempts`,
  );
  return data as AttemptSummary[];
};
