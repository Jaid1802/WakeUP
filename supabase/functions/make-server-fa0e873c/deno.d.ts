// Type declarations for Deno runtime modules used by Supabase Edge Functions.
// These suppress IDE errors — the actual modules are resolved by Deno at runtime.

declare module "npm:hono" {
  export class Hono {
    use(path: string, ...handlers: any[]): void;
    get(path: string, handler: (c: any) => any): void;
    post(path: string, handler: (c: any) => any): void;
    put(path: string, handler: (c: any) => any): void;
    delete(path: string, handler: (c: any) => any): void;
    fetch: (request: Request) => Promise<Response>;
  }
}

declare module "npm:hono/cors" {
  export function cors(options?: {
    origin?: string | string[];
    allowHeaders?: string[];
    allowMethods?: string[];
    exposeHeaders?: string[];
    maxAge?: number;
    credentials?: boolean;
  }): any;
}

declare module "npm:hono/logger" {
  export function logger(fn?: (...args: any[]) => void): any;
}

declare module "npm:@supabase/supabase-js@2" {
  export function createClient(url: string, key: string, options?: any): any;
}

declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve(handler: (request: Request) => Promise<Response> | Response): void;
};
