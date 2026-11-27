import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { Features } from "@/components/features";
import { Audience } from "@/components/audience";
import { HowItWorks } from "@/components/how-it-works";
import { Cta } from "@/components/cta";
import { SiteFooter } from "@/components/site-footer";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Features />
        <Audience />
        <HowItWorks />
        <Cta />
      </main>
      <SiteFooter />
    </>
  );
}
