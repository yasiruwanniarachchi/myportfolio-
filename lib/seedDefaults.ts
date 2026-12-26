import type {
  AwardItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LeadershipItem,
  SiteSettingsItem,
  SkillCategoryItem,
} from "@/src/types/cms";

export const DEFAULT_SITE_SETTINGS: Omit<SiteSettingsItem, "_id"> = {
  key: "main",
  brandLogo: "<YASHUU />",
  fullName: "Yasiru Wanniarachchi",
  statusBadge: "AVAILABLE FOR EMBEDDED, IOT & SOFTWARE ROLES",
  heroIntro:
    "Physics & Electronics Engineer building complete hardware-to-cloud systems — from custom Altium PCBs and SolidWorks enclosures to ESP32/FreeRTOS firmware, field-deployed IoT, and full-stack software.",
  heroBadge: "1st Runner-Up · Robotics",
  typingRoles: [
    "Embedded Systems Engineer",
    "IoT & Hardware Engineer",
    "PCB & 3D Designer",
    "Full-Stack Developer",
  ],
  aboutText:
    "I am a Physics and Electronics Engineer with a BSc (Honours) from the University of Kelaniya, specializing in end-to-end Embedded Systems, IoT, and Full-Stack Software Engineering. From designing custom schematics and PCBs in Altium Designer and 3D enclosures in SolidWorks to developing ESP32/FreeRTOS firmware, scalable databases, and cloud-connected web and mobile applications, I engineer complete systems from hardware to cloud. My practical work includes field-deployed industrial IoT water monitoring (Bibila & Sewanagala), an automated gate system at Lakdanavi, a multi-room interactive escape-room automation setup in Nugegoda, and multi-award-winning robotics builds. I thrive on solving real-world engineering challenges by combining reliable hardware, clean software architecture, and industrial automation.",
  aboutChips: [
    "Based in Sri Lanka",
    "Physics & Electronics (BSc Hons)",
    "Open to Engineering Roles",
  ],
  cvUrl: "/Yasiru_Wanniarachchi_CV.pdf",
  statsCards: [
    {
      id: "projects",
      value: "0",
      label: "Published Projects",
      subtext: "Live MongoDB Engineering Showcase",
      icon: "🚀",
      dynamicSource: "projects",
    },
    {
      id: "awards",
      value: "3×",
      label: "National & Uni Awards",
      subtext: "Battle Bot · SLIIT Drone · NOVA Physics",
      icon: "🏆",
      dynamicSource: "none",
    },
    {
      id: "disciplines",
      value: "6",
      label: "Core Tech Disciplines",
      subtext: "Hardware · PCB · 3D · Cloud · Security",
      icon: "🛠️",
      dynamicSource: "skillCategories",
    },
    {
      id: "deployments",
      value: "4+",
      label: "Field Deployments",
      subtext: "Bibila · Sewanagala · Lakdanavi · Nugegoda",
      icon: "📡",
      dynamicSource: "none",
    },
  ],
  emails: {
    primary: "contact@yasiruwanniarachchii.com",
    secondary: "yasiruwanniarachchii@gmail.com",
  },
  socialLinks: [
    {
      id: "linkedin",
      platform: "linkedin",
      name: "LinkedIn",
      handle: "Yasiru Wanniarachchi",
      action: "Connect on LinkedIn",
      url: "https://www.linkedin.com/in/yasiru-wanniarachchi",
      color: "#0a66c2",
      order: 0,
    },
    {
      id: "github",
      platform: "github",
      name: "GitHub",
      handle: "yasiruwanniarachchi",
      action: "Browse Code & PCBs",
      url: "https://github.com/yasiruwanniarachchi",
      color: "#f1f5f9",
      order: 1,
    },
    {
      id: "whatsapp",
      platform: "whatsapp",
      name: "WhatsApp",
      handle: "Direct Message",
      action: "Chat on WhatsApp",
      url: "https://wa.me/94770181369",
      color: "#25d366",
      order: 2,
    },
    {
      id: "facebook",
      platform: "facebook",
      name: "Facebook",
      handle: "Yasiru Wanniarachchi",
      action: "View Profile",
      url: "https://www.facebook.com/yasir.wanniarachchi",
      color: "#1877f2",
      order: 3,
    },
    {
      id: "instagram",
      platform: "instagram",
      name: "Instagram",
      handle: "@yashuu_wanniarachchi_",
      action: "Follow & Stories",
      url: "https://www.instagram.com/yashuu_wanniarachchi_",
      color: "#e1306c",
      order: 4,
    },
    {
      id: "tiktok",
      platform: "tiktok",
      name: "TikTok",
      handle: "@yasiru_wanniarachchi",
      action: "Watch Tech Builds",
      url: "https://www.tiktok.com/@yasiru_wanniarachchi",
      color: "#ff0050",
      order: 5,
    },
  ],
};

