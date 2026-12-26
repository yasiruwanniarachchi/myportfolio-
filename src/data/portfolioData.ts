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

export interface ProjectRecord {
  _id: string;
  title: string;
  category: ProjectCategory | string;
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
  githubUrl: string;
  liveDemoUrl: string;
  videoUrl: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  organization: string;
  location: string;
  period: string;
  type: "Internship" | "Field Automation";
  highlights: string[];
  tags: string[];
}

export interface EducationData {
  degree: string;
  institution: string;
  expectedGraduation: string;
  researchFocus: string;
  coursework: string[];
}

export interface AwardItem {
  id: string;
  rank: string;
  title: string;
  event: string;
  year?: string;
  badgeColor: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: string;
  credentialUrl?: string;
  status?: "Completed" | "In Progress";
}

export interface LeadershipItem {
  id: string;
  role: string;
  organization: string;
  summary: string;
  icon: string;
  accent: string;
}

export interface SocialNetworkItem {
  id: "linkedin" | "github" | "whatsapp" | "facebook" | "instagram" | "tiktok";
  name: string;
  handle: string;
  action: string;
  url: string;
  color: string;
  bg: string;
  border: string;
}

export interface SkillDomainItem {
  category: string;
  icon: string;
  color: string;
  glow: string;
  border: string;
  summary: string;
  skills: string[];
}

// ─── Profile & Hero Configuration ────────────────────────────────────────────

export const PROFILE_DATA = {
  brandLogo: "<YASHUU />",
  fullName: "Yasiru Wanniarachchi",
  statusBadge: "AVAILABLE FOR EMBEDDED, IOT & SOFTWARE ROLES",
  cvPath: "/Yasiru_Wanniarachchi_CV.pdf",
  cvDownloadName: "Yasiru_Wanniarachchi_CV.pdf",
  typingRoles: [
    "Embedded Systems Engineer",
    "IoT & Hardware Engineer",
    "PCB & 3D Designer",
    "Full-Stack Developer",
  ],
  heroIntro:
    "Physics & Electronics undergraduate engineering complete systems from custom Altium PCBs and SolidWorks enclosures to ESP32/FreeRTOS firmware, field-deployed IoT, and full-stack cloud platforms.",
  heroBadge: "1st Runner-Up · Robotics",
  aboutCopy:
    "I am a Physics and Electronics undergraduate at the University of Kelaniya specializing in end-to-end Embedded Systems, IoT, and Full-Stack Software Engineering. From designing custom schematics and PCBs in Altium Designer and 3D enclosures in SolidWorks to developing ESP32/FreeRTOS firmware, scalable databases, and cloud-connected web and mobile applications, I engineer complete systems from hardware to cloud. My practical work includes field-deployed industrial IoT water monitoring (Bibila & Sewanagala), an automated gate system at Lakdanavi, a multi-room interactive escape-room automation setup in Nugegoda, and multi-award-winning robotics builds. I thrive on solving real-world engineering challenges by combining reliable hardware, clean software architecture, and industrial automation.",
  aboutChips: [
    { label: "Based in Sri Lanka", icon: "📍" },
    { label: "Graduating June 2027", icon: "🎓" },
    { label: "Open to Engineering Roles", icon: "⚡" },
  ],
};

