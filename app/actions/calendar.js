"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function regenerateCalendarToken() {
  const user = await requireUser();
  const token = randomBytes(24).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: { calendarToken: token },
  });
  revalidatePath("/calendar");
  return { token };
}
