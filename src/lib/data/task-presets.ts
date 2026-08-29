import type { TaskPhase } from "@/types/database";

export interface TaskPreset {
  title: string;
  phase: TaskPhase;
}

/** Starter checklist offered on a business's first visit to the Launch Plan module (spec §28). */
export const STARTER_TASKS: TaskPreset[] = [
  { title: "Validate the customer problem", phase: "pre_launch" },
  { title: "Interview 10 potential customers", phase: "pre_launch" },
  { title: "Finalize your offer", phase: "pre_launch" },
  { title: "Validate your pricing", phase: "pre_launch" },
  { title: "Build a minimum viable product", phase: "pre_launch" },
  { title: "Source suppliers", phase: "pre_launch" },
  { title: "Create your brand identity", phase: "pre_launch" },
  { title: "Build your website", phase: "pre_launch" },
  { title: "Set up payments", phase: "pre_launch" },
  { title: "Prepare marketing assets", phase: "pre_launch" },
  { title: "Launch your website", phase: "launch" },
  { title: "Launch your social accounts", phase: "launch" },
  { title: "Start your acquisition campaign", phase: "launch" },
  { title: "Collect first customer feedback", phase: "launch" },
  { title: "Measure conversion", phase: "launch" },
  { title: "Review your financial assumptions", phase: "launch" },
  { title: "Review your first 30 orders", phase: "post_launch" },
  { title: "Review your customer acquisition cost", phase: "post_launch" },
  { title: "Review your margin", phase: "post_launch" },
  { title: "Review retention", phase: "post_launch" },
  { title: "Adjust your offer based on what you've learned", phase: "post_launch" },
];

export const TASK_PHASE_LABELS: Record<TaskPhase, string> = {
  pre_launch: "Pre-Launch",
  launch: "Launch",
  post_launch: "Post-Launch",
};

export const TASK_PHASE_ORDER: TaskPhase[] = ["pre_launch", "launch", "post_launch"];
