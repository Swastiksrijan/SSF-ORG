import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/Organization")({
  beforeLoad: () => {
    throw redirect({ to: "/About", replace: true });
  },
});
