import { useEffect } from 'react';
import LandingHeader from '../components/LandingHeader';
import LandingFooter from '../components/LandingFooter';
import {
  FaqSection,
  FeatureSection,
  FinalCallToAction,
  GlossarySection,
  HowItWorksSection,
  LandingHero,
  RoadmapSection,
  ShowcaseSection,
} from '../components/LandingSections';

export default function Landing() {
  useEffect(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyScrollBehavior = () => root.classList.toggle('landing-smooth-scroll', !reduceMotion.matches);
    applyScrollBehavior();
    reduceMotion.addEventListener?.('change', applyScrollBehavior);
    return () => {
      root.classList.remove('landing-smooth-scroll');
      reduceMotion.removeEventListener?.('change', applyScrollBehavior);
    };
  }, []);

  return (
    <div className="min-h-screen scroll-smooth bg-canvas text-ink motion-reduce:scroll-auto">
      <a href="#conteudo-principal" className="sr-only z-[100] rounded-lg bg-surface px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-brand">
        Pular para o conteúdo
      </a>
      <LandingHeader />
      <main id="conteudo-principal" tabIndex="-1" className="outline-none">
        <LandingHero />
        <FeatureSection />
        <HowItWorksSection />
        <ShowcaseSection />
        <GlossarySection />
        <RoadmapSection />
        <FaqSection />
        <FinalCallToAction />
      </main>
      <LandingFooter />
    </div>
  );
}
