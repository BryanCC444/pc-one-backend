const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: process.env.MAIL_SECURE === 'true', // true para 465, false para 587
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

async function sendMail(to, subject, text) {
  try {
    const info = await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to,
      subject,
      text
    });
    console.log("✅ Correo enviado:", info.messageId);
  } catch (error) {
    console.error("❌ Error enviando correo:", error);
  }
}

module.exports = { sendMail };
