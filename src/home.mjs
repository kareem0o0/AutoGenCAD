import { cta, icon, intro, link, textLink } from './components.mjs';
import { geometryDemo } from './demos.mjs';
import { film, studio } from './studio.mjs';
import { labSection, productComparison } from './labs.mjs';
import { scenarios } from './capabilities.mjs';

export const home = `
<section class="home-lead"><div class="wrap">
  <div class="home-head">
    <div class="home-title">
      <p class="kicker"><span class="status-dot"></span> CAD automation for engineering teams</p>
      <h1>Put design intent<br>to work<span>.</span></h1>
    </div>
    <div class="home-context">
      <p class="lead">Describe a part in CadAI. Turn recurring design rules into reusable C# with CadKit. Both are built around native SOLIDWORKS workflows.</p>
      <div class="actions">${link('/demo/', 'See the demos', 'primary', 'play')}${link('/contact/#early-access', 'Request early access', 'plain')}</div>
    </div>
  </div>
  ${studio('home-studio', { hero: true })}
  <div class="home-studio-caption"><span>Try a modeling task above.</span><a href="/cadai/">Explore CadAI ${icon('arrow')}</a></div>
</div></section>

<section class="feature-section" id="products"><div class="wrap">
  <div class="editorial-head"><p class="kicker">The products</p><h2>Ask for a part.<br>Or define how it’s built.</h2></div>
  <article class="product-story">
    <div class="story-copy"><p class="product-name">${icon('ai')} CadAI</p><h3>Describe the task. Review the plan.</h3><p>Start with dimensions and constraints in plain language. CadAI proposes a sequence of native operations so you can review how the part will be modeled.</p>${textLink('/cadai/', 'Explore CadAI')}</div>
    ${film('cadai')}
  </article>
  <article class="product-story reversed">
    <div class="story-copy"><p class="product-name">${icon('layers')} CadKit</p><h3>Build the workflow once.</h3><p>Write the rules for a family of parts, assemblies, or drawings in C#. Use the same operations for every valid parameter set.</p>${textLink('/cadkit/','Explore CadKit')}</div>
    ${film('cadkit')}
  </article>
</div></section>

<section class="comparison-strip" id="compare"><div class="wrap">
  <div><p class="kicker">Choose your workflow</p><h2>Different inputs.<br>Native CAD.</h2></div>
  <article><p class="product-name">CadAI</p><h3>Start with a request.</h3><p>For engineers working through a design or inspection task. Review proposed operations and their results.</p>${textLink('/cadai/','Meet CadAI')}</article>
  <article><p class="product-name">CadKit</p><h3>Start with rules.</h3><p>For developers building the same kind of part, assembly, or drawing repeatedly. Control the parameters in C#.</p>${textLink('/cadkit/','Meet CadKit')}</article>
</div></section>

${scenarios}
${productComparison()}

<section class="solution-strip"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Where to start</p><h2>What do you make<br>over and over?</h2></div>
  <div class="solution-rows">
    ${[['01','Configure part families','Start with a rule-driven mounting plate or spacer, then generate the sizes you need.','/solutions/#configuration'],
        ['02','Automate component placement','Reuse references and mating rules across repeated assemblies.','/solutions/#assemblies'],
        ['03','Standardize manufacturing drawings','Apply the same view, dimension and export rules to each approved variant.','/solutions/#drawings']].map(([num,title,copy,url]) => `<a href="${url}"><span>${num}</span><div><h3>${title}</h3><p>${copy}</p></div>${icon('arrow')}</a>`).join('')}
  </div>
</div></section>
${cta('What would you automate first?', 'Tell us what you model today, where the repetition is, and how you know the result is right.')}
`;

export const demoPage = `
${intro('Demo library', 'See a part take shape.', 'Watch guided workflows, then try modeling, revision review, part configuration, and assembly and drawing automation. The demos run in your browser.')}
<div class="wrap actions lab-jump">${link('#try-cadai','Model with CadAI')}${link('#demo-hole-revision','Review a revision')}${link('#try-cadkit','Configure a part')}${link('#demo-spacer-stack','Build a spacer stack')}</div>
<section class="band film-library"><div class="wrap two-grid">${film('cadai')}${film('cadkit')}${film('cadai-revision')}${film('cadkit-stack')}</div></section>
<section class="band" id="try-cadai"><div class="wrap"><div class="section-head"><p class="kicker">CadAI</p><h2>Start with a design request.</h2><p class="section-copy">Choose a task, review the operations, and inspect the model preview.</p></div>${studio('demo-studio')}</div></section>
${labSection('revision', { demoPage: true })}
<section class="band" id="try-cadkit"><div class="wrap"><div class="section-head"><p class="kicker">CadKit</p><h2>Work from parameters.</h2><p class="section-copy">Change three dimensions to update the drawing and copy the corresponding C# recipe.</p></div>${geometryDemo('demo-spacer')}</div></section>
${labSection('stack', { demoPage: true })}
${cta()}`;
