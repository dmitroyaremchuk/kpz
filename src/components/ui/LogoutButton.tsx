"use client";

import { useRouter } from "next/navigation";
import { request } from "../api";
import { Button } from "./Button";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await request("POST", "/api/auth/logout");
    router.push("/login");
    router.refresh();
  }

  return (
    <Button variant="secondary" size="sm" onClick={logout}>
      Вийти
    </Button>
  );
}