// ─── Work Experience & Field Deployments ─────────────────────────────────────

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    id: "codeview-intern",
    title: "Industrial Intern (Hardware & IoT)",
    organization: "CodeView (Pvt) Ltd",
    location: "Embilipitiya",
    period: "Feb 2026 – Mar 2026",
    type: "Internship",
    highlights: [
      "Developed an IoT-based water level monitoring system, a dual-LED PC817 optocoupler power availability checking module, and a React Native mobile application.",
      "Conducted on-site excavation, hardware installation, and maintenance fieldwork at Badulugammana Water Supply Scheme (Bibila) and Mahagama Jeewana Community-Based Water Supply Scheme (Sewanagala).",
    ],
    tags: [
      "ESP32 / IoT Telemetry",
      "PC817 Optocoupler",
      "React Native",
      "Field Deployment",
      "Industrial Water Supply",
    ],
  },
  {
    id: "freelance-automation",
    title: "Freelance & Field Automation Projects",
    organization: "Independent Engineering Deployments",
    location: "Lakdanavi & Nugegoda, Sri Lanka",
    period: "Ongoing",
    type: "Field Automation",
    highlights: [
      "Automated Gate Control System — Lakdanavi: Designed and commissioned reliable automated gate control hardware and switching logic for site operations.",
      "Multi-Room Interactive Escape Room Automation — Nugegoda: Engineered a 3-room horror/detective game logic system integrating clue-triggered sensors, relay control, and automated electromagnetic locks.",
    ],
    tags: [
      "Embedded Control",
      "Sensor Arrays",
      "Electromagnetic Locks",
      "Relay Logic",
      "On-Site Commissioning",
    ],
  },
];

// ─── Multidisciplinary Skills (6 Core Domains) ───────────────────────────────

export const SKILL_DOMAINS: SkillDomainItem[] = [
  {
    category: "Electronics & IoT",
    icon: "⚡",
    color: "#3b82f6",
    glow: "rgba(59, 130, 246, 0.15)",
    border: "rgba(59, 130, 246, 0.35)",
    summary:
      "Microcontroller architectures, sensor telemetry nodes, real-time wireless protocols, and embedded firmware.",
    skills: [
      "ESP32 & ESP8266",
      "STM32 ARM Cortex",
      "FreeRTOS & Embedded C/C++",
      "MQTT & HTTP Telemetry",
      "I2C, SPI & UART Protocols",
      "LoRa, BLE & WiFi",
      "Sensor Arrays & Actuators",
      "OTA Firmware Updates",
    ],
  },
  {
    category: "PCB Design & Fabrication",
    icon: "🖲️",
    color: "#10b981",
    glow: "rgba(16, 185, 129, 0.15)",
    border: "rgba(16, 185, 129, 0.35)",
    summary:
      "Production-ready schematic capture, high-speed multi-layer PCB routing, impedance matching, and DFM rules.",
    skills: [
      "Altium Designer",
      "4-Layer & Multi-layer Layout",
      "Impedance & Differential Pairs",
      "Power Management & Regulators",
      "SMD Assembly & Soldering",
      "RF Antenna & Noise Suppression",
      "BOM & Component Sourcing",
      "Gerber & DFM Verification",
    ],
  },
  {
    category: "3D Design & Prototyping",
    icon: "📐",
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.15)",
    border: "rgba(245, 158, 11, 0.35)",
    summary:
      "Parametric mechanical CAD modeling, precision custom electronics enclosures, and rapid additive manufacturing.",
    skills: [
      "SolidWorks",
      "Blender",
      "Parametric Enclosure Design",
      "Rapid 3D Prototyping (FDM / SLA)",
      "Snap-fit & Threaded Inserts",
      "Thermal Dissipation Layout",
      "CNC Machining Tolerance",
      "Exploded Render Assemblies",
    ],
  },
  {
    category: "Software & Cloud Systems",
    icon: "💻",
    color: "#6366f1",
    glow: "rgba(99, 102, 241, 0.15)",
    border: "rgba(99, 102, 241, 0.35)",
    summary:
      "Full-stack web and mobile applications, scalable IoT event streaming backends, REST APIs, and database engineering.",
    skills: [
      "Next.js & React",
      "React Native",
      "Node.js & Express",
      "Python Scripting",
      "Tailwind CSS & Modern UI",
      "MongoDB & Mongoose",
      "RESTful APIs & WebSockets",
      "Git & Linux Edge Systems",
    ],
  },
  {
    category: "Cybersecurity & Networks",
    icon: "🛡️",
    color: "#ef4444",
    glow: "rgba(239, 68, 68, 0.15)",
    border: "rgba(239, 68, 68, 0.35)",
    summary:
      "Embedded network packet sniffing, encrypted communication tunnels, hardware security, and defensive hardening.",
    skills: [
      "Hardware Packet Sniffing",
      "TLS/SSL & Encrypted Tunnels",
      "IoT Security & Hardening",
      "Wireshark & Protocol Analysis",
      "Firewalls & Access Control",
      "Secure Boot & Crypto Basics",
    ],
  },
  {
    category: "Audio & Creative Design",
    icon: "🎨",
    color: "#ec4899",
    glow: "rgba(236, 72, 153, 0.15)",
    border: "rgba(236, 72, 153, 0.35)",
    summary:
      "Low-noise analog audio circuitry, DSP filtering, digital visual graphics, UI wireframing, and video production.",
    skills: [
      "DSP Audio & DAC Filters",
      "Low-Noise Audio Preamps",
      "Figma UI/UX Design",
      "Adobe Photoshop & Illustrator",
      "Premiere Pro Video Editing",
      "3D Product Renderings",
    ],
  },
];

