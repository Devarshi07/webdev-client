"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { isFaculty, useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const { currentUser } = useAccountContext();
  const [showAllCourses, setShowAllCourses] = useState(false);
  const router = useRouter();
  const reload = async () => {
    try {
      setCourses(await client.fetchAllCourses());
      const mine = await client.findMyCourses();
      setEnrolledIds(mine.map((item: { _id: string }) => item._id));
    } catch {
      setCourses([]);
      setEnrolledIds([]);
    }
  };
  useEffect(() => {
    if (!currentUser) {
      router.replace("/account/signin");
      return;
    }
    reload();
  }, [currentUser]);
  if (!currentUser) return null;
  const onAddCourse = async () => {
    await client.createCourse(course);
    await reload();
  };
  const onUpdateCourse = async () => {
    await client.updateCourse(course);
    await reload();
  };
  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await reload();
  };
  const visibleCourses = showAllCourses
    ? courses
    : courses.filter((c) => enrolledIds.includes(c._id));
  const canManage = isFaculty(currentUser);
  return (
    <div id="wd-dashboard">
      <div className="flex items-center justify-between">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        <button
          type="button"
          id="wd-enrollments-toggle"
          className="rounded bg-blue-600 px-3 py-1.5 text-white"
          onClick={() => setShowAllCourses(!showAllCourses)}
        >
          {showAllCourses ? "My Courses" : "Enrollments"}
        </button>
      </div>
      <hr />
      {canManage && (
        <div>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>
          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) => setCourse({ ...course, name: e.target.value })}
            id="wd-course-name"
          />
          <textarea
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) =>
              setCourse({ ...course, description: e.target.value })
            }
            id="wd-course-description"
          />
          <input
            id="wd-course-number"
            aria-label="Course number"
            className="mb-2 block rounded border px-3 py-1.5"
            value={course.number}
            onChange={(e) => setCourse({ ...course, number: e.target.value })}
          />
          <input
            id="wd-course-start-date"
            aria-label="Start date"
            type="date"
            className="mb-2 block rounded border px-3 py-1.5"
            value={course.startDate.slice(0, 10)}
            onChange={(e) =>
              setCourse({ ...course, startDate: e.target.value })
            }
          />
          <hr />
        </div>
      )}
      <h2 id="wd-dashboard-published">
        {showAllCourses ? "All Courses" : "Published Courses"} (
        {visibleCourses.length})
      </h2>
      <hr />
      {visibleCourses.length === 0 && (
        <p id="wd-dashboard-empty" className="text-neutral-600">
          {canManage
            ? "You have not created any courses yet. Use the New Course form above to add one."
            : "You are not enrolled in any courses yet. Click Enrollments to browse all courses and enroll."}
        </p>
      )}
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            canManage={canManage && enrolledIds.includes(c._id)}
            enrolledIds={enrolledIds}
            onChange={reload}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
