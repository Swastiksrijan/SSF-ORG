import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/SustainableDevelopment")({
  beforeLoad: () => {
    throw redirect({ to: "/BharatVikasModel", replace: true });
  },
});
