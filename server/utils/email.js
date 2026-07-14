const nodemailer = require('nodemailer');

// Create transporter — uses Gmail by default, falls back to Ethereal (test) in dev
const createTransporter = async () => {
  // If Gmail credentials are set, use them
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Use Gmail App Password, not your real password
      },
    });
  }

  // Otherwise create a test account on Ethereal (free, no setup needed)
  const testAccount = await nodemailer.createTestAccount();
  console.log('\n📧 Ethereal test email account created:');
  console.log(`   User: ${testAccount.user}`);
  console.log(`   Pass: ${testAccount.pass}`);
  console.log('   Preview emails at: https://ethereal.email\n');

  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
};

const sendPasswordResetEmail = async (email, name, resetUrl) => {
  try {
    const transporter = await createTransporter();

    const mailOptions = {
      from: `"Shiksha Learning" <${process.env.EMAIL_USER || 'noreply@shiksha.app'}>`,
      to: email,
      subject: '🔑 Reset Your Shiksha Password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin:0;padding:0;background:#f9fafb;font-family:Inter,system-ui,sans-serif;">
          <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
            
            <!-- Header -->
            <div style="background:linear-gradient(135deg,#7c3aed,#ec4899);padding:40px 32px;text-align:center;">
              <div style="font-size:48px;margin-bottom:12px;">🎓</div>
              <h1 style="color:#fff;margin:0;font-size:24px;font-weight:800;">Shiksha Learning</h1>
              <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Stress-Free Learning Platform</p>
            </div>

            <!-- Body -->
            <div style="padding:40px 32px;">
              <h2 style="color:#111827;font-size:20px;font-weight:700;margin:0 0 8px;">Hi ${name}! 👋</h2>
              <p style="color:#6b7280;font-size:15px;line-height:1.6;margin:0 0 24px;">
                We received a request to reset your password. Click the button below to create a new password.
                This link will expire in <strong>1 hour</strong>.
              </p>

              <!-- CTA Button -->
              <div style="text-align:center;margin:32px 0;">
                <a href="${resetUrl}" 
                   style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#ec4899);color:#fff;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:16px;box-shadow:0 4px 12px rgba(124,58,237,0.4);">
                  Reset My Password →
                </a>
              </div>

              <p style="color:#9ca3af;font-size:13px;line-height:1.6;margin:24px 0 0;">
                If you didn't request this, you can safely ignore this email. Your password won't change.
              </p>

              <!-- Fallback link -->
              <div style="margin-top:24px;padding:16px;background:#f3f4f6;border-radius:8px;">
                <p style="color:#6b7280;font-size:12px;margin:0 0 8px;">Or copy this link into your browser:</p>
                <p style="color:#7c3aed;font-size:12px;word-break:break-all;margin:0;">${resetUrl}</p>
              </div>
            </div>

            <!-- Footer -->
            <div style="padding:24px 32px;border-top:1px solid #f3f4f6;text-align:center;">
              <p style="color:#9ca3af;font-size:12px;margin:0;">
                © ${new Date().getFullYear()} Shiksha Learning Platform. Built with ❤️ for learners.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);

    // Log preview URL for Ethereal test emails
    if (nodemailer.getTestMessageUrl(info)) {
      console.log(`\n📧 Preview email at: ${nodemailer.getTestMessageUrl(info)}\n`);
    }

    return { success: true };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendPasswordResetEmail };
