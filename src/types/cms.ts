export type ProjectCategory =
  | "IoT & Embedded"
  | "PCB & Hardware"
  | "Robotics & 3D"
  | "Software & AI";

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  "IoT & Embedded",
  "PCB & Hardware",
  "Robotics & 3D",
  "Software & AI",
] as const;

export type ProjectStatus = "Completed" | "Ongoing" | "Idea";

export const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "Completed",
  "Ongoing",
  "Idea",
] as const;

export interface ProjectLinks {
  github: string;
  liveDemo: string;
  video: string;
}

export interface ProjectItem {
  _id: string;
  title: string;
  category: ProjectCategory | string;
  status: ProjectStatus;
  thumbnail: string;
  gallery: string[];
  images: string[];
  shortDescription: string;
  fullDescription: string;
  problem: string;
  solution: string;
  result: string;
  techStack: string[];
  role: string;
  date: string;
  isFeatured: boolean;
  links: ProjectLinks;
  githubUrl: string;
  liveDemoUrl: string;
  videoUrl: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ExperienceType = "Experience" | "Field Deployment";

export interface FieldDeploymentItem {
  id?: string;
  title: string;
  location: string;
  period: string;
  description: string;
  techStack: string[];
  images: string[];
}

export interface ExperienceItem {
  _id: string;
  type: ExperienceType;
  title: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
  techStack: string[];
  images: string[];
  fieldDeployments?: FieldDeploymentItem[];
  order: number;
}

export interface SkillCategoryItem {
  _id: string;
  title: string;
  subtitle: string;
  accentColor: string;
  icon: string;
  skills: string[];
  order: number;
}

export interface EducationItem {
  _id: string;
  degree: string;
  institution: string;
  location: string;
  status: string;
  researchFocus: string;
  coursework: string[];
  order: number;
}

export interface AwardItem {
  _id: string;
  title: string;
  rank: string;
  event: string;
  organization: string;
  year: string;
  description: string;
  image: string;
  certificateImage?: string;
  order: number;
}

export interface CertificationItem {
  _id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl: string;
  image: string;
  order: number;
}

export interface LeadershipItem {
  _id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
  order: number;
}

export interface StatCardOverride {
  id: string;
  value: string;
  label: string;
  subtext: string;
  icon: string;
  dynamicSource?: "projects" | "skillCategories" | "awards" | "none";
}

export interface SocialLinkItem {
  id: string;
  platform:
    | "linkedin"
    | "github"
    | "whatsapp"
    | "facebook"
    | "instagram"
    | "tiktok"
    | "youtube"
    | "website";
  name: string;
  handle: string;
  action: string;
  url: string;
  color: string;
  order: number;
}

export interface SiteSettingsItem {
  _id?: string;
  key: string;
  brandLogo: string;
  fullName: string;
  statusBadge: string;
  heroIntro: string;
  heroBadge: string;
  typingRoles: string[];
  aboutText: string;
  aboutChips: string[];
  cvUrl: string;
  statsCards: StatCardOverride[];
  emails: {
    primary: string;
    secondary: string;
  };
  socialLinks: SocialLinkItem[];
}

export interface PortfolioData {
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  skillCategories: SkillCategoryItem[];
  education: EducationItem[];
  awards: AwardItem[];
  certifications: CertificationItem[];
  leadership: LeadershipItem[];
  siteSettings: SiteSettingsItem;
  isSeeded: boolean;
}
