import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/UpcomingProjects")({
  beforeLoad: () => {
    throw redirect({ to: "/BharatVikasModel", replace: true });
  },
});
