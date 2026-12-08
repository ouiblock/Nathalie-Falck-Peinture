import { handle } from '@astrojs/cloudflare/handler';

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    return handle(request, env, ctx);
  },

  async queue(batch: MessageBatch<unknown>, _env: Env, _ctx: ExecutionContext): Promise<void> {
    // Phase 3/4: Process webhook events, transactional emails, and artist notifications.
    for (const message of batch.messages) {
      message.ack();
    }
  },

  async scheduled(_controller: ScheduledController, _env: Env, _ctx: ExecutionContext): Promise<void> {
    // Phase 3/4: Hourly cron for transfer reminders (J+3/J+6), expirations (J+7), and 18:00 Europe/Paris digest.
  },
} satisfies ExportedHandler<Env>;
