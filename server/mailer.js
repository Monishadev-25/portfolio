import nodemailer from 'nodemailer';

// One shared transporter for the whole process — nodemailer pools/reuses
// the SMTP connection internally, so we don't want to recreate it per request.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true', // true for port 465, false for 587/25
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Basic HTML escaping so submitted text can't break out of the email markup.
const escapeHtml = (str = '') =>
  str.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

export async function sendContactEmail({ name, email, message }) {
  const adminEmail = process.env.ADMIN_EMAIL;

  return transporter.sendMail({
    from: `"Portfolio Contact Form" <${process.env.SMTP_USER}>`,
    to: adminEmail,
    replyTo: email, // hitting "Reply" in the inbox goes straight to the visitor
    subject: `New portfolio message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    html: `
      <div style="font-family: sans-serif; font-size: 14px; color: #2d2117;">
        <h2 style="margin: 0 0 12px;">New contact form submission</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
      </div>
    `,
  });
}

export async function verifyMailer() {
  await transporter.verify();
}
