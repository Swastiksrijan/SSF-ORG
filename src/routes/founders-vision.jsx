import { createFileRoute } from "@tanstack/react-router";
import { VisionPage } from "./Vision";

export const Route = createFileRoute("/founders-vision")({
  component: VisionPage,
});
