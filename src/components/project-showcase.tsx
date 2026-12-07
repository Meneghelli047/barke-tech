import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { projects, type ProjectFilter } from '@/content/projects';
import type { Dictionary } from '@/content/dictionaries';

export function ProjectShowcase({ d, filter }: { d: Dictionary; filter: ProjectFilter }) {
  const visible = projects.filter(project => filter === 'all' || filter === project.category);

  return (
    <div className="work-gallery" id="portfolio-gallery">
      {visible.map(project => (
        <article key={project.slug} className="work-tile">
          <a href={project.url} target="_blank" rel="noopener noreferrer"
             aria-label={`${project.name} — ${d.work.visit} (${d.work.external})`}>
            <div className="work-cover">
              <Image src={`/projects/${project.slug}.webp`} width={1120} height={680}
                sizes="(max-width: 720px) 94vw, (min-width: 1440px) 628px, 45vw" alt="" />
            </div>
            <div className="work-caption">
              <div><p>{d.work[project.category]}</p><h3>{project.name}</h3></div>
              <span className="work-open"><span>{d.work.visit}</span><ArrowUpRight size={17} /></span>
            </div>
          </a>
        </article>
      ))}
    </div>
  );
}