// ─── Education ───────────────────────────────────────────────────────────────

export const EDUCATION_DATA: EducationData = {
  degree: "BSc (Honours) in Physics and Electronics",
  institution: "University of Kelaniya, Sri Lanka",
  expectedGraduation: "Expected Graduation: June 2027",
  researchFocus:
    "System Lead for IoT-based Biogas Unit Data Logging & Telemetry System (ELEC 33542); Industrial Placement (PRPL 31992).",
  coursework: [
    "Digital & Analog Electronics",
    "Special Topics in Electronics (PLC)",
    "Computer Architecture",
    "Electromagnetism",
    "Event-Driven Programming",
    "Web Development",
    "Quality Assurance (QA)",
    "Human-Computer Interaction",
  ],
};

// ─── Awards & Certifications ─────────────────────────────────────────────────

export const AWARDS_DATA: AwardItem[] = [
  {
    id: "primus-battle-bot",
    rank: "1st Runner-Up",
    title: "Combat Robotics — PRIMUS 3kg Spinner Battle Bot",
    event: "National Combat Robotics Arena",
    year: "2026",
    badgeColor: "#3b82f6",
    description:
      "Designed, fabricated, and piloted PRIMUS, a 3kg high-energy spinner combat robot built for durability and impact performance.",
  },
  {
    id: "sliit-drone",
    rank: "2nd Runner-Up",
    title: "Automated Drone Competition",
    event: "SLIIT Faculty of Engineering",
    badgeColor: "#6366f1",
    description:
      "Engineered autonomous flight control, telemetry integration, and precision navigation tasks under competitive constraints.",
  },
  {
    id: "nova-physics",
    rank: "2nd Runner-Up",
    title: "NOVA Physics Toy Competition",
    event: "University Physics Innovation Showcase",
    badgeColor: "#38bdf8",
    description:
      "Built an interactive physics-driven mechanical and electronic demonstration device recognized for engineering creativity.",
  },
];

/**
 * Easily add or update your AWS/Azure modules, workshops, and credential verify links here.
 * Adding a `credentialUrl` automatically renders a "Verify Credential ↗" button on the card.
 */
export const CERTIFICATIONS_DATA: CertificationItem[] = [
  {
    id: "industrial-iot-placement",
    title: "Industrial Placement in Hardware & IoT Systems (PRPL 31992)",
    issuer: "CodeView (Pvt) Ltd · University of Kelaniya",
    date: "Mar 2026",
    category: "Industrial Training",
    status: "Completed",
    credentialUrl: "",
  },
  {
    id: "plc-industrial-automation",
    title: "Industrial Automation & PLC Systems Workshop",
    issuer: "Department of Physics & Electronics, UoK",
    date: "2025",
    category: "Hardware & Automation",
    status: "Completed",
    credentialUrl: "",
  },
  {
    id: "cloud-iot-modules",
    title: "Cloud Infrastructure & IoT Fundamentals (AWS / Azure Modules)",
    issuer: "AWS Skill Builder / Microsoft Learn",
    date: "2026",
    category: "Cloud & DevOps",
    status: "In Progress",
    credentialUrl: "",
  },
];

