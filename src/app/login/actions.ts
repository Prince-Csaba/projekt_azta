"use server";

import { redirect } from "next/navigation";
import { createSession, deleteSession, validPassword, validateAuthConfiguration } from "@/lib/auth";
import { completeLoginAttempt, reserveLoginAttempt } from "@/lib/login-rate-limit";

export async function login(formData: FormData): Promise<void> {
  const password = formData.get("password");
  let result: "success" | "invalid" | "limited" | "unavailable";
  try {
    validateAuthConfiguration();
    const attempt = await reserveLoginAttempt();
    if (!attempt) {
      result = "limited";
    } else {
      const correct = validPassword(typeof password === "string" && password.length <= 512 ? password : "");
      await completeLoginAttempt(attempt, correct);
      if (correct) {
        await createSession();
        result = "success";
      } else {
        result = "invalid";
      }
    }
  } catch (error) {
    console.error("Login unavailable:", error);
    result = "unavailable";
  }

  if (result === "success") redirect("/");
  redirect(`/login?error=${result}`);
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
