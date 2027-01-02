// src/routes/Blog.jsx
import { createFileRoute } from "@tanstack/react-router";
import Blog from "../pages/Blog";
import BlogShareEnhancer from "../components/BlogShareEnhancer";
import BlogHubHeader from "../components/BlogHubHeader";

function BlogRoutePage() {
  return (
    <BlogShareEnhancer>
      <div className="min-h-screen bg-[#0B1F35] px-4 pt-10 text-white sm:pt-12">
        <BlogHubHeader />
        <Blog />
      </div>
    </BlogShareEnhancer>
  );
}

export const Route = createFileRoute("/Blog")({
  component: BlogRoutePage,
});