export const DEFAULT_EXPERIENCES: Array<Omit<ExperienceItem, "_id">> = [
  {
    type: "Experience",
    title: "Industrial Intern (Hardware & IoT)",
    organization: "CodeView (Pvt) Ltd",
    location: "Embilipitiya",
    period: "Feb 2026 – Mar 2026",
    highlights: [
      "Developed an IoT-based water level monitoring system, a dual-LED PC817 optocoupler power availability checking module, and a React Native mobile application.",
      "Conducted on-site excavation, hardware installation, and maintenance fieldwork across regional community water supply schemes.",
    ],
    techStack: [
      "ESP32",
      "PC817 Optocoupler",
      "React Native",
      "IoT Telemetry",
      "Field Commissioning",
    ],
    images: [],
    fieldDeployments: [
      {
        id: "fd-bibila",
        title: "Badulugammana Water Supply Scheme",
        location: "Bibila",
        period: "Feb 2026 – Mar 2026",
        description:
          "On-site excavation, IoT water level monitoring hardware installation, sensor wiring, and field maintenance.",
        techStack: ["ESP32", "Water Level Telemetry", "PC817 Module"],
        images: [],
      },
      {
        id: "fd-sewanagala",
        title: "Mahagama Jeewana Community-Based Water Supply Scheme",
        location: "Sewanagala",
        period: "Feb 2026 – Mar 2026",
        description:
          "Field hardware deployment, power availability optocoupler module installation, testing, and on-site maintenance.",
        techStack: ["IoT Monitoring", "Optocoupler Sensing", "Field Installation"],
        images: [],
      },
    ],
    order: 0,
  },
  {
    type: "Field Deployment",
    title: "Freelance & Field Automation Projects",
    organization: "Independent Engineering Deployments",
    location: "Sri Lanka",
    period: "Ongoing",
    highlights: [
      "End-to-end embedded hardware design, sensor integration, relay/lock switching logic, and on-site commissioning for client automation projects.",
    ],
    techStack: [
      "Embedded Control",
      "Sensor Arrays",
      "Relay Logic",
      "Electromagnetic Locks",
      "On-Site Commissioning",
    ],
    images: [],
    fieldDeployments: [
      {
        id: "fd-lakdanavi",
        title: "Automated Gate Control System",
        location: "Lakdanavi",
        period: "Field Deployment",
        description:
          "Designed, wired, and commissioned an industrial automated gate control system with reliable hardware switching and safety interlocks.",
        techStack: ["Industrial Control", "Relay Logic", "Embedded Hardware"],
        images: [],
      },
      {
        id: "fd-nugegoda",
        title: "Multi-Room Interactive Escape Room Automation",
        location: "Nugegoda",
        period: "Field Deployment",
        description:
          "Engineered a 3-room horror/detective game logic automation setup integrating clue-triggered sensors, microcontroller state machines, and automated electromagnetic locks.",
        techStack: ["ESP32", "Sensor Arrays", "Electromagnetic Locks"],
        images: [],
      },
    ],
    order: 1,
  },
];

