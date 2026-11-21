"use client";
import { useState } from "react";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
export default function WorkingWithRemoteObjects() {
  const [assignment, setAssignment] = useState({
    id: 1, title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10", completed: false, score: 0,
  });
  const [module, setModule] = useState({
    id: "M101", name: "Express",
    description: "HTTP server exercises", course: "CS5610",
  });
  const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
  const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;
  return (
    <div id="wd-working-with-remote-objects">
      <h3>Working With Objects</h3>
      <h4>Retrieving Objects</h4>
      <a id="wd-retrieve-assignments"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        href={`${HTTP_SERVER}/lab5/assignment`}>
        Get Assignment
      </a>
      <hr />
      <h4>Retrieving Properties</h4>
      <a id="wd-retrieve-assignment-title"
        href={`${HTTP_SERVER}/lab5/assignment/title`}>
        Get Title
      </a>
      <hr />
      <h4>Modifying Properties</h4>
      <a id="wd-update-assignment-title"
        href={`${ASSIGNMENT_API_URL}/title/${assignment.title}`}>
        Update Title
      </a>
      <input id="wd-assignment-title" value={assignment.title}
        className="ms-2 rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} />
      <br />
      <a id="wd-update-assignment-score"
        href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}>
        Update Score
      </a>
      <input id="wd-assignment-score" type="number" value={assignment.score}
        className="ms-2 mt-2 rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setAssignment({ ...assignment, score: Number(e.target.value) })} />
      <br />
      <a id="wd-update-assignment-completed"
        href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}>
        Update Completed
      </a>
      <input id="wd-assignment-completed" type="checkbox" checked={assignment.completed}
        className="ms-2 mt-2"
        onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })} />
      <hr />
      <h4>Module</h4>
      <a id="wd-retrieve-module" href={MODULE_API_URL}>
        Get Module
      </a>
      <a id="wd-retrieve-module-name" className="ms-2" href={`${MODULE_API_URL}/name`}>
        Get Module Name
      </a>
      <br />
      <a id="wd-update-module-name"
        href={`${MODULE_API_URL}/name/${module.name}`}>
        Update Module Name
      </a>
      <input id="wd-module-name" value={module.name}
        className="ms-2 mt-2 rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setModule({ ...module, name: e.target.value })} />
      <br />
      <a id="wd-update-module-description"
        href={`${MODULE_API_URL}/description/${module.description}`}>
        Update Module Description
      </a>
      <input id="wd-module-description" value={module.description}
        className="ms-2 mt-2 rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setModule({ ...module, description: e.target.value })} />
      <hr />
    </div>
  );
}
