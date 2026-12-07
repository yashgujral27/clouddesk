import nodemailer from "nodemailer";

export async function sendPasswordResetOtp(email: string, otp: string) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const username = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.MAIL_FROM;

  if (!host || !port || !username || !password || !from) {
    throw new Error("SMTP email settings are missing.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user: username, pass: password },
  });

  await transporter.sendMail({
    from,
    to: email,
    subject: "Your CloudDesk password reset code",
    text: `Your password reset code is ${otp}. It expires in 5 minutes. If you did not request this, you can ignore this email.`,
    html: `<p>Your CloudDesk password reset code is:</p><p style="font-size:24px;font-weight:700;letter-spacing:6px">${otp}</p><p>This code expires in 5 minutes. If you did not request this, you can ignore this email.</p>`,
  });
}
