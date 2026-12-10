import { useEffect } from 'react';
import Faq from '../components/Faq';
import FinalCta from '../components/FinalCta';
import Features from '../components/Features';
import Glossary from '../components/Glossary';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import LandingFooter from '../components/LandingFooter';
import LandingHeader from '../components/LandingHeader';
import Roadmap from '../components/Roadmap';
import Showcases from '../components/Showcases';

export default function Landing() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'InvestTrack: controle de ações e FIIs em um só lugar';

    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyScrollBehavior = () => root.classList.toggle('landing-smooth-scroll', !reduceMotion.matches);
    applyScrollBehavior();
    reduceMotion.addEventListener?.('change', applyScrollBehavior);

    return () => {
      document.title = previousTitle;
      root.classList.remove('landing-smooth-scroll');
      reduceMotion.removeEventListener?.('change', applyScrollBehavior);
    };
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:shadow-lg">
        Pular para o conteúdo
      </a>
      <LandingHeader />
      <main id="conteudo" tabIndex="-1" className="outline-none">
        <Hero />
        <Features />
        <HowItWorks />
        <Showcases />
        <Glossary />
        <Roadmap />
        <Faq />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
