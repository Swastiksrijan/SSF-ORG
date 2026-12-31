import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/SSFNationalAcademy")({
  beforeLoad: () => {
    throw redirect({ to: "/BharatVikasModel", replace: true });
  },
});
