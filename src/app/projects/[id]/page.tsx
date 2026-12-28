import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/infrastructure/projects";
import { Nav } from "@/presentation/nav";
import { PageTransition } from "@/presentation/page-transition";
import { ProjectDetails } from "@/presentation/project-details";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = projects.find((item) => item.id === id);
  if (!project) return {};
  const title = `${project.title}, проект Нурэла Мамытова`;
  const description = project.summary;
  return { title, description, alternates: { canonical: `/projects/${id}` }, openGraph: { title, description, images: [{ url: `/projects/share/${id}.jpg`, width: 1200, height: 630 }] } };
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const index = projects.findIndex((item) => item.id === id);
  if (index < 0) notFound();
  return (
    <>
      <Nav />
      <PageTransition key={id}>
        <ProjectDetails project={projects[index]} next={projects[(index + 1) % projects.length]} />
      </PageTransition>
    </>
  );
}
