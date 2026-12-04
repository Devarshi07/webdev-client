// Project landing page: team member names, course sections and repository links.
const TEAM = [
  { name: "Devarshi Anil Mahajan", section: "CS 5610-09 · CRN 21441" },
  { name: "Sarthak Vikas Sonawane", section: "CS 5610-09 · CRN 21441" },
];
const REPOSITORIES = [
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
];
export default function Landing() {
  return (
    <div id="wd-landing" className="max-w-3xl">
      <h1 className="mb-1 text-3xl font-semibold">Kambaz Quizzes</h1>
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
        {REPOSITORIES.map((repo) => (
          <li key={repo.id}>
            <a id={repo.id} href={repo.href} target="_blank" rel="noreferrer" className="text-red-600">
              {repo.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
