import { getAllBlogs } from "@/lib/getBlogs";
import { getAllProjects } from "@/lib/getProjects";
import { renderOgCard } from "@/lib/og-image";

export function homeCard() {
  return renderOgCard({ home: true });
}

export function aboutCard() {
  return renderOgCard({
    label: "about",
    title: "nirav maheta",
    note: "fullstack developer",
  });
}

export function blogIndexCard() {
  const posts = getAllBlogs()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  return renderOgCard({
    label: "recent writing",
    items: posts.map((post) => ({
      meta: post.date,
      title: post.title || post.slug,
    })),
  });
}

export function projectIndexCard() {
  const projects = getAllProjects()
    .sort(
      (a, b) =>
        parseInt(String(b.year || "0"), 10) - parseInt(String(a.year || "0"), 10),
    )
    .slice(0, 4);

  return renderOgCard({
    label: "recent work",
    items: projects.map((project) => ({
      meta: typeof project.year === "string" ? project.year : "",
      title: project.title || project.id,
    })),
  });
}

export function stuffCard() {
  return renderOgCard({
    label: "side projects",
    items: [
      { meta: "app", title: "sentio" },
      { meta: "web", title: "viceplay" },
      { meta: "tool", title: "woila" },
      { meta: "theme", title: "one darkppuccin" },
    ],
  });
}

export function blogCard(slug: string) {
  const post = getAllBlogs().find((blog) => blog.slug === slug);
  if (!post) {
    return renderOgCard({ label: "blog", title: "writing" });
  }

  const tags = (post.tags ?? []).filter((tag) => typeof tag === "string").slice(0, 3);
  return renderOgCard({
    label: "writing",
    title: post.title || slug,
    note: tags.join(" · "),
    footer: post.date || "",
  });
}

export function projectCard(id: string) {
  const project = getAllProjects().find((item) => item.id === id);
  if (!project) {
    return renderOgCard({ label: "projects", title: "work" });
  }

  const technologies = Array.isArray(project.technologies)
    ? project.technologies.filter((tech): tech is string => typeof tech === "string").slice(0, 3)
    : [];

  return renderOgCard({
    label: "project",
    title: project.title || id,
    note: technologies.join(" · "),
    footer: project.year || "",
  });
}
