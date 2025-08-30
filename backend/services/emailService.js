const nodemailer = require('nodemailer');
const crypto = require('crypto');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    
    // Verify connection configuration
    this.transporter.verify((error, success) => {
      if (error) {
        console.error('❌ Email service configuration error:', error);
      } else {
        console.log('✅ Email service ready');
      }
    });
  }

  // Generate 6-digit OTP
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Generate secure reset token
  generateResetToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Send email verification OTP
  async sendVerificationOTP(email, name, otp) {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: '🔐 Verify Your MentorMe Account',
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #3b82f6; margin: 0;">MentorMe</h1>
            <p style="color: #6b7280; margin: 5px 0;">Connecting Mentors & Mentees</p>
          </div>
          
          <div style="background: #f8fafc; padding: 30px; border-radius: 10px; text-align: center;">
            <h2 style="color: #1f2937; margin-bottom: 20px;">Welcome, ${name}! 🎉</h2>
            <p style="color: #4b5563; margin-bottom: 30px;">
              Thank you for joining MentorMe. Please verify your email address to activate your account.
            </p>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="color: #6b7280; margin-bottom: 10px; font-size: 14px;">Your verification code is:</p>
              <div style="font-size: 32px; font-weight: bold; color: #3b82f6; letter-spacing: 5px; margin: 10px 0;">
                ${otp}
              </div>
              <p style="color: #ef4444; font-size: 12px; margin-top: 15px;">
                ⏰ This code expires in 10 minutes
              </p>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
              If you didn't create an account with MentorMe, please ignore this email.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #9ca3af; font-size: 12px;">
            <p>© 2024 MentorMe. All rights reserved.</p>
            <p>This is an automated message, please do not reply.</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Verification OTP sent to ${email}`);
      return true;
    } catch (error) {
      console.error('❌ Error sending verification OTP:', error);
      throw new Error('Failed to send verification email');
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(email, name, resetToken) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: '🔑 Reset Your MentorMe Password',
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #3b82f6; margin: 0;">MentorMe</h1>
            <p style="color: #6b7280; margin: 5px 0;">Connecting Mentors & Mentees</p>
          </div>
          
          <div style="background: #f8fafc; padding: 30px; border-radius: 10px;">
            <h2 style="color: #1f2937; margin-bottom: 20px;">Password Reset Request 🔐</h2>
            <p style="color: #4b5563; margin-bottom: 20px;">
              Hi ${name},
            </p>
            <p style="color: #4b5563; margin-bottom: 20px;">
              We received a request to reset your password for your MentorMe account. 
              If you made this request, click the button below to reset your password:
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; 
                        border-radius: 8px; font-weight: bold; display: inline-block;">
                Reset My Password
              </a>
            </div>
            
            <div style="background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="color: #dc2626; margin: 0; font-size: 14px;">
                ⚠️ <strong>Security Notice:</strong> This link expires in 1 hour for your security.
              </p>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
              If the button doesn't work, copy and paste this link into your browser:
            </p>
            <p style="color: #3b82f6; font-size: 12px; word-break: break-all; background: #f1f5f9; padding: 10px; border-radius: 4px;">
              ${resetUrl}
            </p>
            
            <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
              If you didn't request a password reset, please ignore this email. Your password will remain unchanged.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #9ca3af; font-size: 12px;">
            <p>© 2024 MentorMe. All rights reserved.</p>
            <p>This is an automated message, please do not reply.</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Password reset email sent to ${email}`);
      return true;
    } catch (error) {
      console.error('❌ Error sending password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  // Send welcome email after successful verification
  async sendWelcomeEmail(email, name, role) {
    const dashboardUrl = role === 'mentor' 
      ? `${process.env.FRONTEND_URL}/mentor-dashboard`
      : `${process.env.FRONTEND_URL}/mentee-dashboard`;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: `🎉 Welcome to MentorMe, ${name}!`,
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #3b82f6; margin: 0;">MentorMe</h1>
            <p style="color: #6b7280; margin: 5px 0;">Connecting Mentors & Mentees</p>
          </div>
          
          <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); padding: 40px; border-radius: 10px; text-align: center; color: white;">
            <h1 style="margin: 0 0 10px 0;">🎉 Welcome to MentorMe!</h1>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">
              Your account has been successfully verified
            </p>
          </div>
          
          <div style="padding: 30px 0;">
            <h2 style="color: #1f2937;">Hi ${name},</h2>
            <p style="color: #4b5563; line-height: 1.6;">
              Congratulations! Your email has been verified and your MentorMe account is now active. 
              ${role === 'mentor' 
                ? 'As a mentor, you can now start connecting with mentees and share your expertise.' 
                : 'As a mentee, you can now find mentors and accelerate your learning journey.'}
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${dashboardUrl}" 
                 style="background: #10b981; color: white; padding: 15px 30px; text-decoration: none; 
                        border-radius: 8px; font-weight: bold; display: inline-block;">
                Go to My Dashboard
              </a>
            </div>
            
            <div style="background: #f0f9ff; border: 1px solid #bae6fd; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #0c4a6e; margin-top: 0;">What's next?</h3>
              <ul style="color: #0369a1; margin: 0; padding-left: 20px;">
                ${role === 'mentor' 
                  ? `<li>Complete your mentor profile</li>
                     <li>Set your availability and rates</li>
                     <li>Start receiving mentee requests</li>
                     <li>Schedule your first mentoring session</li>`
                  : `<li>Browse our mentor directory</li>
                     <li>Complete your learning profile</li>
                     <li>Book your first mentoring session</li>
                     <li>Set your learning goals</li>`
                }
              </ul>
            </div>
            
            <p style="color: #6b7280; font-size: 14px;">
              If you have any questions, feel free to reach out to our support team. 
              We're here to help you make the most of your MentorMe experience!
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; color: #9ca3af; font-size: 12px;">
            <p>© 2024 MentorMe. All rights reserved.</p>
            <p>Follow us on social media for tips and updates!</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Welcome email sent to ${email}`);
      return true;
    } catch (error) {
      console.error('❌ Error sending welcome email:', error);
      // Don't throw error for welcome email failure
      return false;
    }
  }
}

module.exports = new EmailService();
