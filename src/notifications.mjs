import nodemailer from 'nodemailer';
import { config } from './config.mjs';
import { claimDueNotification, notificationResult, settings } from './db.mjs';

const transport = config.smtp ? nodemailer.createTransport({
  ...config.smtp,
  connectionTimeout: 12000,
  greetingTimeout: 12000,
  socketTimeout: 18000,
  disableFileAccess: true,
  disableUrlAccess: true,
}) : null;
let working = false;

export async function deliverNotifications() {
  if (!transport || working) return;
  working = true;
  try {
    for (let count = 0; count < 12; count += 1) {
      const job = claimDueNotification();
      if (!job) break;
      let sent = false;
      try {
        const response = await transport.sendMail({
          from: config.smtp.from,
          to: settings().notificationEmail,
          subject: 'New ESSC website inquiry',
          text: 'A new inquiry is available in your ESSC admin dashboard.\n\n' +
            config.baseUrl + '/admin/inquiries/' + job.inquiry_id,
          messageId: '<essc-' + job.inquiry_id + '@' + new URL(config.baseUrl).hostname + '>',
        });
        sent = response.accepted.length === 1;
      } catch (error) {
        console.error('ESSC inquiry notification will retry.', error.code || 'SMTP error');
      }
      notificationResult(job.inquiry_id, job.attempts, sent);
    }
  } finally {
    working = false;
  }
}

