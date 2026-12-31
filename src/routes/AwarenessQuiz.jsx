import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/AwarenessQuiz")({
  beforeLoad: () => {
    throw redirect({ to: "/OurInitiatives", replace: true });
  },
});
