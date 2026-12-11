/**
 * Centralized Portfolio Data
 * --------------------------
 * Replace any "[Editable Placeholder]" values with your verified personal,
 * academic, project, certification, and contact information.
 */

export const personalInfo = {
  name: 'Varshan VS',
  monogram: 'VV',
  title: 'Computer Science and Business Systems Student | Aspiring Software Developer',
  heroIntro:
    'Undergraduate engineering student at Thiagarajar College of Engineering (Class of 2028), focused on software development, AI, machine learning, and structured problem-solving.',
  availabilityBadge: 'CSBS Undergraduate • Open to Internships',
  location: '[City, State — Editable Placeholder]',
  // Place your photo in public/profile.jpg and set profileImageUrl to '/profile.jpg'
  profileImageUrl: '',
  resumeUrl: '/resume.pdf',
  resumeDownloadName: 'Varshan_VS_Resume.pdf',
  email: 'varshanvs06@gmail.com',
  githubUrl: 'https://github.com/your-username',
  githubLabel: 'github.com/your-username',
  linkedinUrl: 'https://linkedin.com/in/your-profile',
  linkedinLabel: 'linkedin.com/in/your-profile',
  isContactPlaceholder: true,
};

export const navigationLinks = [
  { label: 'About', href: '#about' },
  { label: 'Education', href: '#education' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export const aboutData = {
  intro:
    "I'm Varshan VS, an undergraduate pursuing a B.Tech in Computer Science and Business Systems at Thiagarajar College of Engineering (Class of 2028). The CSBS curriculum blends core computing foundations with analytical and business-oriented thinking.",
  interests:
    'My primary interests lie in full-stack software development, artificial intelligence, machine learning, and algorithmic problem-solving—building practical tools that connect strong engineering with real-world usability.',
  careerObjective:
    '[Editable Career Objective Placeholder: Seeking software engineering or AI/ML internship opportunities where I can strengthen my engineering craft, contribute to meaningful products, and collaborate with experienced teams.]',
  pillars: [
    {
      title: 'Software Development',
      description: 'Building clean, maintainable web and backend applications with structured code.',
      accent: 'blue',
    },
    {
      title: 'AI & Machine Learning',
      description: 'Exploring data-driven models and intelligent automation for practical use cases.',
      accent: 'purple',
    },
    {
      title: 'Problem Solving',
      description: 'Strengthening foundations in data structures, algorithms, and logical system design.',
      accent: 'indigo',
    },
  ],
};

export const educationData = [
  {
    id: 'tce-csbs',
    degree: 'B.Tech Computer Science and Business Systems',
    institution: 'Thiagarajar College of Engineering',
    graduationYear: '2028',
    period: 'Graduation Year: 2028',
    status: 'Currently Pursuing',
    description:
      'Undergraduate program integrating computer science fundamentals—programming, data structures, databases, and software engineering—with business systems and analytical modeling.',
    editableNote:
      '[Editable Placeholder: Add current CGPA, relevant coursework, or department activities here]',
    isPlaceholder: false,
  },
  {
    id: 'hsc-placeholder',
    degree: '[Higher Secondary Education Placeholder]',
    institution: '[School / Institution Name Placeholder]',
    graduationYear: '[Year]',
    period: '[Year – Year]',
    status: 'Editable Placeholder',
    description:
      '[Editable Placeholder: Add your higher secondary stream (e.g., Computer Science & Mathematics), board, and academic score if desired.]',
    editableNote: '',
    isPlaceholder: true,
  },
];

export const skillCategories = [
  {
    id: 'languages',
    category: 'Programming Languages',
    items: ['Java', 'Python', 'C'],
    accent: 'from-blue-500/20 to-cyan-500/10 border-blue-500/20 text-blue-300',
  },
  {
    id: 'web',
    category: 'Web Technologies',
    items: ['HTML', 'CSS', 'JavaScript'],
    accent: 'from-indigo-500/20 to-blue-500/10 border-indigo-500/20 text-indigo-300',
  },
  {
    id: 'database',
    category: 'Database',
    items: ['MySQL', 'Firebase'],
    accent: 'from-purple-500/20 to-indigo-500/10 border-purple-500/20 text-purple-300',
  },
  {
    id: 'tools',
    category: 'Tools',
    items: ['Git', 'GitHub', 'VS Code'],
    accent: 'from-slate-500/20 to-blue-500/10 border-slate-500/25 text-slate-200',
  },
  {
    id: 'other',
    category: 'Other Skills',
    items: ['Data Structures', 'Algorithms', 'Machine Learning'],
    accent: 'from-violet-500/20 to-fuchsia-500/10 border-violet-500/20 text-violet-300',
  },
];

export const projectsData = [
  {
    id: 'igsid',
    title: 'Integrated Government Scheme Intelligence Dashboard (IGSID)',
    category: 'Data & Web Platform • Editable Placeholder',
    description:
      '[Editable Placeholder] A unified dashboard designed to organize public welfare scheme data, simplify eligibility discovery, and present clear scheme insights through an intuitive interface.',
    technologies: ['Python', 'HTML', 'CSS', 'JavaScript', 'MySQL'],
    features: [
      '[Editable Feature Placeholder] Centralized search and category-based scheme filtering',
      '[Editable Feature Placeholder] Structured eligibility comparison and summary views',
      '[Editable Feature Placeholder] Clean data visualization and responsive dashboard layout',
    ],
    githubUrl: '',
    demoUrl: '',
    isPlaceholder: true,
  },
  {
    id: 'scamsafe',
    title: 'ScamSafe – Investment Scam Awareness Platform',
    category: 'FinTech Security & Awareness • Editable Placeholder',
    description:
      '[Editable Placeholder] An awareness and educational web platform focused on helping users recognize investment fraud indicators, verify suspicious claims, and learn safe financial practices.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Firebase'],
    features: [
      '[Editable Feature Placeholder] Red-flag checklist and interactive scam risk awareness guide',
      '[Editable Feature Placeholder] Curated educational modules on common investment fraud patterns',
      '[Editable Feature Placeholder] Quick access to official verification and reporting channels',
    ],
    githubUrl: '',
    demoUrl: '',
    isPlaceholder: true,
  },
  {
    id: 'borewell-ai',
    title: 'Smart Borewell Dry-Run Protection System using AI',
    category: 'AI & Embedded Automation • Editable Placeholder',
    description:
      '[Editable Placeholder] An intelligent pump-monitoring concept combining sensor feedback with AI/ML anomaly detection to identify dry-run conditions early and protect borewell motors.',
    technologies: ['Python', 'Machine Learning', 'C', 'Firebase'],
    features: [
      '[Editable Feature Placeholder] Continuous monitoring of operational parameters for dry-run detection',
      '[Editable Feature Placeholder] Machine learning-based prediction to trigger preventive shutoff',
      '[Editable Feature Placeholder] Status alerts and historical log tracking interface',
    ],
    githubUrl: '',
    demoUrl: '',
    isPlaceholder: true,
  },
];

export const certificationsData = [
  {
    id: 'cert-1',
    type: 'Certification',
    title: '[Certification Title Placeholder]',
    issuer: '[Issuing Organization / Platform — e.g., NPTEL, Coursera]',
    date: '[Month Year]',
    credentialInfo: '[Credential ID / Verification Link Placeholder]',
    description:
      '[Editable Placeholder: Summarize the technical skills, coursework, or assessment completed for this certification.]',
    credentialUrl: '',
    isPlaceholder: true,
  },
  {
    id: 'pub-1',
    type: 'Conference Paper Publication',
    title: '[Conference Paper Title Placeholder]',
    issuer: '[Conference Name / Proceedings Publisher]',
    date: '[Publication Year]',
    credentialInfo: '[DOI / Paper Reference Placeholder]',
    description:
      '[Editable Placeholder: Add your research topic, co-authors, and key contribution presented in the conference paper.]',
    credentialUrl: '',
    isPlaceholder: true,
  },
  {
    id: 'ach-1',
    type: 'Technical Achievement',
    title: '[Technical Achievement / Hackathon Milestone Placeholder]',
    issuer: '[Organizing Institution / Competition Name]',
    date: '[Month Year]',
    credentialInfo: '[Award / Placement / Recognition Placeholder]',
    description:
      '[Editable Placeholder: Highlight what you built or solved, your role in the team, and the recognition received.]',
    credentialUrl: '',
    isPlaceholder: true,
  },
  {
    id: 'cert-2',
    type: 'Certification',
    title: '[Additional Certification Placeholder]',
    issuer: '[Issuing Platform / Institution]',
    date: '[Month Year]',
    credentialInfo: '[Credential ID Placeholder]',
    description:
      '[Editable Placeholder: Use this card for another verified technical certificate, workshop credential, or specialization.]',
    credentialUrl: '',
    isPlaceholder: true,
  },
];

export const experienceData = [
  {
    id: 'exp-1',
    category: 'Internship',
    role: '[Software / AI-ML Intern Role Placeholder]',
    organization: '[Company / Organization Name Placeholder]',
    duration: '[Start Month Year – End Month Year]',
    location: '[Remote / City Placeholder]',
    description:
      '[Editable Placeholder: Describe your internship responsibilities, tools and technologies used, and key engineering contributions.]',
    highlights: [
      '[Editable Responsibility Placeholder 1]',
      '[Editable Responsibility Placeholder 2]',
    ],
    isPlaceholder: true,
  },
  {
    id: 'exp-2',
    category: 'Workshop',
    role: '[Technical Workshop / Bootcamp Participant Placeholder]',
    organization: '[Conducting Organization / College Cell Placeholder]',
    duration: '[Month Year]',
    location: '[Campus / Online Placeholder]',
    description:
      '[Editable Placeholder: Document hands-on workshops attended in software engineering, web development, cloud, or machine learning.]',
    highlights: [
      '[Editable Takeaway Placeholder 1]',
      '[Editable Takeaway Placeholder 2]',
    ],
    isPlaceholder: true,
  },
  {
    id: 'exp-3',
    category: 'Technical Experience',
    role: '[Technical Club Member / Project Contributor Placeholder]',
    organization: '[Student Chapter / Technical Community Placeholder]',
    duration: '[Year – Present]',
    location: 'Thiagarajar College of Engineering',
    description:
      '[Editable Placeholder: Add involvement in coding clubs, peer study groups, hackathon teams, or technical event coordination.]',
    highlights: [
      '[Editable Activity Placeholder 1]',
      '[Editable Activity Placeholder 2]',
    ],
    isPlaceholder: true,
  },
];
