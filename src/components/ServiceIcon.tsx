import {
  Code2,
  Layers,
  Palette,
  Rocket,
  Search,
  Share2,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import React from 'react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Code2,
  TrendingUp,
  Search,
  Share2,
  Target,
  Layers,
  Palette,
  Rocket,
  ShieldCheck,
};

export const ServiceIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon className={className} strokeWidth={1.75} />;
};
