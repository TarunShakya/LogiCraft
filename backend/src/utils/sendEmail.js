import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendResetEmail = async (to, resetLink) => {
  await transporter.sendMail({
    from: `"LogiCraft" <${process.env.EMAIL_USER}>`,
    to,
    subject: "LogiCraft - Reset Your Password",
    html: `
      <div style="font-family:Arial;max-width:500px;margin:auto;padding:20px;border:1px solid #eee;border-radius:12px;">
        <h2 style="color:#2563EB;">LogiCraft - Password Reset</h2>
        <p>Neeche wale button pe click karke naya password set karo.</p>
        <p style="color:#EF4444;font-size:13px;">Ye link sirf 1 ghante ke liye valid hai.</p>
        <a href="${resetLink}" style="display:inline-block;background:#2563EB;color:white;padding:12px 24px;text-decoration:none;border-radius:8px;font-weight:bold;">Reset Password</a>
        <p style="margin-top:16px;font-size:12px;color:#64748B;">Button kaam na kare toh ye link copy karo:<br/>${resetLink}</p>
      </div>
    `,
  });
};