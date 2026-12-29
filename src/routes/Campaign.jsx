import { createFileRoute } from "@tanstack/react-router";
import CampaignPage from "../pages/CampaignPage";

export const Route = createFileRoute("/Campaign")({
  component: CampaignPage,
});
