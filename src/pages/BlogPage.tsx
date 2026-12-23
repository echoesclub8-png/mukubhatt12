import { ArrowLeft, ArrowRight } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { ScrollReveal } from '../components/MotionPrimitives';
import { Link } from '../lib/router';
import { useSeo } from '../lib/seo';
import type { BlogPost } from '../shared/types';

const TOPICS = [
  'All',
  'SEO Strategies',
  'Digital Marketing',
  'Web Development',
  'Technology Trends',
  'Business Growth',
] as const;

export const BlogPage: React.FC<{ posts: BlogPost[]; slug?: string }> = ({ posts, slug }) => {
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>('All');
  const activePost = slug ? posts.find((p) => p.slug === slug) : undefined;

  useSeo({
    title: activePost ? activePost.title : 'Blog & Insights',
    description: activePost
      ? activePost.excerpt
      : 'Read YouthVerse perspectives on SEO strategies, digital marketing, web development, technology trends, and business growth.',
    path: slug ? `/blog/${slug}` : '/blog',
  });

  const filtered = useMemo(
    () => (topic === 'All' ? posts : posts.filter((p) => p.topic === topic)),
    [posts, topic],
  );

  if (slug) {
    if (!activePost) {
      return (
        <div className="mx-auto max-w-[900px] px-5 py-24 text-center">
          <h1 className="text-[32px] font-bold text-[#111111]">Article not found</h1>
          <Link to="/blog" className="mt-5 inline-flex items-center rounded-xl bg-[#080A0A] px-5 py-2.5 text-[13px] font-semibold text-[#B8F52A]">
            Back to Blog
          </Link>
        </div>
      );
    }

    return (
      <article className="bg-[#F5F5F3]">
        <div className="mx-auto max-w-[780px] px-5 py-14 sm:px-8 lg:py-20">
          <Link to="/blog" className="inline-flex items-center gap-2 text-[13px] font-medium text-[#777777] hover:text-[#111111]">
            <ArrowLeft className="h-4 w-4" />
            All Articles
          </Link>
          <div className="mt-7 text-[13px] text-[#777777]">
            {activePost.topic} · {activePost.readTime} · <span className="tabular-nums">{activePost.publishedAt}</span>
          </div>
          <h1 className="mt-3 text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.1] text-[#111111]">
            {activePost.title}
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#555555]">{activePost.excerpt}</p>
          <div className="mt-4 text-[13px] font-medium text-[#111111]">By {activePost.author}</div>

          {activePost.imageUrl && (
            <div className="mt-9 overflow-hidden rounded-2xl bg-[#111111]">
              <img
                src={activePost.imageUrl}
                alt={activePost.title}
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          )}

          <div className="mt-10 space-y-5 text-[16px] leading-[1.75] text-[#2A2A2A]">
            {activePost.content.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="bg-[#F5F5F3]">
      <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
        <p className="text-[13px] font-medium text-[#777777]">Blog & Insights</p>
        <h1 className="mt-3 max-w-3xl text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.08] text-[#111111]">
          Editorial notes on modern engineering & growth.
        </h1>

        <div className="mt-8 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              className={`min-h-[40px] rounded-xl px-4 text-[13px] font-medium transition-colors ${
                topic === t ? 'bg-[#080A0A] text-[#B8F52A]' : 'border border-[#E7E7E4] bg-white text-[#444444] hover:text-[#111111]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div key={topic} className="yv-panel-swap mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post, idx) => (
            <ScrollReveal key={post.id} delay={idx * 60}>
              <Link
                to={`/blog/${post.slug}`}
                className="yv-card-lift group flex h-full flex-col justify-between rounded-2xl border border-[#E7E7E4] bg-white p-7 hover:border-[#111111]"
              >
                <div>
                  <div className="text-[12px] text-[#777777]">
                    {post.topic} · {post.readTime}
                  </div>
                  <h2 className="mt-3 text-[20px] font-bold leading-snug text-[#111111] group-hover:underline">
                    {post.title}
                  </h2>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#666666]">{post.excerpt}</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[#E7E7E4] pt-4 text-[12px] text-[#777777]">
                  <span className="tabular-nums">{post.publishedAt}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#111111]">
                    Read <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
};
