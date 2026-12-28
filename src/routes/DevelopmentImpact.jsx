import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/DevelopmentImpact")({
  beforeLoad: () => {
    throw redirect({ to: "/SustainableDevelopment", hash: "impact-transparency" });
  },
});
