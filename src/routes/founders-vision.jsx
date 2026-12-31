import { createFileRoute } from "@tanstack/react-router";
import FoundersVisionPage from "../pages/FoundersVisionPage";

export const Route = createFileRoute("/founders-vision")({
  component: FoundersVisionPage,
});
