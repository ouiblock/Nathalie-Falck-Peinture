/// <reference path="../worker-configuration.d.ts" />
/// <reference types="astro/client" />

import type { AccessIdentity } from './lib/security/access';

declare global {
  interface Env {
    RESEND_API_KEY?: string;
    ARTIST_EMAIL?: string;
    MAIL_BCC?: string;
    CF_ACCESS_TEAM_DOMAIN?: string;
    CF_ACCESS_AUD?: string;
    DEV_ADMIN_BYPASS?: string;
    GEMINI_API_KEY?: string;
    GEMINI_MODEL?: string;
    GOOGLE_CLOUD_PROJECT?: string;
    MEDIA?: R2Bucket;
  }

  namespace Cloudflare {
    interface Env {
      RESEND_API_KEY?: string;
      ARTIST_EMAIL?: string;
      CF_ACCESS_TEAM_DOMAIN?: string;
      CF_ACCESS_AUD?: string;
      DEV_ADMIN_BYPASS?: string;
      GEMINI_API_KEY?: string;
      GEMINI_MODEL?: string;
      GOOGLE_CLOUD_PROJECT?: string;
      MEDIA?: R2Bucket;
    }
  }

  namespace App {
    interface Locals {
      admin?: AccessIdentity;
    }
  }
}

export {};
