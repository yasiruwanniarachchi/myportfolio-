import {
  getPortfolioData,
  getPublicSeasonalAndAnalyticsConfig,
} from "@/lib/portfolioServer";
import CustomCursor from "@/components/CustomCursor";
import ChatWidget from "@/components/ChatWidget";
import SeasonalOverlay from "@/components/portfolio/SeasonalOverlay";
import AnalyticsTracker from "@/components/portfolio/AnalyticsTracker";
import {
  Navbar,
  HeroSection,
  QuickStatsStrip,
  AboutSection,
} from "@/components/portfolio/NavbarAndHero";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import {
  ExperienceSection,
  SkillsSection,
  EducationSection,
  AwardsAndCertificationsSection,
  LeadershipSection,
} from "@/components/portfolio/EngineeringSections";
import {
  ContactSection,
  Footer,
} from "@/components/portfolio/ContactAndFooter";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [data, { activeSeasonal, analyticsConfig }] = await Promise.all([
    getPortfolioData(),
    getPublicSeasonalAndAnalyticsConfig(),
  ]);

  const whatsappLink =
    data.siteSettings.socialLinks?.find((s) => s.platform === "whatsapp")?.url ||
    "https://wa.me/94770181369";

  return (
    <main style={{ background: "#0b1120", minHeight: "100vh", color: "#f1f5f9" }}>
      <CustomCursor />
      <SeasonalOverlay initialData={activeSeasonal} />
      <AnalyticsTracker
        trackingEnabled={analyticsConfig.trackingEnabled}
        gaMeasurementId={analyticsConfig.gaMeasurementId}
        clarityProjectId={analyticsConfig.clarityProjectId}
      />
      {/* 1. Sticky Navbar */}
      <Navbar settings={data.siteSettings} />
      {/* 2. Hero Section */}
      <HeroSection settings={data.siteSettings} />
      {/* 3. Quick Stats Strip (4 Cards) */}
      <QuickStatsStrip
        settings={data.siteSettings}
        projectsCount={data.projects.length}
        skillCategoriesCount={data.skillCategories.length}
        awardsCount={data.awards.length}
      />
      {/* 4. About Me Section (#about) */}
      <AboutSection settings={data.siteSettings} />
      {/* 5. Featured Projects (#projects) */}
      <ProjectsSection projects={data.projects} loading={false} />
      {/* 6. Work Experience & Field Deployments (#experience) */}
      <ExperienceSection experiences={data.experiences} />
      {/* 7. Multidisciplinary Skills & Mastery (#skills) */}
      <SkillsSection skillCategories={data.skillCategories} />
      {/* 8. Education Section (#education) */}
      <EducationSection education={data.education} />
      {/* 9. Awards, Certifications & Training Programmes (#awards) */}
      <AwardsAndCertificationsSection
        awards={data.awards}
        certifications={data.certifications}
      />
      {/* 10. Leadership & Society Positions (#leadership) */}
      <LeadershipSection leadership={data.leadership} />
      {/* 11. Contact & Social Networks (#contact) */}
      <ContactSection settings={data.siteSettings} />
      {/* 12. Footer */}
      <Footer settings={data.siteSettings} />
      <ChatWidget
        primaryEmail={data.siteSettings.emails?.primary}
        whatsappUrl={whatsappLink}
      />
    </main>
  );
}