export const DEFAULT_SKILL_CATEGORIES: Array<Omit<SkillCategoryItem, "_id">> = [
  {
    title: "Electronics & IoT",
    subtitle:
      "Microcontroller architectures, sensor telemetry nodes, real-time wireless protocols, and embedded firmware.",
    accentColor: "#3b82f6",
    icon: "⚡",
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
    order: 0,
  },
  {
    title: "PCB Design & Fabrication",
    subtitle:
      "Production-ready schematic capture, high-speed multi-layer PCB routing, impedance matching, and DFM rules.",
    accentColor: "#10b981",
    icon: "🖲️",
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
    order: 1,
  },
  {
    title: "3D Design & Prototyping",
    subtitle:
      "Parametric mechanical CAD modeling, precision custom electronics enclosures, and rapid additive manufacturing.",
    accentColor: "#f59e0b",
    icon: "📐",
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
    order: 2,
  },
  {
    title: "Software & Cloud Systems",
    subtitle:
      "Full-stack web and mobile applications, scalable IoT event streaming backends, REST APIs, and database engineering.",
    accentColor: "#6366f1",
    icon: "💻",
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
    order: 3,
  },
  {
    title: "Cybersecurity & Networks",
    subtitle:
      "Embedded network packet sniffing, encrypted communication tunnels, hardware security, and defensive hardening.",
    accentColor: "#ef4444",
    icon: "🛡️",
    skills: [
      "Hardware Packet Sniffing",
      "TLS/SSL & Encrypted Tunnels",
      "IoT Security & Hardening",
      "Wireshark & Protocol Analysis",
      "Firewalls & Access Control",
      "Secure Boot & Crypto Basics",
    ],
    order: 4,
  },
  {
    title: "Audio & Creative Design",
    subtitle:
      "Low-noise analog audio circuitry, DSP filtering, digital visual graphics, UI wireframing, and video production.",
    accentColor: "#ec4899",
    icon: "🎨",
    skills: [
      "DSP Audio & DAC Filters",
      "Low-Noise Audio Preamps",
      "Figma UI/UX Design",
      "Adobe Photoshop & Illustrator",
      "Premiere Pro Video Editing",
      "3D Product Renderings",
    ],
    order: 5,
  },
];

export const DEFAULT_EDUCATION: Array<Omit<EducationItem, "_id">> = [
  {
    degree: "BSc (Honours) in Physics and Electronics",
    institution: "University of Kelaniya, Sri Lanka",
    location: "Kelaniya, Sri Lanka",
    status: "Final Exams Completing · Class of 2027",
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
    order: 0,
  },
];

export const DEFAULT_AWARDS: Array<Omit<AwardItem, "_id">> = [
  {
    title: "PRIMUS 3kg Spinner Battle Bot",
    rank: "1st Runner-Up",
    event: "Combat Robotics",
    organization: "National Combat Robotics Competition",
    year: "2026",
    description:
      "Designed, fabricated, and piloted PRIMUS, a 3kg high-energy combat spinner robot engineered for structural durability and impact performance.",
    image: "",
    order: 0,
  },
  {
    title: "Automated Drone Competition",
    rank: "2nd Runner-Up",
    event: "SLIIT Robotics & Avionics",
    organization: "SLIIT Faculty of Engineering",
    year: "2025",
    description:
      "Engineered autonomous drone flight stabilization, telemetry integration, and precision mission execution under competitive engineering constraints.",
    image: "",
    order: 1,
  },
  {
    title: "NOVA Physics Toy Competition",
    rank: "2nd Runner-Up",
    event: "NOVA Physics Showcase",
    organization: "University Physics Innovation Competition",
    year: "2025",
    description:
      "Created an interactive physics-driven electro-mechanical prototype recognized for originality, build precision, and scientific demonstration.",
    image: "",
    order: 2,
  },
];

export const DEFAULT_CERTIFICATIONS: Array<Omit<CertificationItem, "_id">> = [
  {
    title: "Industrial Placement in Hardware & IoT Systems (PRPL 31992)",
    issuer: "CodeView (Pvt) Ltd · University of Kelaniya",
    date: "Mar 2026",
    credentialUrl: "",
    image: "",
    order: 0,
  },
  {
    title: "Industrial Automation & PLC Systems Workshop",
    issuer: "Department of Physics & Electronics, University of Kelaniya",
    date: "2025",
    credentialUrl: "",
    image: "",
    order: 1,
  },
];

export const DEFAULT_LEADERSHIP: Array<Omit<LeadershipItem, "_id">> = [
  {
    role: "Magazine Editor",
    organization: "Faculty of Science Students' Council, University of Kelaniya",
    period: "University of Kelaniya",
    description:
      "Directed editorial planning, technical content curation, layout design, and publication coordination for official faculty student media.",
    order: 0,
  },
  {
    role: "Active Member & Designer",
    organization: "Physics Students' Society, University of Kelaniya",
    period: "University of Kelaniya",
    description:
      "Led visual design, branding, and operational execution for the EXPERTISE career session and community relief projects.",
    order: 1,
  },
  {
    role: "Batch Organizer & Developer",
    organization: "57th Batch, Faculty of Science",
    period: "University of Kelaniya",
    description:
      "Built custom Google Apps Script registration and logistics portals to automate batch events, attendance tracking, and coordination.",
    order: 2,
  },
];
