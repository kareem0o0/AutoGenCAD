import { demoPage, home } from './home.mjs';
import { cadai, cadkit } from './products.mjs';
import { about, careers, contact, docs, downloads, faq, notFound, privacy, releases, roadmap, security, solutions } from './resources.mjs';
import { pricing } from './pricing.mjs';

export const pages = [
  ['/', 'Deterministic SOLIDWORKS design & drawing automation', 'AutoGenCAD builds custom deterministic SOLIDWORKS automation systems powered by CadKit and private, local-first CadAI intelligence for ETO manufacturers.', home],
  ['/demo/', 'SOLIDWORKS & CAD workflow demos', 'Watch illustrated procedural 3D SOLIDWORKS and workbench workflows for CadKit assemblies, Section A–A drawings, and Private CadAI Task Pane modeling.', demoPage],
  ['/cadkit/', 'CadKit — Engineering Automation Platform', 'Deterministic C#/.NET platform behind custom SOLIDWORKS parts, assemblies, free-space manufacturing drawings, and PDM/BOM automation.', cadkit, 'theme-kit', 'drawing'],
  ['/cadai/', 'CadAI — Private SOLIDWORKS Assistant', 'Local-first, BYO-LLM AI assistant for the Desktop SOLIDWORKS Task Pane: spec extraction, rule verification, and human-reviewed native operations.', cadai, '', 'spacer'],
  ['/solutions/', 'ETO engineering automation solutions', 'Practical Desktop SOLIDWORKS automation for configure-to-order equipment, automated manufacturing drawings, PDM/ERP BOMs, and engineering validation.', solutions],
  ['/security/', 'Security, local-first execution & IP ownership', 'How AutoGenCAD runs strictly on licensed Desktop SOLIDWORKS seats with zero cloud CAD uploads, optional BYO-LLM privacy, and clean Foreground/Background IP ownership.', security],
  ['/docs/', 'Technical documentation', 'Architecture overview, Desktop SOLIDWORKS requirements (.NET 4.8 shim and .NET 10 IPC), illustrative C# recipes, and verification guides.', docs],
  ['/downloads/', 'Release status & deployment model', 'Check native validation status, target Windows Desktop SOLIDWORKS requirements, and deployment pathways for CadKit and CadAI.', downloads],
  ['/pricing/', 'Engagements, pricing & ROI estimator', 'Compare proposed B2B engagement tiers for Automation Blueprint Audits, Turnkey CadKit Systems, annual Runtime Licenses, and Private CadAI pilots, plus estimate ROI.', pricing],
  ['/about/', 'About AutoGenCAD', 'Learn how AutoGenCAD turns recurring mechanical engineering rules and drawing conventions into deterministic, maintainable SOLIDWORKS systems.', about],
  ['/careers/', 'Careers at AutoGenCAD', 'Join AutoGenCAD to build deterministic C#/.NET SOLIDWORKS automation engines, free-space drawing software, and local-first engineering AI.', careers],
  ['/contact/', 'Contact AutoGenCAD', 'Tell the AutoGenCAD engineering team what you need—Automation Blueprint Audits, turnkey CadKit systems, Private CadAI pilots, runtime licensing, or partnerships.', contact],
  ['/roadmap/', 'Development & validation roadmap', 'Follow native SOLIDWORKS validation, Drawing Engine standardization, and commercial rollout milestones for CadKit and CadAI.', roadmap],
  ['/releases/', 'Release notes', 'Track public release status and validation progress for CadKit and CadAI.', releases],
  ['/faq/', 'Frequently asked questions', 'Answers about Desktop SOLIDWORKS compatibility, IP ownership, local-first privacy, DriveWorks comparisons, and engagement structure.', faq],
  ['/privacy/', 'Website privacy', 'Read about AutoGenCAD website data handling, Cloudflare Pages hosting, and external contact channels.', privacy],
  ['/404.html', 'Page not found', 'Navigate back to AutoGenCAD solutions, pricing, and technical documentation.', notFound]
].map(([path, title, description, body, theme, image]) => ({ path, title, description, body, theme, image }));
