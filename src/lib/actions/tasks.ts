"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";
import { STARTER_TASKS } from "@/lib/data/task-presets";

const phaseSchema = z.enum(["pre_launch", "launch", "post_launch"]);
const statusSchema = z.enum(["todo", "in_progress", "done"]);

export async function addTask(input: { businessId: string; title: string; phase: string }) {
  await requireUser();
  const parsed = z
    .object({ businessId: z.uuid(), title: z.string().trim().min(1).max(200), phase: phaseSchema })
    .safeParse(input);
  if (!parsed.success) return { ok: false as const };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_tasks")
    .insert({
      business_id: parsed.data.businessId,
      title: parsed.data.title,
      phase: parsed.data.phase,
      source_module: "launch",
    })
    .select("id")
    .single();

  if (error) return { ok: false as const };
  revalidatePath(`/businesses/${parsed.data.businessId}/launch`);
  return { ok: true as const, id: data.id };
}

export async function seedStarterTasks(businessId: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("business_tasks").insert(
    STARTER_TASKS.map((task, index) => ({
      business_id: businessId,
      title: task.title,
      phase: task.phase,
      source_module: "launch" as const,
      position: index,
    })),
  );
  revalidatePath(`/businesses/${businessId}/launch`);
}

export async function updateTaskStatus(businessId: string, taskId: string, status: string) {
  await requireUser();
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.from("business_tasks").update({ status: parsed.data }).eq("id", taskId);
  revalidatePath(`/businesses/${businessId}/launch`);
  revalidatePath(`/businesses/${businessId}`);
}

export async function deleteTask(businessId: string, taskId: string) {
  await requireUser();
  const supabase = await createClient();
  await supabase.from("business_tasks").delete().eq("id", taskId);
  revalidatePath(`/businesses/${businessId}/launch`);
  revalidatePath(`/businesses/${businessId}`);
}
