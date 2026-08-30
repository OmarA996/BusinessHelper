import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { CreateBusinessForm } from "@/components/builder/create-business-form";

export const metadata: Metadata = { title: "Start a new business" };

export default function NewBusinessPage() {
  return (
    <Container className="max-w-xl py-16">
      <h1 className="font-heading text-2xl font-semibold text-foreground">
        Tell us about your idea
      </h1>
      <p className="mt-2 text-muted-foreground">
        A few quick questions to set up your workspace — you can change any of this later.
      </p>
      <div className="mt-8">
        <CreateBusinessForm />
      </div>
    </Container>
  );
}
