import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article/Article";
import { GameEmbed } from "@/components/GameEmbed/GameEmbed";
import { PROJECTS } from "@/constants/projects";
import { ROUTES } from "@/constants/site";
import { getProject, listProjects } from "@/lib/content";

/** Write-ups live in content/projects/<slug>.md. */
interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return listProjects().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: project.title, description: project.dek } : {};
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  return (
    <Article
      title={project.title}
      subtitle={project.subtitle}
      body={project.body}
      background={
        project.cover
          ? { src: project.cover, alt: "", ...PROJECTS.writeUp.cover }
          : PROJECTS.page.background
      }
      active="projects"
      outline={{ label: PROJECTS.writeUp.outlineLabel, minimal: true }}
      back={{ href: ROUTES.projects, label: PROJECTS.writeUp.backToIndex }}
    >
      {project.game && <GameEmbed title={project.title} {...project.game} />}
    </Article>
  );
}
