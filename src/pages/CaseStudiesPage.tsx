import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { ProjectVisual } from '../components/ProjectVisual';
import { Link } from '../lib/router';
import { useSeo } from '../lib/seo';
import type { ProjectCategory, ProjectItem } from '../shared/types';

const FILTERS: Array<'All Work' | ProjectCategory> = [
  'All Work',
  'Web Development',
  'UI/UX Design',
  'Digital Marketing',
  'SEO',
  'Branding',
];

export const CaseStudiesPage: React.FC<{
  projects: ProjectItem[];
  slug?: string;
  mode?: 'portfolio' | 'case-studies';
  onOpenQuote: (service?: string) => void;
}> = ({ projects, slug, mode = 'case-studies', onOpenQuote }) => {
  const [filter, setFilter] = useState<'All Work' | ProjectCategory>('All Work');

  const activeProject = slug ? projects.find((p) => p.slug === slug) : undefined;
  const filtered = useMemo(
    () => (filter === 'All Work' ? projects : projects.filter((p) => p.category === filter)),
    [projects, filter],
  );

  useSeo({
    title: activeProject
      ? activeProject.title
      : mode === 'portfolio'
        ? 'Portfolio'
        : 'Case Studies',
    description: activeProject
      ? activeProject.summary
      : 'Browse YouthVerse studio blueprints and published digital projects across web development, SEO, UI/UX design, digital marketing, and branding.',
    path: slug ? `/case-studies/${slug}` : mode === 'portfolio' ? '/portfolio' : '/case-studies',
  });

  if (slug) {
    if (!activeProject) {
      return (
        <div className="mx-auto max-w-[900px] px-5 py-24 text-center">
          <h1 className="text-[32px] font-bold text-[#111111]">Case study not found</h1>
          <Link to="/case-studies" className="mt-5 inline-flex items-center rounded-xl bg-[#080A0A] px-5 py-2.5 text-[13px] font-semibold text-[#B8F52A]">
            Back to Case Studies
          </Link>
        </div>
      );
    }

    return (
      <div className="bg-[#080A0A] text-white">
        <section className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 lg:py-20">
          <Link to="/case-studies" className="inline-flex items-center gap-2 text-[13px] font-medium text-[#A3A3A0] hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            All Case Studies
          </Link>

          <div className="mt-8">
            <div className="text-[13px] text-[#B8F52A]">
              {activeProject.category} · {activeProject.year}
              {activeProject.isBlueprint ? ' · Studio Blueprint' : ''}
            </div>
            <h1 className="mt-3 max-w-3xl text-[clamp(2.1rem,4vw,3.3rem)] font-bold leading-[1.08] text-white">
              {activeProject.title}
            </h1>
            <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-[#B5B5B0]">{activeProject.summary}</p>
          </div>

          <div className="mt-10 max-w-4xl">
            <ProjectVisual project={activeProject} aspectClass="aspect-[16/9]" />
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#101313] p-7">
              <h2 className="text-[19px] font-bold text-white">Challenge</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#B5B5B0]">
                {activeProject.challenge || 'Defined during discovery to clarify user and conversion needs.'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#101313] p-7">
              <h2 className="text-[19px] font-bold text-white">Approach</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#B5B5B0]">
                {activeProject.approach || 'Executed through YouthVerse’s Discover-to-Grow workflow.'}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-2xl border border-white/10 bg-[#101313] p-7">
              <h2 className="text-[19px] font-bold text-white">Deliverables</h2>
              <ul className="mt-4 space-y-2.5 text-[14px] text-[#D8D8D4]">
                {activeProject.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B8F52A]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#101313] p-7">
              <h2 className="text-[19px] font-bold text-white">Disciplines & Stack</h2>
              <div className="mt-4 flex flex-wrap gap-2 text-[13px] text-[#C8C8C4]">
                {activeProject.techStack.map((tech, i) => (
                  <span key={tech}>
                    {tech}
                    {i < activeProject.techStack.length - 1 && <span className="ml-2 text-white/30">·</span>}
                  </span>
                ))}
              </div>
              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#B8F52A] hover:underline"
                >
                  Visit live URL <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => onOpenQuote(activeProject.category)}
                className="yv-btn-sheen mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8F52A] px-5 py-3 text-[13px] font-semibold text-[#111111] hover:bg-[#8FCB18]"
              >
                Discuss a Similar Build
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-[#080A0A] text-white">
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
        <p className="text-[13px] font-medium text-[#B8F52A]">
          {mode === 'portfolio' ? 'Portfolio' : 'Case Studies'}
        </p>
        <h1 className="mt-3 max-w-3xl text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.08] text-white">
          {mode === 'portfolio'
            ? 'Visual systems & engineering architectures.'
            : 'Real-world digital solutions & studio blueprints.'}
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] text-[#A3A3A0]">
          Entries marked Studio Blueprint represent YouthVerse reference architectures. Client case studies published by our admin appear alongside them with verified details.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`min-h-[40px] rounded-xl px-4 text-[13px] font-medium transition-colors ${
                filter === cat ? 'bg-[#B8F52A] text-[#111111] font-semibold' : 'bg-white/8 text-[#C8C8C4] hover:bg-white/15'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div key={filter} className="yv-panel-swap mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, idx) => (
            <ScrollReveal key={project.id} delay={idx * 65}>
              <Link
                to={`/case-studies/${project.slug}`}
                className="yv-card-lift-dark group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#101313] p-5 hover:border-[#B8F52A]/60"
              >
                <div>
                  <ProjectVisual project={project} />
                  <div className="mt-5 text-[12px] text-[#A3A3A0]">
                    {project.category} · {project.year}
                    {project.isBlueprint && <span className="text-[#B8F52A]"> · Studio Blueprint</span>}
                  </div>
                  <h2 className="mt-2 text-[20px] font-bold text-white">{project.title}</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#A3A3A0]">{project.summary}</p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 border-t border-white/10 pt-4 text-[13px] font-semibold text-white group-hover:text-[#B8F52A]">
                  View Case Study <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
};
