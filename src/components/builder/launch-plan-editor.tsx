"use client";

import { useState, useTransition } from "react";
import { Plus, X, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { addTask, updateTaskStatus, deleteTask, seedStarterTasks } from "@/lib/actions/tasks";
import { TASK_PHASE_LABELS, TASK_PHASE_ORDER } from "@/lib/data/task-presets";
import type { Tables, TaskPhase } from "@/types/database";

type Task = Tables<"business_tasks">;

export function LaunchPlanEditor({
  businessId,
  initialTasks,
}: {
  businessId: string;
  initialTasks: Task[];
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const [drafts, setDrafts] = useState<Record<TaskPhase, string>>({
    pre_launch: "",
    launch: "",
    post_launch: "",
  });
  const [, startTransition] = useTransition();
  const [seeding, setSeeding] = useState(false);

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;

  function handleToggle(task: Task) {
    const nextStatus = task.status === "done" ? "todo" : "done";
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
    startTransition(() => {
      updateTaskStatus(businessId, task.id, nextStatus);
    });
  }

  function handleAdd(phase: TaskPhase) {
    const title = drafts[phase].trim();
    if (!title) return;
    setDrafts((prev) => ({ ...prev, [phase]: "" }));
    startTransition(async () => {
      const result = await addTask({ businessId, title, phase });
      if (result.ok) {
        setTasks((prev) => [
          ...prev,
          {
            id: result.id,
            business_id: businessId,
            title,
            description: null,
            phase,
            priority: "medium",
            status: "todo",
            due_date: null,
            source_module: "launch",
            position: prev.length,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]);
      }
    });
  }

  function handleDelete(taskId: string) {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    startTransition(() => {
      deleteTask(businessId, taskId);
    });
  }

  function handleSeed() {
    setSeeding(true);
    startTransition(async () => {
      await seedStarterTasks(businessId);
      window.location.reload();
    });
  }

  if (total === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center">
        <Sparkles className="mx-auto h-6 w-6 text-primary" />
        <p className="mt-3 font-medium text-foreground">Start with a proven checklist</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a standard pre-launch, launch, and post-launch checklist, then edit it to fit your
          business.
        </p>
        <Button className="mt-4" onClick={handleSeed} disabled={seeding}>
          {seeding ? "Adding…" : "Add starter checklist"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
        <span className="shrink-0 text-sm text-muted-foreground">
          {done} of {total} done
        </span>
      </div>

      {TASK_PHASE_ORDER.map((phase) => {
        const phaseTasks = tasks.filter((t) => t.phase === phase);
        return (
          <div key={phase} className="rounded-xl border border-border bg-card p-5">
            <p className="font-medium text-foreground">{TASK_PHASE_LABELS[phase]}</p>
            <div className="mt-3 space-y-1.5">
              {phaseTasks.map((task) => (
                <div key={task.id} className="group flex items-center gap-2.5 rounded-md px-1.5 py-1.5 hover:bg-muted/50">
                  <Checkbox checked={task.status === "done"} onCheckedChange={() => handleToggle(task)} />
                  <span
                    className={cn(
                      "flex-1 text-sm",
                      task.status === "done" ? "text-muted-foreground line-through" : "text-foreground",
                    )}
                  >
                    {task.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    className="text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100"
                    aria-label="Remove task"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {phaseTasks.length === 0 ? (
                <p className="px-1.5 py-1 text-sm text-muted-foreground">No tasks yet.</p>
              ) : null}
            </div>
            <div className="mt-3 flex gap-2">
              <Input
                placeholder="Add a task…"
                value={drafts[phase]}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [phase]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAdd(phase);
                  }
                }}
              />
              <Button type="button" size="sm" variant="outline" onClick={() => handleAdd(phase)}>
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
