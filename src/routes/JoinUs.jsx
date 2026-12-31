import { createFileRoute, redirect } from "@tanstack/react-router";

// Every stream has one home: /GetInvolved. The old all-forms page duplicated it.
export const Route = createFileRoute("/JoinUs")({
  beforeLoad: () => {
    throw redirect({ to: "/GetInvolved", replace: true });
  },
});
