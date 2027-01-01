import { createFileRoute } from "@tanstack/react-router";
import OrganisationProfilePage from "../pages/OrganisationProfilePage";

export const Route = createFileRoute("/organisation-profile")({
  component: OrganisationProfilePage,
});
