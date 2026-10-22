import type { FeaturedProject } from './types';

/**
 * Featured engineering stories. Facts come from the CVs and the portfolio
 * brief. No business outcomes are quantified because none are verified; the
 * scale figures describe architecture, not performance.
 */
export const commissionTools: FeaturedProject = {
  id: 'commission-tools',
  sectionId: 'saas',
  eyebrow: 'Featured project · HomePower · Jul 2025 — Present',
  title: 'CommissionTools: the commission engine',
  context: [
    'HomePower operates in the solar sales commission domain. CommissionTools is a multi-company SaaS platform for commission workflows, financial records and the organizational hierarchy behind every sale.',
    'It is not a CRUD application. A sale moves through workflow stages, generates commissions across an upline hierarchy, can be approved, suspended or charged back, and every change has to stay consistent across ledgers, balances and audit records.',
  ],
  role: 'Full Stack Developer. I owned frontend and backend development for the commission-management ecosystem, chose the frontend architecture and framework, and turned business requirements into production features together with the HomePower team and business stakeholders.',
  sequence: [
    {
      title: 'One platform, many companies',
      body: 'Sales, agreements, users and customers feed a single platform, and each company runs under its own strict business rules.',
    },
    {
      title: 'Workflow stages: SRA → M1 → NTP',
      body: 'A sale advances through workflow stages. Each transition can create, hold or adjust commission records.',
    },
    {
      title: 'The upline hierarchy',
      body: 'Commissions are calculated across a consultant hierarchy. Sales-hierarchy snapshots and explicit hierarchy recalculation keep upline calculations traceable.',
    },
    {
      title: 'Connected financial operations',
      body: 'Payments, chargebacks, balances, invoices and ledger records hang off the same workflow, including commission approval, suspension and service-contract validation.',
    },
    {
      title: 'Backend and data layer',
      body: 'A NestJS 10 modular monolith on TypeORM and PostgreSQL, documented with Swagger, containerized with Docker and tested with Jest. Business operations sit behind a guard-based security layer.',
    },
    {
      title: 'Frontend architecture',
      body: 'React 19, Vite 6 and strict TypeScript in a feature-oriented module structure, migrated while preserving the existing business logic. Large tables are virtualized; authentication and sessions are handled centrally.',
    },
    {
      title: 'Audit and reporting',
      body: 'Audit trails, commission statements, Excel exports with ExcelJS and printable statements make every financial change reviewable.',
    },
  ],
  detail: {
    challenge:
      'Commission rules, financial records and hierarchy relationships that must stay consistent across companies, workflow stages and corrections such as chargebacks.',
    approach:
      'A feature-oriented React frontend aligned with domain modules in a NestJS backend. The API is shaped around business operations (approve, suspend, charge back, recalculate) rather than generic CRUD.',
    stack: ['React 19', 'TypeScript', 'Vite 6', 'TanStack Query', 'Zustand', 'NestJS 10', 'TypeORM', 'PostgreSQL', 'Docker', 'Swagger', 'Jest'],
    focus: 'Business-logic correctness, data consistency, maintainability of a growing codebase, and data-heavy interfaces that stay usable.',
  },
  contributions: [
    'Built commission, consultant-hierarchy, payout, chargeback, invoicing, audit and financial-reporting workflows on connected, queryable business data.',
    'Designed NestJS endpoints backed by PostgreSQL and protected business operations with a guard-based security layer.',
    'Used AI-assisted engineering to build an end-to-end multi-company SaaS platform with strict per-company business rules.',
    'Created custom CRM modules, integrated them with native CRM modules, and implemented transactional email delivery through an email service.',
    'Developed React Native features with state management, navigation, WebSocket consumption and native Kotlin/Swift functionality.',
    'Planned delivery, gathered requirements and supported technical decisions across development and production environments.',
  ],
  scale: {
    figures: [
      { value: '~13', label: 'active HTTP modules' },
      { value: '30+', label: 'entity modules' },
      { value: '45+', label: 'database tables' },
    ],
    note: 'Approximate architectural scale of the backend, not performance metrics.',
  },
  disclaimer: 'The 3D scene is an explanatory model of the domain, not a map of production infrastructure.',
};

