export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  template: string;
  replyTo?: string;
  bcc?: string | string[];
}

export interface SendMailResult {
  provider: string;
  providerId?: string;
  status: 'sent' | 'failed' | 'skipped';
  error?: string;
}

export interface MailProvider {
  send(input: SendMailInput): Promise<SendMailResult>;
}
