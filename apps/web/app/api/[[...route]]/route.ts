import { app as apiApp } from '@ghost/api';
import { Hono } from 'hono';

export const runtime = 'nodejs';

/** The one Hono app, mounted once under /api. No per-endpoint route handlers. */
const app = new Hono();
app.route('/api', apiApp);

const handler = (request: Request) => app.fetch(request);

export const GET = handler;
export const POST = handler;
