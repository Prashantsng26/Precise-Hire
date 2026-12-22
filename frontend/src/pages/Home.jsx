import React from 'react';
import Hero from '../components/landing/Hero';
import FeatureTabs from '../components/landing/FeatureTabs';
import RankingDemo from '../components/landing/RankingDemo';
import FeatureGrid from '../components/landing/FeatureGrid';
import FAQSection from '../components/landing/FAQSection';
import CtaBand from '../components/landing/CtaBand';
import Footer from '../components/landing/Footer';
import RevealOnScroll from '../components/landing/RevealOnScroll';

const Home = () => {
  return (
    <div className="bg-white min-h-screen text-[#151e2e] font-sans antialiased selection:bg-primary/10 selection:text-primary">
      {/* 1. Hero */}
      <Hero />

      {/* 2. Features with TABS (id="features") */}
      <RevealOnScroll>
        <FeatureTabs />
      </RevealOnScroll>

      {/* 3. "Try the ranking" interactive demo (id="demo") */}
      <RevealOnScroll>
        <RankingDemo />
      </RevealOnScroll>

      {/* 4. "Everything between the spreadsheet and the offer." feature grid */}
      <RevealOnScroll>
        <FeatureGrid />
      </RevealOnScroll>

      {/* 5. FAQ Section (id="faq", shadcn-style accordion) */}
      <RevealOnScroll>
        <FAQSection />
      </RevealOnScroll>

      {/* 6. Closing CTA band */}
      <RevealOnScroll>
        <CtaBand />
      </RevealOnScroll>

      {/* 7. Multi-column Footer */}
      <Footer />
    </div>
  );
};

export default Home;
