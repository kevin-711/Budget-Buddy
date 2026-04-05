import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: Number(process.env.MAIL_PORT) === 465, 
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export const sendVerificationEmail = async (email: string, token: string, fullName: string) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/api/verify/${token}`; 

  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: email,
    subject: "Verify your FinMind account",
    html: `<h1>Hello ${fullName}</h1><p>Click <a href="${verificationUrl}">here</a> to verify.</p>`
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Email error:", error);
    return false;
  }
};