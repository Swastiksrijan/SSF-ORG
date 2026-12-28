import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/SocialEnterprises")({
  beforeLoad: () => {
    throw redirect({ to: "/SustainableDevelopment", hash: "livelihood-options" });
  },
});
