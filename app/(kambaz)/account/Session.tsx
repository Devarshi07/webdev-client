"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useAccountContext } from "./AccountContext";
import * as client from "./client";
export default function Session({ children }: { children: ReactNode }) {
  const { setCurrentUser } = useAccountContext();
  const [pending, setPending] = useState(true);
  const fetchProfile = async () => {
    try {
      const currentUser = await client.profile();
      setCurrentUser(currentUser);
    } catch {
      setCurrentUser(null);
    }
    setPending(false);
  };
  useEffect(() => {
    fetchProfile();
  }, []);
  if (pending) return null;
  return children;
}
