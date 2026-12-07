export type Role = {
  org: string;
  title: string;
  period: string;
  summary: string;
  highlights?: string[];
};

export type Education = {
  title: string;
  detail: string;
  period: string;
};

/**
 * Employment and education from the CV and martfolio welcome copy.
 */
export const employment: Role[] = [
  {
    org: 'Wealth at Work',
    title: 'Senior full-stack developer',
    period: 'March 2024 - present',
    summary:
      'Managing financial education product work. Deepening Laravel, Vue.js and React Native while picking up AWS, Jira-led delivery and clearer task delegation.',
  },
  {
    org: 'CodeAtlas',
    title: 'Creator',
    period: 'July 2022 - March 2024',
    summary:
      'Designed and built CodeAtlas, a knowledge base for developers, while sharpening personal management and delivery habits.',
  },
  {
    org: 'Venditan',
    title: 'Full-stack developer',
    period: '2020 - July 2022',
    summary:
      'Worked across teams at a European e-commerce platform provider for over two years, mixing deadline-driven client work with platform feature development.',
    highlights: [
      'Client storefronts and mobile apps for brands such as Sigma Sports, Schöffel Country, Le Chameau, Nest and Cavells.',
      'Barcode-scanning warehouse inventory and shipping app on React Native.',
      'Extensible commerce features for payment merchants, couriers and inventory types.',
    ],
  },
  {
    org: 'ANS Group (formerly UKFast)',
    title: 'R&D PHP developer',
    period: 'March 2018 - August 2020',
    summary:
      'Built cloud hosting and networking features, APIs, SDKs and internal web apps, and chased down awkward bugs in large codebases.',
    highlights: [
      'Major contributor to rewriting MyUKFast, automation and data-centre tools from monolithic PHP into tested, documented Laravel apps with CI/CD.',
      'DDoSX customer integration and developer SDKs for platforms such as DDoSX, SafeDNS and Automation.',
    ],
  },
  {
    org: 'Freelance',
    title: 'Web developer',
    period: 'Alongside study',
    summary:
      'Built web projects for local businesses while at college and university, including commissioned sites and a private file-sharing platform for the Rochdale Pioneers Trust.',
  },
];

export const education: Education[] = [
  {
    title: 'Linux Essentials',
    detail: 'Linux Professional Institute',
    period: '2018',
  },
  {
    title: 'BSc (Hons) Computer Science',
    detail: 'Manchester Metropolitan University, focus in AI and network security',
    period: '2015 - 2018',
  },
  {
    title: 'BTEC Level 3 Extended Diploma in IT',
    detail: 'Triple Distinction (D*D*D*)',
    period: '2013 - 2015',
  },
];
