"use client";

import { useState, useEffect } from "react";
import CustomCursor from "@/components/CustomCursor";
import ChatWidget from "@/components/ChatWidget";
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

export default function HomePage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch("/api/projects");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setProjects(json.data);
        }
      } catch (err) {
        console.warn("Could not load projects:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  return (
    <main style={{ background: "#0b1120", minHeight: "100vh", color: "#f1f5f9" }}>
      <CustomCursor />
      {/* 1. Sticky Navbar */}
      <Navbar />
      {/* 2. Hero Section */}
      <HeroSection />
      {/* 3. Quick Stats Strip (4 Cards) */}
      <QuickStatsStrip projectsCount={projects.length} />
      {/* 4. About Me Section (#about) */}
      <AboutSection />
      {/* 5. Featured Projects (#projects) */}
      <ProjectsSection projects={projects} loading={loading} />
      {/* 6. Work Experience & Field Deployments (#experience) */}
      <ExperienceSection />
      {/* 7. Multidisciplinary Skills & Mastery (#skills) */}
      <SkillsSection />
      {/* 8. Education Section (#education) */}
      <EducationSection />
      {/* 9. Awards, Certifications & Training Programmes (#awards) */}
      <AwardsAndCertificationsSection />
      {/* 10. Leadership & Society Positions (#leadership) */}
      <LeadershipSection />
      {/* 11. Contact & Social Networks (#contact) */}
      <ContactSection />
      {/* 12. Footer */}
      <Footer />
      <ChatWidget />
    </main>
  );
}
