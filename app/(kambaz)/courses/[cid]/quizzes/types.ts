export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
export type Choice = { _id: string; text: string; correct?: boolean };
export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctAnswer?: boolean;
  possibleAnswers?: string[];
};
export type ShowCorrectAnswers = "IMMEDIATELY" | "AFTER_DUE_DATE" | "NEVER";
export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: ShowCorrectAnswers;
  accessCode?: string;
  accessCodeRequired?: boolean;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string | null;
  availableDate: string | null;
  untilDate: string | null;
  published: boolean;
  questions: Question[];
  points?: number;
  questionCount?: number;
};
export type Answer = string | boolean | null;
export type AttemptAnswer = {
  question: string;
  answer: Answer;
  correct: boolean;
  pointsEarned: number;
};
export type Attempt = {
  _id?: string;
  quiz: string;
  attemptNumber: number;
  answers: AttemptAnswer[];
  score: number;
  totalPoints: number;
  submittedAt: string;
  preview?: boolean;
  showCorrectAnswers: boolean;
  correctAnswers: Record<string, string | boolean | string[] | null>;
};
export type AttemptsInfo = {
  attemptsUsed: number;
  maxAttempts: number;
  latest: Attempt | null;
};
export type Submission = {
  user: { _id: string; username: string; firstName: string; lastName: string };
  attempts: Attempt[];
};
export type AttemptSummary = {
  quiz: string;
  score: number;
  totalPoints: number;
  attemptNumber: number;
  submittedAt: string;
};

export const QUIZ_TYPES = [
  { value: "GRADED_QUIZ", label: "Graded Quiz" },
  { value: "PRACTICE_QUIZ", label: "Practice Quiz" },
  { value: "GRADED_SURVEY", label: "Graded Survey" },
  { value: "UNGRADED_SURVEY", label: "Ungraded Survey" },
];
export const ASSIGNMENT_GROUPS = [
  { value: "QUIZZES", label: "Quizzes" },
  { value: "EXAMS", label: "Exams" },
  { value: "ASSIGNMENTS", label: "Assignments" },
  { value: "PROJECT", label: "Project" },
];
export const SHOW_CORRECT_ANSWERS = [
  { value: "IMMEDIATELY", label: "Immediately after submitting" },
  { value: "AFTER_DUE_DATE", label: "After the due date" },
  { value: "NEVER", label: "Never" },
];
export const QUESTION_TYPES = [
  { value: "MULTIPLE_CHOICE", label: "Multiple Choice" },
  { value: "TRUE_FALSE", label: "True/False" },
  { value: "FILL_IN_BLANK", label: "Fill in the Blank" },
];
export const labelFor = (
  options: { value: string; label: string }[],
  value: string,
) => options.find((option) => option.value === value)?.label ?? value;

export const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const totalPoints = (questions: Question[] = []) =>
  questions.reduce((sum, question) => sum + (Number(question.points) || 0), 0);

export const newQuestion = (): Question => ({
  _id: newId(),
  type: "MULTIPLE_CHOICE",
  title: "New Question",
  points: 1,
  question: "",
  choices: [
    { _id: newId(), text: "", correct: true },
    { _id: newId(), text: "", correct: false },
  ],
  correctAnswer: true,
  possibleAnswers: [""],
});

export const maxAttempts = (quiz: Quiz) =>
  quiz.multipleAttempts ? Math.max(1, Number(quiz.howManyAttempts) || 1) : 1;

export const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "";
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = date
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(" ", "")
    .toLowerCase();
  return `${day} at ${time}`;
};

export type AvailabilityStatus = "AVAILABLE" | "CLOSED" | "NOT_AVAILABLE_YET";
export const availabilityOf = (
  quiz: Pick<Quiz, "availableDate" | "untilDate">,
  now = new Date(),
): { status: AvailabilityStatus; label: string } => {
  if (quiz.availableDate && now < new Date(quiz.availableDate)) {
    return {
      status: "NOT_AVAILABLE_YET",
      label: `Not available until ${formatDate(quiz.availableDate)}`,
    };
  }
  if (quiz.untilDate && now > new Date(quiz.untilDate)) {
    return { status: "CLOSED", label: "Closed" };
  }
  return { status: "AVAILABLE", label: "Available" };
};

// Returns what is wrong with the order of the quiz dates, or "" if nothing.
export const dateProblem = (
  quiz: Pick<Quiz, "dueDate" | "availableDate" | "untilDate">,
) => {
  const due = quiz.dueDate ? new Date(quiz.dueDate) : null;
  const from = quiz.availableDate ? new Date(quiz.availableDate) : null;
  const until = quiz.untilDate ? new Date(quiz.untilDate) : null;
  if (from && until && from >= until) {
    return "Available from must be before Until.";
  }
  if (due && from && due < from) {
    return "The Due date can't be before Available from.";
  }
  if (due && until && due > until) {
    return "The Due date can't be after Until.";
  }
  return "";
};

// <input type="datetime-local"> works in local time without a zone,
// while the server stores ISO dates.
export const toInputValue = (iso: string | null | undefined) => {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
export const fromInputValue = (value: string) =>
  value ? new Date(value).toISOString() : null;
