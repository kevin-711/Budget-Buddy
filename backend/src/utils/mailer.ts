// backend/utils/mailer.ts
import nodemailer from "nodemailer";

// Initialize reusable transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "your-project-email@gmail.com",
    pass: process.env.EMAIL_PASS || "your-google-app-password",
  },
});

export const sendVerificationEmail = async (to: string, token: string) => {
  const verificationLink = `http://localhost:3000/api/verify?token=${token}`;

  const mailOptions = {
    from: `"Finance Tracker Team" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Please verify your email address",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Welcome to Finance Tracker!</h2>
        <p>Please verify your email address to unlock all features:</p>
        <a href="${verificationLink}" style="display: inline-block; padding: 10px 20px; background-color: #1f2937; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold;">Verify Email</a>
        <p style="margin-top: 20px; font-size: 12px; color: #666;">If you didn't sign up, please ignore this email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Verification email sent to ${to}`);
  } catch (error) {
    // Log error but do not throw to prevent blocking the signup flow
    console.error("Failed to send verification email:", error);
  }
};