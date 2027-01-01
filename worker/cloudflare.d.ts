// Minimal types for the Cloudflare runtime APIs the Worker uses (no @cloudflare/workers-types dependency).
declare module 'cloudflare:email' {
  export class EmailMessage {
    constructor(from: string, to: string, raw: string | ReadableStream);
  }
}

interface SendEmail {
  send(message: import('cloudflare:email').EmailMessage): Promise<void>;
}

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

interface Ai {
  run(model: string, input: object): Promise<{ choices: { message: { content: string | null } }[] }>;
}

interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}
