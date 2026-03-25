const nodemailer = require('nodemailer');

const createTransport = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

const sendWelcomeEmail = async (to, username) => {
  const transporter = createTransport();
  await transporter.sendMail({
    from: `"QuizMaster" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Welcome to QuizMaster!',
    html: `<h2>Hi ${username},</h2><p>Thanks for joining QuizMaster. Start quizzing!</p>`,
  });
};

const sendPasswordResetEmail = async (to, resetUrl) => {
  const transporter = createTransport();
  await transporter.sendMail({
    from: `"QuizMaster" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Password Reset Request',
    html: `<p>Reset your password: <a href="${resetUrl}">${resetUrl}</a></p><p>Expires in 1 hour.</p>`,
  });
};

module.exports = { sendWelcomeEmail, sendPasswordResetEmail };
