import React, { useEffect } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { BrandStatement } from '../components/home/BrandStatement';
import { CollectionsGrid } from '../components/home/CollectionsGrid';
import { SignatureCollection } from '../components/home/SignatureCollection';
import { CraftsmanshipSection } from '../components/home/CraftsmanshipSection';
import { FeaturedProducts } from '../components/home/FeaturedProducts';
import { WhyChooseAurum } from '../components/home/WhyChooseAurum';
import { AppointmentSection } from '../components/home/AppointmentSection';
import { RingSizeGuide } from '../components/home/RingSizeGuide';
import { GoldRateTicker } from '../components/home/GoldRateTicker';
import { InstagramGallery } from '../components/home/InstagramGallery';
import { Newsletter } from '../components/home/Newsletter';
import { initScrollAnimations } from '../utils/gsapAnimations';

export const Home = () => {
  useEffect(() => {
    // Wait a brief moment for DOM to load fully to initialize scroll triggers
    const timeout = setTimeout(() => {
      initScrollAnimations();
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="page-enter">
      <HeroSection />
      <GoldRateTicker />
      <BrandStatement />
      <CollectionsGrid />
      <SignatureCollection />
      <CraftsmanshipSection />
      <FeaturedProducts />
      <WhyChooseAurum />
      <AppointmentSection />
      <RingSizeGuide />
      <InstagramGallery />
      <Newsletter />
    </div>
  );
};
