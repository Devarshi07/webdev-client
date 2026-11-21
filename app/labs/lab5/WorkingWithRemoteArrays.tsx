"use client";
import { useState } from "react";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
export default function WorkingWithRemoteArrays() {
  const API = `${HTTP_SERVER}/lab5/todos`;
  const [todo, setTodo] = useState({
    id: "1",
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    completed: false,
  });
  return (
    <div id="wd-working-with-arrays">
      <h3>Working with Arrays</h3>
      <h4>Retrieving Arrays</h4>
      <a id="wd-retrieve-todos" href={API}>Get Todos</a>
      <hr />
      <h4>Retrieving an Item from an Array by ID</h4>
      <a id="wd-retrieve-todo-by-id" href={`${API}/${todo.id}`}>
        Get Todo by ID
      </a>
      <input id="wd-todo-id" value={todo.id}
        className="ms-2 rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setTodo({ ...todo, id: e.target.value })} />
      <hr />
      <h4>Filtering Array Items</h4>
      <a id="wd-retrieve-completed-todos" href={`${API}?completed=true`}>
        Get Completed Todos
      </a>
      <hr />
      <h4>Creating new Items in an Array</h4>
      <a id="wd-create-todo" href={`${API}/create`}>Create Todo</a>
      <hr />
      <h4>Removing from an Array</h4>
      <a id="wd-remove-todo" href={`${API}/${todo.id}/delete`}>
        Remove Todo with ID = {todo.id}
      </a>
      <hr />
      <h4>Updating an Item in an Array</h4>
      <a href={`${API}/${todo.id}/title/${todo.title}`} id="wd-update-todo-title">
        Update Todo
      </a>
      <input value={todo.id}
        className="ms-2 rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setTodo({ ...todo, id: e.target.value })} />
      <input value={todo.title}
        className="ms-2 rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setTodo({ ...todo, title: e.target.value })} />
      <br />
      <a id="wd-update-todo-completed"
        href={`${API}/${todo.id}/completed/${todo.completed}`}>
        Complete Todo ID = {todo.id}
      </a>
      <input type="checkbox" checked={todo.completed} className="ms-2 mt-2"
        onChange={(e) => setTodo({ ...todo, completed: e.target.checked })} />
      <br />
      <a id="wd-update-todo-description"
        href={`${API}/${todo.id}/description/${todo.description}`}>
        Describe Todo ID = {todo.id}
      </a>
      <input value={todo.description}
        className="ms-2 mt-2 rounded border border-neutral-300 px-3 py-1.5"
        onChange={(e) => setTodo({ ...todo, description: e.target.value })} />
      <hr />
    </div>
  );
}
