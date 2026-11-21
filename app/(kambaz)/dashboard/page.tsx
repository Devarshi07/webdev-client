"use client";
import { useEffect, useState } from "react";
import { useAccountContext } from "../account/AccountContext";
import CourseCard from "./CourseCard";
import * as client from "../courses/client";
type Course = {
  _id: string;
  name: string;
  number: string;
  startDate: string;
  endDate: string;
  term: string;
  department: string;
  credits: number;
  description: string;
  image: string;
};
const emptyCourse: Course = {
  _id: "0",
  name: "New Course",
  number: "New Number",
  startDate: "2023-09-10",
  endDate: "2023-12-15",
  term: "",
  department: "D123",
  credits: 4,
  description: "New Description",
  image: "/images/reactjs.jpg",
};
export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const { currentUser } = useAccountContext();
  const [showAllCourses, setShowAllCourses] = useState(false);
  const fetchCourses = async () => {
    try {
      const allCourses = await client.fetchAllCourses();
      setCourses(allCourses);
      if (currentUser) {
        const enrolledCourses = await client.findMyCourses();
        setMyCourses(enrolledCourses);
      }
    } catch {
      setCourses([]);
    }
  };
  useEffect(() => {
    fetchCourses();
  }, [currentUser]);
  const onAddCourse = async () => {
    await client.createCourse(course);
    await fetchCourses();
  };
  const onUpdateCourse = async () => {
    await client.updateCourse(course);
    await fetchCourses();
  };
  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await fetchCourses();
  };
  const enroll = async (userId: string, courseId: string) => {
    await client.enrollIntoCourse(userId, courseId);
    await fetchCourses();
  };
  const unenroll = async (userId: string, courseId: string) => {
    await client.unenrollFromCourse(userId, courseId);
    await fetchCourses();
  };
  const isEnrolled = (id: string) => myCourses.some((c) => c._id === id);
  const visibleCourses = currentUser && !showAllCourses ? myCourses : courses;
  const canManage = !currentUser || currentUser.role === "FACULTY";
  return (
    <div id="wd-dashboard">
      <div className="flex items-center justify-between">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        {currentUser && (
          <button
            type="button"
            id="wd-enrollments-toggle"
            className="rounded bg-blue-600 px-3 py-1.5 text-white"
            onClick={() => setShowAllCourses(!showAllCourses)}
          >
            Enrollments
          </button>
        )}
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
            value={course.startDate}
            onChange={(e) =>
              setCourse({ ...course, startDate: e.target.value })
            }
          />
          <hr />
        </div>
      )}
      <h2 id="wd-dashboard-published">
        Published Courses ({visibleCourses.length})
      </h2>
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <div key={c._id}>
            <CourseCard
              course={c}
              canManage={canManage}
              onEdit={() => setCourse(c)}
              onDelete={() => onDeleteCourse(c._id)}
            />
            {currentUser &&
              (isEnrolled(c._id) ? (
                <button
                  type="button"
                  className="mt-2 rounded bg-red-600 px-3 py-1.5 text-white"
                  onClick={() => unenroll(currentUser._id, c._id)}
                >
                  Unenroll
                </button>
              ) : (
                <button
                  type="button"
                  className="mt-2 rounded bg-green-600 px-3 py-1.5 text-white"
                  onClick={() => enroll(currentUser._id, c._id)}
                >
                  Enroll
                </button>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