export const mobileEngineering: FeaturedProject = {
  id: 'mobile-engineering',
  sectionId: 'mobile',
  eyebrow: 'Engineering domain · Mobile',
  title: 'Mobile signal network',
  context: [
    'Mobile work across React Native, Expo, Ionic/Angular and native Kotlin and Swift: logistics field workflows, a customer-facing app and client projects delivered end to end.',
    'Highlights include migrating a production logistics platform from Angular to React and Ionic (authentication, geolocation, NgRx and RxJS in that context), React Native features with WebSockets and native modules at HomePower, and real-time tracking systems at Smart Solutions.',
  ],
  role: 'Mobile and full-stack developer across several products. Capabilities below span different projects, not a single application.',
  sequence: [
    {
      title: 'The interface',
      body: 'Shared typed components and reusable hooks, with navigation and state handled by Zustand, TanStack Query or NgRx/RxJS depending on the codebase.',
    },
    {
      title: 'Location in motion',
      body: 'Geolocation and position tracking for logistics and field workflows, where the route matters as much as the screen.',
    },
    {
      title: 'Connection lost',
      body: 'Mobile networks fail. Field workflows have to keep working when the device goes offline.',
    },
    {
      title: 'Local first',
      body: 'Pending work is persisted locally with SQLite or AsyncStorage until it can be delivered.',
    },
    {
      title: 'Signal returns',
      body: 'Connectivity comes back and the app detects it, without asking the user to start over.',
    },
    {
      title: 'Synchronization',
      body: 'Queued data synchronizes with the backend APIs; real-time updates arrive over WebSockets.',
    },
    {
      title: 'Native capabilities',
      body: 'Camera, files and images, battery state and GPS, with Kotlin and Swift modules when the platform requires native code. Delivered as Android APKs, TestFlight builds and store releases.',
    },
  ],
  detail: {
    challenge: 'Mobile apps that must behave correctly on real devices: unreliable networks, background location, permissions and platform differences.',
    approach: 'Cross-platform code first, native Kotlin/Swift modules where the platform demands it, and explicit online/offline and synchronization states.',
    stack: ['React Native', 'Expo', 'Ionic', 'Angular', 'TypeScript', 'Kotlin', 'Swift', 'SQLite', 'WebSockets'],
    focus: 'Device capabilities, offline resilience, state management and reliable delivery to Google Play and the App Store.',
  },
  contributions: [
    'Led the Angular → React + Ionic migration of a production logistics platform (Linkcarga, 2023), including authentication and geolocation tracking.',
    'Developed React Native features with WebSockets and native Kotlin/Swift functionality for HomePower’s mobile application.',
    'Built production user stories for a React Native + Expo application with MongoDB-backed workflows and Sentry monitoring (freelance, 2025–2026).',
    'Coordinated testing, release and deployment for App Store and Google Play distribution.',
  ],
  disclaimer: 'The sequence illustrates engineering concepts, not the behavior of one specific application.',
};

export const integrationNetwork: FeaturedProject = {
  id: 'integration-network',
  sectionId: 'integrations',
  eyebrow: 'Engineering domain · Integrations',
  title: 'Integration network',
  context: [
    'Business software rarely lives alone. A lot of my work connects systems that were never designed to talk to each other, and keeps them agreeing.',
  ],
  role: 'Integration and backend work across several roles and clients.',
  sequence: [
    {
      title: 'Independent systems',
      body: 'CRM, billing, commission APIs, web and mobile clients, authentication and email, each with its own data model.',
    },
    {
      title: 'Connection paths',
      body: 'REST APIs and webhooks define the contracts between them.',
    },
    {
      title: 'Messages in flight',
      body: 'Events, transactional email and real-time channels move data at the moment business processes need it.',
    },
    {
      title: 'One connected network',
      body: 'Multi-company SaaS requirements, Odoo CRM customization (Python, XML and JavaScript), SAP-related financial and billing interfaces, and backend commission calculations working as one system.',
    },
    {
      title: 'Into production',
      body: 'Delivered through production workflows. This also includes production pilots for native iOS and Android media controls for video playback.',
    },
  ],
  detail: {
    challenge: 'Keeping independent business systems consistent while each evolves on its own schedule.',
    approach: 'Explicit API contracts, webhooks and events, and integration logic kept close to the domain it serves.',
    stack: ['REST APIs', 'Webhooks', 'Odoo', 'Python', 'XML', 'JavaScript', 'NestJS', 'WebSockets', 'Keycloak / SSO'],
    focus: 'Data consistency across systems, clear contracts, and safe delivery to production.',
  },
  contributions: [
    'Customized Odoo CRM with custom modules integrated with native modules, using Python, XML and JavaScript.',
    'Worked on SAP-related financial and billing interfaces and APIs.',
    'Implemented authentication, RBAC/ABAC authorization and SSO integrations for multi-tenant services.',
    'Integrated payment gateways and real-time tracking in web and mobile products.',
    'Implemented transactional email delivery through an email service.',
  ],
  disclaimer: 'A conceptual topology. It does not expose real endpoints, credentials or customer data.',
};

export const featuredProjects = [commissionTools, mobileEngineering, integrationNetwork];
