# Kambaz Quizzes — client

Next.js client for **Kambaz**, the CS5610 learning management system, extended
with a **Quizzes** section for the final project. The HTTP API lives in
[webdev-server](https://github.com/Devarshi07/webdev-server/tree/project).

- Design and user guide: [DESIGN.md](DESIGN.md)
- Team: Devarshi Anil Mahajan and Sarthak Vikas Sonawane (CS 5610-09 · CRN 21441)

## Features

- **Accounts:** sign up (choose Student or Faculty), sign in, profile, sign out.
  Several users can be signed in at the same time from different browsers.
- **Courses per user:** the Dashboard shows only the courses you created
  (Faculty) or enrolled in (Students). Students click **Enrollments** to browse
  every course and enroll. Only Faculty can edit course content.
- **Quizzes (Faculty):** create, edit, preview, publish/unpublish, delete,
  sort, and copy quizzes to another course. **Student Results** shows who
  took a quiz, their scores, and what they answered. Quizzes have multiple choice,
  true/false and fill-in-the-blank questions, with a rich text editor for the
  instructions and question text.
- **Quizzes (Students):** see published quizzes with availability, due date,
  points, question count and last score. Students take a quiz (with access
  code, time limit, one question at a time and question locking when the
  faculty turned them on), up to the allowed number of attempts. Students can
  review their last attempt, with each question marked right or wrong.

## Tech

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Zustand, axios,
react-icons, and react-quill-new for the rich text editor.

## Run locally

1. Start the server (see the server README). It listens on
   `http://localhost:4000`.
2. Create `.env.development` here:

   ```
   NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000
   ```

3. Install and run:

   ```
   npm install
   npm run dev
   ```

4. Open http://localhost:3000.

## Main routes

| Route | Screen |
| --- | --- |
| `/` | Landing page: team, section, repository links |
| `/account/signin`, `/account/signup`, `/account/profile` | Accounts |
| `/dashboard` | Your courses; Enrollments shows all courses |
| `/courses/[cid]/quizzes` | Quiz list |
| `/courses/[cid]/quizzes/[qid]` | Quiz details (Faculty) or quiz start page (Students) |
| `/courses/[cid]/quizzes/[qid]/editor` | Quiz editor, Details tab |
| `/courses/[cid]/quizzes/[qid]/editor/questions` | Quiz editor, Questions tab |
| `/courses/[cid]/quizzes/[qid]/preview` | Faculty preview (answers not saved) |
| `/courses/[cid]/quizzes/[qid]/take` | Student takes the quiz |
| `/courses/[cid]/quizzes/[qid]/results` | Student's last attempt |
| `/courses/[cid]/quizzes/[qid]/submissions` | Faculty: every student's attempts, scores and answers |

## Deploying

Deploy on Vercel with `NEXT_PUBLIC_HTTP_SERVER` set to the deployed server URL.
