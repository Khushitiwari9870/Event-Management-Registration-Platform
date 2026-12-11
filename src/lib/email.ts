import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const FROM_ADDRESS = process.env.RESEND_FROM ?? "Eventra <onboarding@resend.dev>";

type RegistrationEmailInput = {
  to: string;
  participantName: string;
  eventName: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  ticketName: string;
  registrationCode: string;
  confirmationUrl: string;
};

function registrationEmailHtml(input: RegistrationEmailInput) {
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background-color:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
      <div style="background-color:#111827;border-radius:16px 16px 0 0;padding:28px 32px;">
        <span style="color:#ffffff;font-size:20px;font-weight:bold;">Eventra</span>
        <p style="color:#a5b4fc;margin:8px 0 0;font-size:13px;">Event Management and Registration</p>
      </div>
      <div style="background-color:#ffffff;border-radius:0 0 16px 16px;padding:32px;border:1px solid #e2e8f0;border-top:none;">
        <h1 style="margin:0 0 8px;font-size:22px;color:#172033;">You are registered!</h1>
        <p style="margin:0 0 24px;color:#64748b;font-size:14px;">Hi ${input.participantName}, your registration for <strong style="color:#172033;">${input.eventName}</strong> is confirmed.</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:10px 12px;background-color:#f8fafc;border:1px solid #e2e8f0;color:#64748b;width:40%;">Date</td>
            <td style="padding:10px 12px;border:1px solid #e2e8f0;color:#172033;">${input.eventDate}</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;background-color:#f8fafc;border:1px solid #e2e8f0;color:#64748b;">Time</td>
            <td style="padding:10px 12px;border:1px solid #e2e8f0;color:#172033;">${input.eventTime}</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;background-color:#f8fafc;border:1px solid #e2e8f0;color:#64748b;">Venue</td>
            <td style="padding:10px 12px;border:1px solid #e2e8f0;color:#172033;">${input.venue}</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;background-color:#f8fafc;border:1px solid #e2e8f0;color:#64748b;">Ticket</td>
            <td style="padding:10px 12px;border:1px solid #e2e8f0;color:#172033;">${input.ticketName}</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;background-color:#f8fafc;border:1px solid #e2e8f0;color:#64748b;">Registration ID</td>
            <td style="padding:10px 12px;border:1px solid #e2e8f0;color:#4f46e5;font-weight:bold;">${input.registrationCode}</td>
          </tr>
        </table>
        <p style="margin:24px 0 0;font-size:13px;color:#64748b;">Show this registration ID or the QR code on your ticket page at the venue.</p>
        <a href="${input.confirmationUrl}" style="display:inline-block;margin-top:20px;background-color:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-size:14px;font-weight:bold;">View my ticket</a>
        <p style="margin:28px 0 0;font-size:12px;color:#94a3b8;">If you did not register for this event, you can ignore this email.</p>
      </div>
    </div>
  </body>
</html>`;
}

export async function sendRegistrationEmail(input: RegistrationEmailInput) {
  if (!resend) return false;
  try {
    const result = await resend.emails.send({
      from: FROM_ADDRESS,
      to: input.to,
      subject: `Registration confirmed: ${input.eventName}`,
      html: registrationEmailHtml(input),
    });
    return result.data ? true : false;
  } catch {
    return false;
  }
}

export async function sendTestEmail(to: string) {
  if (!resend) return { ok: false, message: "RESEND_API_KEY is not configured" };
  try {
    const result = await resend.emails.send({
      from: FROM_ADDRESS,
      to,
      subject: "Eventra email integration test",
      text: "This is a test email from Eventra. If you received this, the Resend integration works.",
    });
    return result.data
      ? { ok: true, message: `Test email queued with id ${result.data.id}` }
      : { ok: false, message: result.error?.message ?? "Email was rejected" };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Unknown error" };
  }
}
