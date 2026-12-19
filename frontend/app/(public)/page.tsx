import { Suspense } from "react";
import HeroSection from "@/components/home/HeroSection";
import StatsSection from "@/components/home/StatsSection";
import AboutPreview from "@/components/home/AboutPreview";
import TopProducts from "@/components/home/TopProducts";
import IndustriesSection from "@/components/home/IndustriesSection";
import CustomersSection from "@/components/home/CustomersSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <AboutPreview />
      <Suspense fallback={<div className="h-96 bg-white" />}>
        <TopProducts />
      </Suspense>
      <IndustriesSection />
      <CustomersSection />
    </>
  );
}
