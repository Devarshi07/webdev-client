"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";
export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [error, setError] = useState("");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();
  const signup = async () => {
    if (!username || !password) {
      setError("Username and password are required");
      return;
    }
    if (password !== verifyPassword) {
      setError("Passwords do not match");
      return;
    }
    const user = {
      username,
      password,
      firstName: "",
      lastName: "",
      email: "",
      role,
      loginId: "",
      section: "",
      lastActivity: "",
      totalActivity: "",
    };
    try {
      const current = await client.signup(user);
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (e: unknown) {
      const message = (e as { response?: { data?: { message?: string } } })
        .response?.data?.message;
      setError(message ?? "Unable to sign up. Try again later.");
    }
  };
  return (
    <div id="wd-signup-screen" className="w-full max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>
      {error && (
        <div
          id="wd-signup-error"
          className="mb-2 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}
      <input
        aria-label="Username"
        placeholder="username"
        id="wd-username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="wd-username mb-2 w-full rounded border border-neutral-300 bg-white px-3 py-2"
      />
      <input
        aria-label="Password"
        placeholder="password"
        type="password"
        id="wd-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="wd-password mb-2 w-full rounded border border-neutral-300 bg-white px-3 py-2"
      />
      <input
        aria-label="Verify password"
        placeholder="verify password"
        type="password"
        value={verifyPassword}
        onChange={(e) => setVerifyPassword(e.target.value)}
        className="wd-password-verify mb-2 w-full rounded border border-neutral-300 bg-white px-3 py-2"
      />
      <label htmlFor="wd-signup-role" className="mb-1 block text-sm">
        I am signing up as
      </label>
      <select
        id="wd-signup-role"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        className="mb-2 w-full rounded border border-neutral-300 bg-white px-3 py-2"
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button
        type="button"
        id="wd-signup-btn"
        onClick={signup}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white no-underline"
      >
        Sign up
      </button>
      <Link
        id="wd-signin-link"
        href="/account/signin"
        className="text-blue-600"
      >
        Sign in
      </Link>
    </div>
  );
}
