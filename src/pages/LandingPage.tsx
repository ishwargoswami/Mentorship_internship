import React from 'react';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { HeroAdvanced } from '../components/ui/hero-advanced';
import { BentoGridAdvancedFeatures } from '../components/ui/bento-grid-advanced';
import { Testimonials } from '../components/ui/testimonials';
import { Pricing } from '../components/ui/pricing';
import { Footer } from '../components/ui/footer';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      <EnhancedNavbar />
      <HeroAdvanced />
      <BentoGridAdvancedFeatures />
      <Testimonials />
      <Pricing />
      <Footer />
    </div>
  );
};