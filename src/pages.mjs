import { demoPage, home } from './home.mjs';
import { cadai, cadkit } from './products.mjs';
import { about, contact, docs, downloads, faq, notFound, privacy, releases, roadmap, solutions } from './resources.mjs';
import { pricing } from './pricing.mjs';

export const pages = [
  ['/', 'Engineering automation for native CAD', 'AutoGenCAD develops CadAI for AI-assisted CAD and CadKit for repeatable engineering automation using native SOLIDWORKS workflows.', home],
  ['/demo/', 'Interactive product demos', 'Watch and try CadAI modeling and revision review, plus CadKit part parameters, spacer assemblies, and section drawings.', demoPage],
  ['/cadai/', 'CadAI', 'Explore CadAI, an AI-assisted native SOLIDWORKS workflow tool in development, and try the interactive workflow simulation.', cadai, '', 'spacer'],
  ['/cadkit/', 'CadKit', 'Explore CadKit, a standalone C#/.NET engineering automation SDK for native SOLIDWORKS workflows, and try the parametric workbench.', cadkit, 'theme-kit', 'drawing'],
  ['/solutions/', 'Engineering automation solutions', 'Explore practical workflows for CAD automation, parametric configuration, drawings, verification and CAD integration.', solutions],
  ['/docs/', 'Technical documentation', 'Technical architecture, target requirements, examples and verification guides for CadAI and CadKit.', docs],
  ['/downloads/', 'Downloads and release status', 'Check release status and target platform requirements for CadAI and CadKit.', downloads],
  ['/pricing/', 'Pricing and licensing', 'Compare proposed USD prices and licensing scope for CadAI Solo, CadKit Developer, CadAI Team and Enterprise.', pricing],
  ['/about/', 'About AutoGenCAD', 'Learn how AutoGenCAD approaches native CAD automation, AI assistance, reusable engineering rules and verification.', about],
  ['/contact/', 'Contact AutoGenCAD', 'Contact AutoGenCAD for early access, licensing, technical questions, enterprise integration or collaboration.', contact],
  ['/roadmap/', 'Development roadmap', 'Follow the development, validation and distribution priorities for CadAI and CadKit.', roadmap],
  ['/releases/', 'Release notes', 'Find the public release history and current availability of CadAI and CadKit.', releases],
  ['/faq/', 'Frequently asked questions', 'Answers about SOLIDWORKS compatibility, product availability, simulations and licensing.', faq],
  ['/privacy/', 'Website privacy', 'Read about AutoGenCAD website data handling, hosting and external contact channels.', privacy],
  ['/404.html', 'Page not found', 'Navigate back to AutoGenCAD products and documentation.', notFound]
].map(([path, title, description, body, theme, image]) => ({ path, title, description, body, theme, image }));
