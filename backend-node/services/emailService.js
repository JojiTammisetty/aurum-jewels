import nodemailer from 'nodemailer';

const smtpUser = process.env.SMTP_USER || 'jojitammisetty7@gmail.com';
const smtpPass = (process.env.SMTP_PASS || 'caud mwyk mfmz uoqk').replace(/\s+/g, '');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: smtpUser,
    pass: smtpPass,
  },
  connectionTimeout: 15000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

const templates = {
  'verification-otp': (data) => ({
    subject: 'Your Aurum Jewels Verification Code',
    html: `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#0a0a0a;font-family:'Georgia',serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;">
          <tr><td style="padding:40px 20px;text-align:center;background:#1a1a1a;">
            <h1 style="color:#d4af37;font-size:28px;letter-spacing:4px;margin:0;text-transform:uppercase;">Aurum</h1>
            <p style="color:#8a8a8a;font-size:11px;letter-spacing:6px;text-transform:uppercase;margin:4px 0 0;">Jewels</p>
          </td></tr>
          <tr><td style="padding:40px 20px;background:#0a0a0a;">
            <h2 style="color:#faf9f6;font-size:22px;margin:0 0 8px;">Verify Your Email</h2>
            <p style="color:#b0a99a;font-size:15px;line-height:1.7;margin:0 0 24px;">Hello ${data.name}, enter this code to verify your Aurum Jewels account:</p>
            <div style="background:#1a1a1a;border:1px solid #d4af37;padding:24px;text-align:center;margin:0 0 24px;">
              <span style="font-size:36px;letter-spacing:12px;color:#d4af37;font-family:'Courier New',monospace;font-weight:bold;">${data.otp}</span>
            </div>
            <p style="color:#6a645a;font-size:13px;line-height:1.6;">This code expires in 10 minutes. If you did not create this account, please ignore this email.</p>
          </td></tr>
          <tr><td style="padding:20px;text-align:center;background:#1a1a1a;">
            <p style="color:#6a645a;font-size:11px;margin:0;">&copy; 2026 Aurum Jewels. Crafted with passion.</p>
          </td></tr>
        </table>
      </body></html>`,
  }),
  'password-reset': (data) => ({
    subject: 'Reset Your Aurum Jewels Password',
    html: `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#0a0a0a;font-family:'Georgia',serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;">
          <tr><td style="padding:40px 20px;text-align:center;background:#1a1a1a;">
            <h1 style="color:#d4af37;font-size:28px;letter-spacing:4px;margin:0;text-transform:uppercase;">Aurum</h1>
            <p style="color:#8a8a8a;font-size:11px;letter-spacing:6px;text-transform:uppercase;margin:4px 0 0;">Jewels</p>
          </td></tr>
          <tr><td style="padding:40px 20px;background:#0a0a0a;">
            <h2 style="color:#faf9f6;font-size:22px;margin:0 0 8px;">Reset Your Password</h2>
            <p style="color:#b0a99a;font-size:15px;line-height:1.7;margin:0 0 24px;">We received a request to reset your password. Click below to set a new one. This link expires in 1 hour.</p>
            <a href="${data.resetUrl}" style="display:inline-block;padding:14px 36px;background:transparent;border:1px solid #d4af37;color:#d4af37;text-decoration:none;letter-spacing:3px;font-size:12px;text-transform:uppercase;">Reset Password</a>
            <p style="color:#6a645a;font-size:13px;line-height:1.6;margin:24px 0 0;">If you did not request this, please ignore this email.</p>
          </td></tr>
          <tr><td style="padding:20px;text-align:center;background:#1a1a1a;">
            <p style="color:#6a645a;font-size:11px;margin:0;">&copy; 2026 Aurum Jewels. Crafted with passion.</p>
          </td></tr>
        </table>
      </body></html>`,
  }),
  'consultation-confirmation': (data) => ({
    subject: 'Consultation Booking Confirmed – Aurum Jewels',
    html: `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#0a0a0a;font-family:'Georgia',serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;">
          <tr><td style="padding:40px 20px;text-align:center;background:#1a1a1a;">
            <h1 style="color:#d4af37;font-size:28px;letter-spacing:4px;margin:0;text-transform:uppercase;">Aurum</h1>
            <p style="color:#8a8a8a;font-size:11px;letter-spacing:6px;text-transform:uppercase;margin:4px 0 0;">Jewels</p>
          </td></tr>
          <tr><td style="padding:40px 20px;background:#0a0a0a;">
            <h2 style="color:#faf9f6;font-size:22px;margin:0 0 8px;">Consultation Confirmed</h2>
            <p style="color:#b0a99a;font-size:15px;line-height:1.7;margin:0 0 24px;">Hello ${data.name}, your private consultation has been confirmed. We look forward to welcoming you.</p>
            <div style="background:#1a1a1a;border:1px solid #d4af37;padding:24px;margin:0 0 24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:8px 0;"><span style="color:#6a645a;font-size:13px;text-transform:uppercase;letter-spacing:2px;">Type</span></td>
                  <td style="padding:8px 0;text-align:right;"><span style="color:#d4af37;font-size:15px;">${data.type}</span></td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-top:1px solid #333;"><span style="color:#6a645a;font-size:13px;text-transform:uppercase;letter-spacing:2px;">Date</span></td>
                  <td style="padding:8px 0;border-top:1px solid #333;text-align:right;"><span style="color:#d4af37;font-size:15px;">${data.date}</span></td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-top:1px solid #333;"><span style="color:#6a645a;font-size:13px;text-transform:uppercase;letter-spacing:2px;">Time</span></td>
                  <td style="padding:8px 0;border-top:1px solid #333;text-align:right;"><span style="color:#d4af37;font-size:15px;">${data.time}</span></td>
                </tr>
              </table>
            </div>
            <p style="color:#6a645a;font-size:13px;line-height:1.6;">If you need to reschedule, please contact us at least 24 hours in advance.</p>
          </td></tr>
          <tr><td style="padding:20px;text-align:center;background:#1a1a1a;">
            <p style="color:#6a645a;font-size:11px;margin:0;">&copy; 2026 Aurum Jewels. Crafted with passion.</p>
          </td></tr>
        </table>
      </body></html>`,
  }),
  'order-confirmation': (data) => ({
    subject: 'Order Confirmed – Aurum Jewels',
    html: `
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#0a0a0a;font-family:'Georgia',serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;">
          <tr><td style="padding:40px 20px;text-align:center;background:#1a1a1a;">
            <h1 style="color:#d4af37;font-size:28px;letter-spacing:4px;margin:0;text-transform:uppercase;">Aurum</h1>
            <p style="color:#8a8a8a;font-size:11px;letter-spacing:6px;text-transform:uppercase;margin:4px 0 0;">Jewels</p>
          </td></tr>
          <tr><td style="padding:40px 20px;background:#0a0a0a;">
            <h2 style="color:#faf9f6;font-size:22px;margin:0 0 8px;">Order Confirmed</h2>
            <p style="color:#b0a99a;font-size:15px;line-height:1.7;margin:0 0 24px;">Hello ${data.name}, thank you for your order. We are preparing your pieces with the utmost care.</p>
            <div style="background:#1a1a1a;border:1px solid #d4af37;padding:24px;margin:0 0 24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:8px 0;"><span style="color:#6a645a;font-size:13px;text-transform:uppercase;letter-spacing:2px;">Order ID</span></td>
                  <td style="padding:8px 0;text-align:right;"><span style="color:#d4af37;font-size:15px;">#${data.orderId}</span></td>
                </tr>
                ${data.items ? `<tr><td style="padding:8px 0;border-top:1px solid #333;" colspan="2"><span style="color:#6a645a;font-size:13px;text-transform:uppercase;letter-spacing:2px;">Items</span></td></tr>
                ${data.items.map(item => `<tr>
                  <td style="padding:4px 8px;"><span style="color:#b0a99a;font-size:14px;">${item.name} &times; ${item.quantity}</span></td>
                  <td style="padding:4px 8px;text-align:right;"><span style="color:#d4af37;font-size:14px;">₹${Number(item.price).toLocaleString('en-IN')}</span></td>
                </tr>`).join('')}` : ''}
                <tr>
                  <td style="padding:12px 0;border-top:1px solid #333;"><span style="color:#6a645a;font-size:13px;text-transform:uppercase;letter-spacing:2px;">Total</span></td>
                  <td style="padding:12px 0;border-top:1px solid #333;text-align:right;"><span style="color:#d4af37;font-size:18px;font-weight:bold;">₹${Number(data.total).toLocaleString('en-IN')}</span></td>
                </tr>
              </table>
            </div>
            <p style="color:#6a645a;font-size:13px;line-height:1.6;">You will receive a shipping notification once your order is dispatched.</p>
          </td></tr>
          <tr><td style="padding:20px;text-align:center;background:#1a1a1a;">
            <p style="color:#6a645a;font-size:11px;margin:0;">&copy; 2026 Aurum Jewels. Crafted with passion.</p>
          </td></tr>
        </table>
      </body></html>`,
  }),
};

export const sendEmail = async ({ to, subject, template, data }) => {
  const tpl = templates[template];
  if (!tpl) throw new Error(`Unknown template: ${template}`);

  const { subject: emailSubject, html } = tpl(data);

  // Always log OTP to console for development
  if (template === 'verification-otp' && data.otp) {
    console.log('');
    console.log('========================================');
    console.log(`  AURUM JEWELS - VERIFICATION CODE`);
    console.log(`  Email: ${to}`);
    console.log(`  OTP:   ${data.otp}`);
    console.log('========================================');
    console.log('');
  }

  if (!smtpUser || !smtpPass) {
    console.log(`[Email] SMTP not configured. Would send to ${to}: ${emailSubject}`);
    return { success: true, delivered: false };
  }

  try {
    await transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'Aurum Jewels'}" <${process.env.FROM_EMAIL || 'noreply@aurumjewels.com'}>`,
      to,
      subject: emailSubject,
      html,
    });
    console.log(`[Email] Sent to ${to}: ${emailSubject}`);
    return { success: true, delivered: true };
  } catch (err) {
    console.error(`[Email] FAILED to send to ${to}: ${err.message}`);
    console.log(`[Email] OTP was logged above as fallback.`);
    return { success: true, delivered: false };
  }
};
