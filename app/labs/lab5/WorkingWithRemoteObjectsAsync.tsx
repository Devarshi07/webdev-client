"use client";
import { useEffect, useState } from "react";
import * as client from "./client";
type Assignment = {
  id?: number;
  title?: string;
  description?: string;
  due?: string;
  completed?: boolean;
  score?: number;
};
export default function WorkingWithRemoteObjectsAsynchronously() {
  const [assignment, setAssignment] = useState<Assignment>({});
  const fetchAssignment = async () => {
    setAssignment(await client.fetchAssignment());
  };
  const updateTitle = async () => {
    setAssignment(await client.updateTitle(assignment.title ?? ""));
  };
  useEffect(() => {
    fetchAssignment();
  }, []);
  return (
    <div id="wd-asynchronous-objects">
      <h3>Working with Objects Asynchronously</h3>
      <h4>Assignment</h4>
      <input id="wd-assignment-title-async" value={assignment.title ?? ""}
        className="mb-2 block rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} />
      <textarea id="wd-assignment-description-async" rows={3}
        value={assignment.description ?? ""}
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setAssignment({ ...assignment, description: e.target.value })} />
      <input id="wd-assignment-due-async" type="date" value={assignment.due ?? ""}
        className="mb-2 block rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setAssignment({ ...assignment, due: e.target.value })} />
      <label htmlFor="wd-assignment-completed-async" className="me-2">
        <input id="wd-assignment-completed-async" type="checkbox"
          checked={assignment.completed ?? false} className="me-1"
          onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })} />
        Completed
      </label>
      <button type="button" onClick={updateTitle}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
        Update Title
      </button>
      <pre>{JSON.stringify(assignment, null, 2)}</pre>
      <hr />
    </div>
  );
}
