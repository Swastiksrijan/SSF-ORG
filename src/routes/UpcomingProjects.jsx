import { createFileRoute, redirect } from "@tanstack/react-router";

// Upcoming projects are part of the Bharat Vikas Model: that page lists what is
// announced but not started. Old links land on it instead of the initiatives list.
export const Route = createFileRoute("/UpcomingProjects")({
  beforeLoad: () => {
    throw redirect({ to: "/BharatVikasModel", replace: true });
  },
});
