"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import * as client from "../../../client";
import * as accountClient from "../../../../account/client";
import {
  emptyUser,
  isFaculty,
  useAccountContext,
  type User,
} from "../../../../account/AccountContext";
import PeopleTable from "../Table";
export default function PeopleTablePage() {
  const params = useParams<{ cid: string }>();
  const cid = params.cid ?? "RS101";
  const [users, setUsers] = useState<any[]>([]);
  const { currentUser } = useAccountContext();
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [user, setUser] = useState(emptyUser);
  const canManage = isFaculty(currentUser);
  const fetchUsers = async () => {
    const enrolled = await client.findUsersForCourse(cid);
    setUsers(enrolled);
    setAllUsers(await accountClient.findAllUsers());
  };
  useEffect(() => {
    void fetchUsers();
  }, [cid]);
  const enroll = async (userId: string) => {
    await client.enrollIntoCourse(userId, cid);
    await fetchUsers();
  };
  const unenroll = async (userId: string) => {
    await client.unenrollFromCourse(userId, cid);
    await fetchUsers();
  };
  return (
    <div>
      {canManage && (
        <div className="mb-3 flex gap-2">
          <select
            aria-label="Person to enroll"
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            value={user._id}
            onChange={(e) =>
              setUser(
                allUsers.find((item) => item._id === e.target.value) ??
                  emptyUser,
              )
            }
          >
            <option value="">Select a person</option>
            {allUsers
              .filter(
                (item) => !users.some((person) => person._id === item._id),
              )
              .map((item) => (
                <option key={item._id} value={item._id}>
                  {item.firstName} {item.lastName}
                </option>
              ))}
          </select>
          <button
            type="button"
            className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
            disabled={!user._id}
            onClick={() => {
              enroll(user._id);
              setUser(emptyUser);
            }}
          >
            Add Person
          </button>
        </div>
      )}
      <PeopleTable
        users={users}
        fetchUsers={() => void fetchUsers()}
        canEdit={canManage}
        onRemove={canManage ? (userId) => void unenroll(userId) : undefined}
      />
    </div>
  );
}
