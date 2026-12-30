import { createFileRoute, redirect } from "@tanstack/react-router";

// One refund policy lives on the site. This older URL forwards to it.
export const Route = createFileRoute("/RefundPolicy")({
  beforeLoad: () => {
    throw redirect({ to: "/DonationRefundPolicy", replace: true });
  },
});
