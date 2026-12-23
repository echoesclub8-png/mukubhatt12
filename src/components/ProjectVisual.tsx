import React, { useState } from 'react';
import type { ProjectItem } from '../shared/types';

interface ProjectVisualProps {
  project: ProjectItem;
  aspectClass?: string;
}

export const ProjectVisual: React.FC<ProjectVisualProps> = ({
  project,
  aspectClass = 'aspect-[4/3]',
}) => {
  const [failed, setFailed] = useState(false);

  if (project.imageUrl && !failed) {
    return (
      <div className={`relative w-full overflow-hidden rounded-xl bg-[#141717] ${aspectClass}`}>
        <img
          src={project.imageUrl}
          alt={project.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (project.visualVariant === 'signal') {
    return (
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#101313] border border-white/10 ${aspectClass}`}
      >
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <defs>
            <pattern id="seoGrid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill="url(#seoGrid)" />
          <path
            d="M 48 228 L 112 184 L 176 196 L 244 128 L 308 140 L 356 76"
            fill="none"
            stroke="#B8F52A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="112" cy="184" r="4" fill="#FFFFFF" />
          <circle cx="244" cy="128" r="4" fill="#FFFFFF" />
          <circle cx="356" cy="76" r="5" fill="#B8F52A" />
          <line x1="48" y1="240" x2="356" y2="240" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          <rect x="48" y="42" width="84" height="8" rx="4" fill="rgba(255,255,255,0.22)" />
          <rect x="48" y="58" width="136" height="5" rx="2.5" fill="rgba(255,255,255,0.12)" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#111414] border border-white/10 ${aspectClass}`}
    >
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <rect width="400" height="300" fill="#111414" />
        <rect x="34" y="34" width="332" height="232" rx="10" fill="#171B1B" stroke="rgba(255,255,255,0.1)" />
        <rect x="54" y="56" width="82" height="188" rx="6" fill="#0E1111" stroke="rgba(255,255,255,0.06)" />
        <rect x="68" y="76" width="46" height="6" rx="3" fill="#B8F52A" />
        <rect x="68" y="96" width="54" height="5" rx="2.5" fill="rgba(255,255,255,0.18)" />
        <rect x="68" y="114" width="48" height="5" rx="2.5" fill="rgba(255,255,255,0.12)" />
        <rect x="68" y="132" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.12)" />
        <rect x="154" y="56" width="192" height="78" rx="6" fill="#0E1111" stroke="rgba(255,255,255,0.06)" />
        <rect x="172" y="76" width="74" height="8" rx="4" fill="rgba(255,255,255,0.28)" />
        <rect x="172" y="96" width="152" height="8" rx="4" fill="rgba(255,255,255,0.08)" />
        <rect x="172" y="96" width="104" height="8" rx="4" fill="#B8F52A" />
        <rect x="154" y="148" width="90" height="96" rx="6" fill="#0E1111" stroke="rgba(255,255,255,0.06)" />
        <rect x="256" y="148" width="90" height="96" rx="6" fill="#0E1111" stroke="rgba(255,255,255,0.06)" />
      </svg>
    </div>
  );
};
