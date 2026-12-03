import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const LAB6_API = `${HTTP_SERVER}/lab6`;
const TODOS_API = `${LAB6_API}/todos`;
const USERS_API = `${HTTP_SERVER}/api/users`;
export type Todo = {
  _id: string;
  title: string;
  completed: boolean;
  description?: string;
};
export type Lab6User = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  role: string;
  loginId?: string;
  section?: string;
};
export const fetchLab6Status = async () => {
  const { data } = await axios.get(`${LAB6_API}/status`);
  return data;
};
export const fetchTodos = async (completed?: boolean): Promise<Todo[]> => {
  const url =
    completed === undefined ? TODOS_API : `${TODOS_API}?completed=${completed}`;
  const { data } = await axios.get(url);
  return data;
};
export const fetchTodoById = async (todoId: string): Promise<Todo> => {
  const { data } = await axios.get(`${TODOS_API}/${todoId}`);
  return data;
};
export const createTodo = async (todo: Partial<Todo>): Promise<Todo> => {
  const { data } = await axios.post(TODOS_API, todo);
  return data;
};
export const updateTodo = async (
  todoId: string,
  updates: Partial<Todo>,
): Promise<Todo> => {
  const { data } = await axios.put(`${TODOS_API}/${todoId}`, updates);
  return data;
};
export const deleteTodo = async (todoId: string) => {
  const { data } = await axios.delete(`${TODOS_API}/${todoId}`);
  return data;
};
export const findAllUsers = async (): Promise<Lab6User[]> => {
  const { data } = await axios.get(USERS_API);
  return data;
};
export const findUsersByRole = async (role: string): Promise<Lab6User[]> => {
  const { data } = await axios.get(`${USERS_API}?role=${role}`);
  return data;
};
export const findUsersByPartialName = async (
  name: string,
): Promise<Lab6User[]> => {
  const { data } = await axios.get(
    `${USERS_API}?name=${encodeURIComponent(name)}`,
  );
  return data;
};
export const findUserById = async (userId: string): Promise<Lab6User> => {
  const { data } = await axios.get(`${USERS_API}/${userId}`);
  return data;
};
export const createUser = async (
  user: Partial<Lab6User> & { password: string },
): Promise<Lab6User> => {
  const { data } = await axios.post(USERS_API, user);
  return data;
};
export const updateUser = async (user: Lab6User) => {
  const { data } = await axios.put(`${USERS_API}/${user._id}`, user);
  return data;
};
export const deleteUser = async (userId: string) => {
  const { data } = await axios.delete(`${USERS_API}/${userId}`);
  return data;
};
