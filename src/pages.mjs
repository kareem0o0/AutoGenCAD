import { demoPage, home } from './home.mjs';
import { automation, cadai } from './products.mjs';
import { about, contact, docs, downloads, faq, notFound, privacy, releases, roadmap, security } from './resources.mjs';
import { careers, rolePages } from './careers.mjs';
import { pricing } from './pricing.mjs';
import { checklist } from './checklist.mjs';
import { cadaiAccount } from './cadai-account.mjs';

export const pages = [
  ['/', 'AI assistant and automation for SOLIDWORKS', 'CadAI, the AI assistant for SOLIDWORKS, and custom SOLIDWORKS automation services for manufacturers.', home],
  ['/demo/', 'SOLIDWORKS & CAD workflow demos', 'Four procedural 3D workflow illustrations for automated assemblies, Section A–A drawings, and CadAI Task Pane modeling.', demoPage],
  ['/automation/', 'SOLIDWORKS automation services', 'Custom SOLIDWORKS automation for your product line: models, assemblies, drawings, BOMs and checks built from your rules. Starts with a fixed-fee 2-week Audit.', automation, 'theme-kit', 'drawing'],
  ['/cadai/', 'CadAI, the AI assistant for SOLIDWORKS', 'Describe a part or a change and CadAI builds it in the SOLIDWORKS Task Pane. Use your own AI subscription from $25 a month, or AI included from $49.', cadai, '', 'spacer'],
  ['/security/', 'Security, local-first execution & IP ownership', 'Local Desktop SOLIDWORKS execution, zero cloud CAD uploads, your choice of AI for CadAI, and client-owned rules.', security],
  ['/docs/', 'Technical documentation', 'Desktop SOLIDWORKS architecture, .NET 4.8 shim and .NET 10 IPC isolation, illustrative C# recipes, and verification.', docs],
  ['/downloads/', 'Release status & deployment model', 'Validation status, Desktop SOLIDWORKS requirements, and deployment pathways for CadAI and automation systems.', downloads],
  ['/pricing/', 'Pricing for CadAI and automation services', 'CadAI plans from $25 a month with your own AI or $49 with AI included, plus automation services from a $5,000 Audit, and an ROI estimator.', pricing],
  ['/about/', 'About AutoGenCAD', 'How AutoGenCAD turns recurring mechanical engineering rules and drawing standards into deterministic SOLIDWORKS software.', about],
  ['/careers/', 'Careers at AutoGenCAD', 'Three open founding roles building Desktop SOLIDWORKS automation engines, drawing software, and local-first engineering AI.', careers],
  ...rolePages,
  ['/contact/', 'Contact AutoGenCAD', 'Start a conversation with AutoGenCAD about CadAI, Audits, automation builds, support or partnerships.', contact],
  ['/roadmap/', 'Development & validation roadmap', 'Validation and commercial rollout milestones for CadAI and automation services, from native Desktop SOLIDWORKS validation to founding projects.', roadmap],
  ['/releases/', 'Release notes', 'Public release status for CadAI and automation systems. Version logs and verified SOLIDWORKS compatibility matrices publish here after native validation.', releases],
  ['/checklist/', 'SOLIDWORKS automation readiness checklist', 'Twelve quick checks on your product family, models, drawings and data to see whether your SOLIDWORKS product line is ready to automate, with what to fix first.', checklist],
  ['/cadai/account/', 'Your CadAI account', 'Sign in to start a CadAI trial, choose a plan and get your license key.', cadaiAccount, '', 'spacer', true],
  ['/faq/', 'Frequently asked questions', 'Answers on Desktop SOLIDWORKS compatibility, IP ownership, privacy, DriveWorks comparisons, and pricing.', faq],
  ['/privacy/', 'Website privacy', 'How the AutoGenCAD website, local ROI estimator, and contact and careers forms handle data. Hosted on Cloudflare Pages, with no ad trackers.', privacy],
  ['/404.html', 'Page not found', 'Navigate back to AutoGenCAD, pricing, and documentation.', notFound]
].map(([path, title, description, body, theme, image, noindex = false]) => ({ path, title, description, body, theme, image, noindex }));
