const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  let transporter;

  // Check if SMTP environment variables are set
  if (
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.SMTP_USER !== 'your_smtp_username'
  ) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Dynamic Ethereal test account fallback
    console.log('Generating Ethereal SMTP test account...');
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log('Ethereal SMTP test account created.');
    } catch (err) {
      console.error('Failed to create Ethereal SMTP account. Falling back to console logger.', err.message);
      // Dummy transporter fallback to prevent server crashing
      console.log(`\n--- DUMMY EMAIL DISPATCH ---\nTo: ${options.email}\nSubject: ${options.subject}\nMessage: ${options.message}\n----------------------------\n`);
      return;
    }
  }

  const message = {
    from: `${process.env.FROM_NAME || 'Modern E-Commerce'} <${process.env.EMAIL_FROM || 'noreply@modern-ecommerce.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || `<p>${options.message}</p>`,
  };

  const info = await transporter.sendMail(message);

  console.log(`Message sent: ${info.messageId}`);
  
  // Log Ethereal preview link if using Ethereal
  if (nodemailer.getTestMessageUrl(info)) {
    console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
  }
};

module.exports = sendEmail;
