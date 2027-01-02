import { createFileRoute, redirect } from "@tanstack/react-router";

// The per-topic Blog hubs were retired with the category grid: old links and
// shared cards land on the one Blog page instead of a page that no longer has
// anything topic-specific on it.
export const Route = createFileRoute("/Blog/$topic")({
  beforeLoad: () => {
    throw redirect({ to: "/Blog", replace: true });
  },
});
