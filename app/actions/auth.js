"use server";

import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  verifyPassword,
  createSession,
  destroySession,
} from "@/lib/auth";
import { ROLES, fromList } from "@/lib/constants";

const VALID_ROLES = Object.values(ROLES);

export async function registerAction(prevState, formData) {
  const name = (formData.get("name") || "").toString().trim();
  const email = (formData.get("email") || "").toString().trim().toLowerCase();
  const password = (formData.get("password") || "").toString();
  const role = (formData.get("role") || "").toString();

  if (!name || !email || !password) {
    return { error: "Name, email, and password are all required." };
  }
  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }
  if (!VALID_ROLES.includes(role)) {
    return { error: "Please choose a valid account type." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with that email already exists." };
  }

  const data = {
    name,
    email,
    passwordHash: await hashPassword(password),
    role,
    calendarToken: randomBytes(24).toString("hex"),
  };

  if (role === ROLES.FACILITATOR) {
    data.facilitatorType = (formData.get("facilitatorType") || "INDIVIDUAL").toString();
    data.orgName = (formData.get("orgName") || "").toString().trim() || null;
  } else if (role === ROLES.INDIVIDUAL) {
    const skills = formData.getAll("skills").map((s) => s.toString());
    if (skills.length === 0) {
      return { error: "Select at least one skill you can offer." };
    }
    data.skills = fromList(skills);
  } else if (role === ROLES.BAND) {
    data.bandName = (formData.get("bandName") || name).toString().trim();
    const count = parseInt((formData.get("memberCount") || "").toString(), 10);
    data.memberCount = Number.isNaN(count) ? null : count;
  }

  const user = await prisma.user.create({ data });
  await createSession(user);
  redirect("/dashboard");
}

export async function loginAction(prevState, formData) {
  const email = (formData.get("email") || "").toString().trim().toLowerCase();
  const password = (formData.get("password") || "").toString();
  const next = (formData.get("next") || "/dashboard").toString();

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Invalid email or password." };
  }

  await createSession(user);
  redirect(next.startsWith("/") ? next : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