// ─── Leadership & Society Positions ──────────────────────────────────────────

export const LEADERSHIP_DATA: LeadershipItem[] = [
  {
    id: "magazine-editor",
    role: "Magazine Editor",
    organization: "Faculty of Science Students' Council, University of Kelaniya",
    summary:
      "Directed editorial planning, technical curation, layout design, and publication coordination for official faculty student media.",
    icon: "📰",
    accent: "#3b82f6",
  },
  {
    id: "physics-society",
    role: "Active Member & Designer",
    organization: "Physics Students' Society, University of Kelaniya",
    summary:
      "Contributed visual design, event branding, and operational support for the EXPERTISE career session and community relief projects.",
    icon: "⚛️",
    accent: "#6366f1",
  },
  {
    id: "batch-organizer",
    role: "Batch Organizer & Developer",
    organization: "57th Batch, Faculty of Science",
    summary:
      "Built custom Google Apps Script registration and logistics portals to streamline batch events, attendance, and coordination.",
    icon: "🧩",
    accent: "#38bdf8",
  },
];

// ─── Contact & Social Networks ───────────────────────────────────────────────

/**
 * NOTE: Double-check the spelling of `yasiruwanniarachchii` (double 'i') below
 * and update if your primary domain/Gmail uses a single 'i'.
 */
export const CONTACT_DATA = {
  primaryEmail: "contact@yasiruwanniarachchii.com",
  fallbackEmail: "yasiruwanniarachchii@gmail.com",
  whatsappUrl: "https://wa.me/94770181369",
  location: "Sri Lanka",
};

/**
 * Ordered so LinkedIn, GitHub, and WhatsApp appear first in the top row,
 * followed by Facebook, Instagram, and TikTok.
 */
export const SOCIAL_NETWORKS: SocialNetworkItem[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "Yasiru Wanniarachchi",
    action: "Connect on LinkedIn",
    url: "https://www.linkedin.com/in/yasiru-wanniarachchi",
    color: "#0a66c2",
    bg: "rgba(10, 102, 194, 0.12)",
    border: "rgba(10, 102, 194, 0.35)",
  },
  {
    id: "github",
    name: "GitHub",
    handle: "Hardware & Software Repos",
    action: "Browse Code & PCBs",
    url: "https://github.com/yasiruwanniarachchi",
    color: "#f1f5f9",
    bg: "rgba(255, 255, 255, 0.08)",
    border: "rgba(255, 255, 255, 0.25)",
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    handle: "Direct Message",
    action: "Chat on WhatsApp",
    url: "https://wa.me/94770181369",
    color: "#25d366",
    bg: "rgba(37, 211, 102, 0.12)",
    border: "rgba(37, 211, 102, 0.35)",
  },
  {
    id: "facebook",
    name: "Facebook",
    handle: "Yasiru Wanniarachchi",
    action: "View Profile",
    url: "https://www.facebook.com/yasir.wanniarachchi",
    color: "#1877f2",
    bg: "rgba(24, 119, 242, 0.12)",
    border: "rgba(24, 119, 242, 0.35)",
  },
  {
    id: "instagram",
    name: "Instagram",
    handle: "@yashuu_wanniarachchi_",
    action: "Follow & Stories",
    url: "https://www.instagram.com/yashuu_wanniarachchi_",
    color: "#e1306c",
    bg: "rgba(225, 48, 108, 0.12)",
    border: "rgba(225, 48, 108, 0.35)",
  },
  {
    id: "tiktok",
    name: "TikTok",
    handle: "@yasiru_wanniarachchi",
    action: "Watch Tech Builds",
    url: "https://www.tiktok.com/@yasiru_wanniarachchi",
    color: "#ff0050",
    bg: "rgba(255, 0, 80, 0.12)",
    border: "rgba(255, 0, 80, 0.35)",
  },
];
