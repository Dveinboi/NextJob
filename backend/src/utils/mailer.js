import nodemailer from 'nodemailer';

let transporter = null;

if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Send an email invitation to candidate to apply for a role
 */
export const sendJobInvitationEmail = async ({
  toEmail,
  candidateName,
  recruiterName,
  companyName,
  jobTitle,
  customMessage,
  jobId,
  clientUrl = process.env.CLIENT_URL || 'http://localhost:5173',
}) => {
  const subject = `Exclusive Invitation: Apply for ${jobTitle} at ${companyName}`;
  const jobLink = `${clientUrl}?jobId=${jobId}`;
  
  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; color: #1e293b;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #2563eb; font-size: 24px; margin: 0;">Naukri<span style="color: #0f172a;">Pro</span></h1>
        <p style="font-size: 13px; color: #64748b; margin-top: 4px;">Direct Recruiter Outreach</p>
      </div>

      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
        <h2 style="font-size: 18px; margin: 0 0 8px 0; color: #0f172a;">Hello ${candidateName || 'Candidate'},</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #334155; margin: 0;">
          <strong>${recruiterName || 'A recruiter'}</strong> from <strong>${companyName}</strong> came across your profile and noticed your background is a strong match for an open role on their team.
        </p>
      </div>

      <div style="border-left: 4px solid #2563eb; background: #eff6ff; padding: 16px; border-radius: 8px; margin-bottom: 24px;">
        <p style="font-size: 12px; font-weight: bold; text-transform: uppercase; color: #1d4ed8; margin: 0 0 4px 0;">Role Invitation</p>
        <p style="font-size: 16px; font-weight: 800; color: #1e3a8a; margin: 0 0 4px 0;">${jobTitle}</p>
        <p style="font-size: 13px; color: #3b82f6; margin: 0;">Company: ${companyName}</p>
        ${
          customMessage
            ? `<div style="margin-top: 12px; padding-top: 12px; border-top: 1px dashed #bfdbfe; font-size: 13px; color: #1e293b; font-style: italic;">"${customMessage}"</div>`
            : ''
        }
      </div>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${jobLink}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block;">
          View Opening & Apply Now →
        </a>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 32px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        You received this notification because your profile is registered on NaukriPro.
      </p>
    </div>
  `;

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: `"${companyName} on NaukriPro" <${process.env.SMTP_USER}>`,
        to: toEmail,
        subject,
        html: htmlContent,
      });
      console.log(`[MAILER] Email sent to ${toEmail}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (err) {
      console.error('[MAILER] SMTP send failed:', err.message);
      // Fallback: log preview
      return { success: true, warning: 'SMTP failed, simulated email recorded', error: err.message };
    }
  } else {
    console.log(`[MAILER SIMULATED] Invitation email would be sent to ${toEmail} for ${jobTitle} at ${companyName}`);
    return { success: true, simulated: true };
  }
};
