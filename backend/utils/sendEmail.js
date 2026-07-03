import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  const isSmtpConfigured = 
    process.env.SMTP_USER && 
    process.env.SMTP_USER.trim() !== '' && 
    process.env.SMTP_PASS && 
    process.env.SMTP_PASS.trim() !== '';

  if (!isSmtpConfigured) {
    console.log('\n======================================================');
    console.log(`[SMTP DEV FALLBACK] OTP code for ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`OTP Code: ${options.otp}`);
    console.log('======================================================\n');
    return { success: true, mode: 'console' };
  }

  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587'),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  // Define email options
  const mailOptions = {
    from: process.env.SMTP_FROM || '"Employee Leave Management" <noreply@leavemanagement.com>',
    to: options.email,
    subject: options.subject,
    html: options.html || `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
        <h2 style="color: #0284c7;">Employee Leave Management</h2>
        <p>Hello,</p>
        <p>You requested an OTP for login verification. Please find your 6-digit OTP below:</p>
        <div style="font-size: 24px; font-weight: bold; letter-spacing: 4px; padding: 15px; background-color: #f0f9ff; color: #0369a1; text-align: center; margin: 20px 0; border-radius: 4px; border: 1px dashed #bae6fd;">
          ${options.otp}
        </div>
        <p>This OTP is valid for 5 minutes. If you did not request this, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 25px 0;" />
        <p style="font-size: 11px; color: #888;">This is an automated message. Please do not reply directly to this email.</p>
      </div>
    `,
  };

  // Send mail
  await transporter.sendMail(mailOptions);
  return { success: true, mode: 'smtp' };
};

export default sendEmail;
