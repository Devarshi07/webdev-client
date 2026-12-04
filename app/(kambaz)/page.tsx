"use client";
import Link from "next/link";
import { useAccountContext } from "./account/AccountContext";
// Project landing page: who built it and where the source lives.
const TEAM = [{ name: "Devarshi Anil Mahajan", section: "CS 5610-09 · CRN 21441" }];
const LINKS = [
  {
    id: "wd-landing-client-repo",
    label: "Client (Next.js) GitHub repository",
    href: "https://github.com/Devarshi07/webdev-client/tree/project",
  },
  {
    id: "wd-landing-server-repo",
    label: "Server (Node/Express) GitHub repository",
    href: "https://github.com/Devarshi07/webdev-server/tree/project",
  },
  {
    id: "wd-landing-design-doc",
    label: "Design and user guide",
    href: "https://github.com/Devarshi07/webdev-client/blob/project/DESIGN.md",
  },
];
export default function Landing() {
  const { currentUser } = useAccountContext();
  return (
    <div id="wd-landing" className="max-w-3xl">
      <h1 className="mb-1 text-3xl font-semibold">Kambaz Quizzes</h1>
      <p className="mt-0 text-neutral-600">
        CS5610 Web Development final project. Faculty create, edit, preview and
        publish quizzes in their courses; students enroll, take quizzes and see
        their scores.
      </p>
      <h2 className="mt-6 mb-2 text-xl font-semibold">Team</h2>
      <table id="wd-landing-team" className="w-full max-w-md border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Section</th>
          </tr>
        </thead>
        <tbody>
          {TEAM.map((member) => (
            <tr key={member.name} className="border-b border-neutral-200">
              <td className="p-2">{member.name}</td>
              <td className="p-2">{member.section}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="mt-6 mb-2 text-xl font-semibold">Source code</h2>
      <ul className="m-0 list-disc space-y-1 ps-6">
        {LINKS.map((link) => (
          <li key={link.id}>
            <a id={link.id} href={link.href} target="_blank" rel="noreferrer" className="text-red-600">
              {link.label}
            </a>
          </li>
        ))}
        <li>
          <a id="wd-landing-node-server" href={process.env.NEXT_PUBLIC_HTTP_SERVER} className="text-red-600">
            Node server
          </a>
        </li>
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        {currentUser ? (
          <Link href="/dashboard" className="rounded bg-red-600 px-4 py-2 text-white no-underline">
            Go to Dashboard
          </Link>
        ) : (
          <>
            <Link href="/account/signin" id="wd-landing-signin" className="rounded bg-red-600 px-4 py-2 text-white no-underline">
              Sign in
            </Link>
            <Link href="/account/signup" id="wd-landing-signup" className="rounded border border-neutral-300 bg-white px-4 py-2 text-neutral-900 no-underline">
              Sign up
            </Link>
          </>
        )}
        <Link href="/labs" className="rounded border border-neutral-300 bg-white px-4 py-2 text-neutral-900 no-underline">
          Labs
        </Link>
      </div>
    </div>
  );
}
