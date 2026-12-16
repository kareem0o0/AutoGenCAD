// Cloudflare Pages entry: every request goes to the CadAI API code in src/.
import worker from '../src/index.js';

export const onRequest = context => worker.fetch(context.request, context.env);
