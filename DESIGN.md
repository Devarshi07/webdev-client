# Kambaz Quizzes — design and user guide

CS5610 Web Development final project · Devarshi Anil Mahajan and Sarthak Vikas Sonawane · CS 5610-09 · CRN 21441

## Goals

Kambaz is the course's learning management system. This project adds a
**Quizzes** section to it so that:

- Faculty can build quizzes in their own courses, configure how they run,
  preview them as a student would, and publish them when ready.
- Students can find the quizzes in the courses they are enrolled in, take
  them within the rules the faculty set, and come back later to see their
  score and what they answered.
- Each user only sees their own courses, and only Faculty can change course
  content.

## Architecture

```
Browser ──► Next.js client (Vercel) ──axios, session cookie──► Express API (Render) ──► MongoDB (Atlas)
```

- **Client:** Next.js App Router with React client components. Screens live under
  `app/(kambaz)/courses/[cid]/quizzes`. `client.ts` wraps the HTTP calls,
  `types.ts` holds the quiz types and shared helpers (availability, dates,
  points). A small Zustand store (`store/quizEditorStore.ts`) holds the quiz
  being edited.
- **Server:** Express with `express-session`. Each feature follows the same
  schema → model → DAO → routes pattern used for courses, modules and
  assignments. `Kambaz/Quizzes` handles quizzes. `Kambaz/QuizAttempts` stores
  student attempts. `Kambaz/Quizzes/grading.ts` grades answers and hides
  answers from students.
- **Data:**
  - `quizzes`: one document per quiz, with its settings and an embedded
    `questions` array. Each question has a type, title, points, HTML text,
    and its answers (choices with one marked correct, a true/false value,
    or a list of accepted blanks).
  - `quizAttempts`: one document per submitted attempt. It holds the quiz,
    user, attempt number, each answer with whether it was correct, the score,
    and the time it was submitted.

## Design decisions

- **Grading happens on the server.** The client sends only the answers. The
  server grades them against the stored quiz, so a student can't change the
  score. Before a quiz is sent to a student, the server removes the correct
  answers and the access code from it.
- **The server enforces the rules.** It refuses an attempt when:
  - the quiz is unpublished
  - it is outside the Available–Until window
  - the access code is wrong
  - the student has used all of their attempts

  The client checks the same things so it can explain why a student can't
  start.
- **Faculty previews use the same grading path but are not saved.** This
  keeps preview scores identical to what students would get.
- **Questions are embedded in the quiz document.** Questions are always read
  and saved together with their quiz, so one document keeps saves atomic and
  makes copying a quiz to another course a single insert.
- **One unsaved copy for both editor tabs.** The Details and Questions tabs
  edit the same draft in a Zustand store, so switching tabs keeps your edits.
  **Save** writes the whole quiz. **Cancel** throws the draft away.
- **Quiz dates must be in order.** *Available from* must come before
  *Until*, and the *Due* date must fall between them. The editor shows the
  problem under the dates and won't save, and the server rejects the same
  cases.
- **Fill-in-the-blank answers are compared case-insensitively** and ignore
  extra spaces at either end.
- **Lock Questions After Answering** only applies with **One Question at a
  Time**, as in Canvas. Once a student moves to the next question, they
  can't go back.
- **Time limit:** a countdown runs while the quiz is open. At 0:00 the quiz
  submits itself with whatever has been answered.
- **Show Correct Answers** can be *Immediately*, *After the due date*, or
  *Never*. The server decides whether to include the correct answers when it
  returns an attempt.
- **Rich text:** the quiz instructions and question text use a Quill editor
  (`react-quill-new`). It is loaded only in the browser because Quill needs
  the DOM.

## User guide

### Getting started

1. Open the site and click **Sign up**. Pick a username and password, and
   choose **Student** or **Faculty**.
2. **Faculty:** on the Dashboard, fill in the New Course form and click
   **Add**. Your courses appear under Published Courses.
3. **Students:** your Dashboard starts empty. Click **Enrollments** to see
   every course, then click **Enroll** on the ones you want. Click
   **My Courses** to go back.
4. Click a course card to open it, then click **Quizzes** in the course menu.

### Faculty: building a quiz

1. On the Quizzes page, click **+ Quiz**. A quiz named "Unnamed Quiz" is
   created and the editor opens.
2. **Details tab:** set the title, the instructions, and the quiz settings:
   - quiz type and assignment group
   - shuffle answers and time limit
   - multiple attempts and how many
   - when to show correct answers
   - access code
   - one question at a time and lock questions after answering
   - webcam required
   - due, available-from and until dates
3. **Questions tab:** click **New Question**. Choose the type
   (Multiple Choice, True/False, Fill in the Blank), then enter the title,
   points and question text.
   - **Multiple choice:** add answers and pick the one correct answer with
     its radio button.
   - **True/False:** pick which one is correct.
   - **Fill in the blank:** list every accepted answer.

   Click **Save Question** (or **Update Question** when editing). Use the
   pencil and trash icons to edit or remove a question.
4. Click **Save** to save and open the quiz's details. Click **Save &
   Publish** to save, publish, and return to the quiz list. Click **Cancel**
   to leave without saving.
5. On the details page, click **Preview** to take the quiz as a student
   would. Your answers are graded but not saved. Click **Edit Quiz** to go
   back to the questions.
6. On the details page, click **Student Results** to see every student in
   the course, how many attempts they used and their last score. Click
   **View answers** to see what a student answered, attempt by attempt.
7. On the quiz list, click the 🚫/✅ icon to publish or unpublish a quiz.
   Use the ⋮ menu to edit, delete, publish, copy the quiz to another of your
   courses, or sort the list by name, due date or available date.

### Students: taking a quiz

1. Open the course's **Quizzes** page. Each quiz shows whether it is
   available, its due date, points and number of questions. After you take
   a quiz, it also shows your score.
2. Click the quiz, then **Start the Quiz**. If the quiz needs an access code,
   enter the one your instructor gave you.
3. Answer the questions. A timer shows how much time is left, and the side
   list shows which questions you have answered. Click **Submit Quiz** when
   you are done.
4. Your score appears right away. Correct answers are marked green with a
   check, and wrong ones red with an ✗.
5. Later, open the quiz and click **View last attempt** to review your
   answers. Click **Retake the Quiz** if you have attempts left.
