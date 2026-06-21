/* eslint-disable */
/**
 * Generated `api` utility.
 * THIS CODE IS GENERATED AUTOMATICALLY by `convex dev`; overwritten on first run.
 */
import type { ApiFromModules, FilterApi, FunctionReference } from 'convex/server';
import type * as generate from '../generate.js';
import type * as neighborhoods from '../neighborhoods.js';
import type * as routes from '../routes.js';
import type * as seed from '../seed.js';

declare const fullApi: ApiFromModules<{
  generate: typeof generate;
  neighborhoods: typeof neighborhoods;
  routes: typeof routes;
  seed: typeof seed;
}>;

export declare const api: FilterApi<typeof fullApi, FunctionReference<any, 'public'>>;
export declare const internal: FilterApi<typeof fullApi, FunctionReference<any, 'internal'>>;
