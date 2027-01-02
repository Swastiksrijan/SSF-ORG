import { createFileRoute } from "@tanstack/react-router";
import UpcomingProjectsPage from "../pages/UpcomingProjectsPage";

export const Route = createFileRoute("/UpcomingProjects")({
  component: UpcomingProjectsRoute,
});

function UpcomingProjectsRoute() {
  return <UpcomingProjectsPage />;
}
