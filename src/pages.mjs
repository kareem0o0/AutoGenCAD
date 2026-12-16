import { demoPage, home } from './home.mjs';
import { cadai, cadkit } from './products.mjs';
import { about, contact, docs, downloads, faq, notFound, privacy, releases, roadmap, security, solutions } from './resources.mjs';
import { careers, rolePages } from './careers.mjs';
import { pricing } from './pricing.mjs';
import { checklist } from './checklist.mjs';
import { sampleAudit } from './sample-audit.mjs';

export const pages = [
  ['/', 'Deterministic SOLIDWORKS design & drawing automation', 'Custom Desktop SOLIDWORKS automation built on CadKit and private, local-first CadAI for ETO manufacturers.', home],
  ['/demo/', 'SOLIDWORKS & CAD workflow demos', 'Four procedural 3D workflow illustrations for CadKit assemblies, Section A–A drawings, and CadAI Task Pane modeling.', demoPage],
  ['/cadkit/', 'CadKit — Engineering Automation Platform', 'Deterministic C#/.NET platform for custom SOLIDWORKS parts, assemblies, free-space drawings, and PDM/BOMs.', cadkit, 'theme-kit', 'drawing'],
  ['/cadai/', 'CadAI — Private SOLIDWORKS Assistant', 'Local-first, BYO-LLM AI assistant inside the Desktop SOLIDWORKS Task Pane behind mandatory engineer review.', cadai, '', 'spacer'],
  ['/solutions/', 'ETO engineering automation solutions', 'Desktop SOLIDWORKS automation for 2D manufacturing drawings, configure-to-order equipment, and PDM/ERP BOMs.', solutions],
  ['/security/', 'Security, local-first execution & IP ownership', 'Local Desktop SOLIDWORKS execution, zero cloud CAD uploads, optional BYO-LLM privacy, and client-owned rules.', security],
  ['/docs/', 'Technical documentation', 'Desktop SOLIDWORKS architecture, .NET 4.8 shim and .NET 10 IPC isolation, illustrative C# recipes, and verification.', docs],
  ['/downloads/', 'Release status & deployment model', 'Validation status, Desktop SOLIDWORKS requirements, and deployment pathways for CadKit and CadAI.', downloads],
  ['/pricing/', 'Engagements, pricing & ROI estimator', 'Proposed B2B tiers for Blueprint Audits, Turnkey CadKit Systems, Runtime Licenses, and Private CadAI plus ROI estimator.', pricing],
  ['/about/', 'About AutoGenCAD', 'How AutoGenCAD turns recurring mechanical engineering rules and drawing standards into deterministic SOLIDWORKS software.', about],
  ['/careers/', 'Careers at AutoGenCAD', 'Three open founding roles building Desktop SOLIDWORKS automation engines, drawing software, and local-first engineering AI.', careers],
  ...rolePages,
  ['/contact/', 'Contact AutoGenCAD', 'Start a conversation with AutoGenCAD about Audits, turnkey builds, Private CadAI, or partnerships.', contact],
  ['/roadmap/', 'Development & validation roadmap', 'Validation and commercial rollout milestones for CadKit and CadAI, from native Desktop SOLIDWORKS validation to founding ETO deployments.', roadmap],
  ['/releases/', 'Release notes', 'Public release status for CadKit and CadAI. Version logs and verified SOLIDWORKS compatibility matrices publish here after native validation.', releases],
  ['/sample-audit/', 'Sample Blueprint Audit report', 'An example of the report a 2-week SOLIDWORKS Blueprint Audit delivers: the 25-point audit, proof of concept, rule scoping, payback model and fixed-price quote.', sampleAudit],
  ['/checklist/', 'SOLIDWORKS automation readiness checklist', 'Twelve quick checks on your product family, models, drawings and data to see whether your SOLIDWORKS product line is ready to automate, with what to fix first.', checklist],
  ['/faq/', 'Frequently asked questions', 'Answers on Desktop SOLIDWORKS compatibility, IP ownership, privacy, DriveWorks comparisons, and pricing.', faq],
  ['/privacy/', 'Website privacy', 'How the AutoGenCAD website, local ROI estimator, and contact and careers forms handle data. Hosted on Cloudflare Pages, with no ad trackers.', privacy],
  ['/404.html', 'Page not found', 'Navigate back to AutoGenCAD solutions, pricing, and documentation.', notFound]
].map(([path, title, description, body, theme, image]) => ({ path, title, description, body, theme, image }));
