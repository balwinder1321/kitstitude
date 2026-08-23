import nodemailer from 'nodemailer';
import { config } from '../config/index.js';

let transporter: nodemailer.Transporter | null = null;

async function getTransporter(): Promise<nodemailer.Transporter> {
  if (transporter) return transporter;

  if (config.nodeEnv === 'development' && !config.smtp.user) {
    try {
      // Create Ethereal test account for development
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
      console.log(`[EMAIL] Using Ethereal test account: ${testAccount.user}`);
      console.log(`[EMAIL] View sent emails at: https://ethereal.email`);
    } catch (err) {
      console.warn('[EMAIL] Ethereal account creation failed, using stub transporter:', err);
      transporter = nodemailer.createTransport({
        jsonTransport: true,
      });
    }
  } else {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });
  }

  return transporter;
}

// ============================================
// 1. ADMIN NOTIFICATION: NEW ACTIVATION REQUEST
// ============================================
export async function sendActivationRequestNotification(
  adminEmail: string,
  request: {
    studentName: string;
    rollNumber: string;
    email: string;
    branch?: string | null;
    year?: number | null;
    requestedAt?: Date;
  }
): Promise<boolean> {
  try {
    const transport = await getTransporter();
    const reviewUrl = `${config.frontendUrl}/admin/activation-requests`;
    const reqDate = (request.requestedAt || new Date()).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const info = await transport.sendMail({
      from: config.smtp.from,
      to: adminEmail,
      subject: `New KITSitude Student Activation Request: ${request.rollNumber}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #E5E9E4; border-radius: 16px; overflow: hidden;">
          <div style="background: #3D5A2B; padding: 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">KITStitude Admin Console</h1>
            <p style="margin: 4px 0 0; font-size: 13px; color: #DFE8D9;">Kamala Institute of Technology and Science</p>
          </div>
          <div style="padding: 32px 28px;">
            <span style="display: inline-block; padding: 4px 10px; background: #EEF3EA; color: #2E4420; border: 1px solid #DFE8D9; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase;">
              New Verification Request
            </span>
            <h2 style="color: #172018; margin: 12px 0 6px; font-size: 20px; font-weight: 800;">
              Student Portal Activation Request
            </h2>
            <p style="color: #69716A; font-size: 14px; line-height: 1.5; margin: 0 0 20px;">
              A student has submitted an account activation request on the official portal. Please review and verify the institutional credentials below.
            </p>

            <div style="background: #F7F8F5; border: 1px solid #E5E9E4; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
              <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
                <tr>
                  <td style="color: #69716A; padding: 6px 0; width: 140px; font-weight: 600;">Student Name:</td>
                  <td style="color: #172018; padding: 6px 0; font-weight: 700;">${request.studentName}</td>
                </tr>
                <tr>
                  <td style="color: #69716A; padding: 6px 0; font-weight: 600;">Roll Number:</td>
                  <td style="color: #172018; padding: 6px 0; font-family: monospace; font-weight: 700;">${request.rollNumber}</td>
                </tr>
                <tr>
                  <td style="color: #69716A; padding: 6px 0; font-weight: 600;">Official Email:</td>
                  <td style="color: #172018; padding: 6px 0;">${request.email}</td>
                </tr>
                ${request.branch ? `
                <tr>
                  <td style="color: #69716A; padding: 6px 0; font-weight: 600;">Department & Year:</td>
                  <td style="color: #172018; padding: 6px 0;">${request.branch} • Year ${request.year || 1}</td>
                </tr>
                ` : ''}
                <tr>
                  <td style="color: #69716A; padding: 6px 0; font-weight: 600;">Requested At:</td>
                  <td style="color: #172018; padding: 6px 0;">${reqDate}</td>
                </tr>
              </table>
            </div>

            <div style="text-align: center; margin: 28px 0;">
              <a href="${reviewUrl}" style="background: #3D5A2B; color: white; padding: 14px 32px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">
                Review Activation Request →
              </a>
            </div>

            <p style="color: #69716A; font-size: 12px; line-height: 1.5; margin: 0; text-align: center;">
              Login to the authenticated KITSitude Admin Console to approve or reject this request.
            </p>
          </div>
          <div style="background: #F7F8F5; padding: 16px; text-align: center; border-top: 1px solid #E5E9E4;">
            <p style="color: #69716A; font-size: 11px; margin: 0;">
              ${config.collegeName} — Automated Executive Dispatcher
            </p>
          </div>
        </div>
      `,
    });

    if (config.nodeEnv === 'development') {
      console.log(`[EMAIL] Admin notification preview: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return true;
  } catch (err) {
    console.error('[EMAIL] Failed to send admin activation notification:', err);
    return false;
  }
}

// ============================================
// 2. STUDENT APPROVAL: SECURE ONE-TIME LINK
// ============================================
export async function sendActivationApprovedEmail(
  to: string,
  studentName: string,
  rollNumber: string,
  token: string
): Promise<boolean> {
  try {
    const transport = await getTransporter();
    const activationUrl = `${config.frontendUrl}/activate-account?token=${token}`;

    const info = await transport.sendMail({
      from: config.smtp.from,
      to,
      subject: 'Your KITSitude Account Has Been Approved 🎉',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #E5E9E4; border-radius: 16px; overflow: hidden;">
          <div style="background: #3D5A2B; padding: 26px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 800;">KITStitude</h1>
            <p style="margin: 4px 0 0; font-size: 13px; color: #DFE8D9;">Kamala Institute of Technology and Science</p>
          </div>
          <div style="padding: 32px 28px;">
            <span style="display: inline-block; padding: 4px 10px; background: #EEF3EA; color: #2E4420; border: 1px solid #DFE8D9; border-radius: 6px; font-size: 11px; font-weight: 700;">
              Request Approved
            </span>
            <h2 style="color: #172018; margin: 12px 0 6px; font-size: 22px; font-weight: 800;">
              Welcome, ${studentName}!
            </h2>
            <p style="color: #69716A; font-size: 14px; line-height: 1.6; margin: 0 0 20px;">
              Your KITSitude student portal activation request has been verified and approved by the college administration.
            </p>

            <div style="background: #F7F8F5; border: 1px solid #E5E9E4; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
              <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
                <tr>
                  <td style="color: #69716A; padding: 4px 0; width: 120px; font-weight: 600;">Student ID:</td>
                  <td style="color: #172018; padding: 4px 0; font-family: monospace; font-weight: 700;">${rollNumber}</td>
                </tr>
                <tr>
                  <td style="color: #69716A; padding: 4px 0; font-weight: 600;">Official Email:</td>
                  <td style="color: #172018; padding: 4px 0;">${to}</td>
                </tr>
              </table>
            </div>

            <p style="color: #172018; font-size: 14px; font-weight: 600; margin: 0 0 12px;">
              Your account is now ready. Click the button below to create your secure password:
            </p>

            <div style="text-align: center; margin: 24px 0 28px;">
              <a href="${activationUrl}" style="background: #3D5A2B; color: white; padding: 14px 36px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 2px 8px rgba(61,90,43,0.2);">
                Activate My Account →
              </a>
            </div>

            <div style="border-left: 3px solid #3D5A2B; background: #EEF3EA; padding: 12px 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
              <p style="margin: 0; font-size: 12px; color: #2E4420; font-weight: 600;">
                🔒 Security Note: This activation link is one-time use, time-limited (${config.activationTokenExpiryHours} hours), and will be invalidated immediately after password creation.
              </p>
            </div>

            <p style="color: #69716A; font-size: 12px; line-height: 1.5; margin: 0 0 8px;">
              After activating your account, you will have immediate access to:
            </p>
            <ul style="color: #69716A; font-size: 12px; margin: 0 0 24px; padding-left: 20px; line-height: 1.6;">
              <li>Barcode Attendance Scanner</li>
              <li>Daily Placement & Aptitude Practice</li>
              <li>Coding Arena & Technical Sandbox</li>
              <li>Performance Analytics & Focus Area Insights</li>
              <li>Digital Student Identity & Resume Portfolio</li>
            </ul>

            <p style="color: #999999; font-size: 11px; margin: 0; border-top: 1px solid #E5E9E4; padding-top: 16px;">
              If the button above does not work, copy and paste this link in your browser:<br>
              <a href="${activationUrl}" style="color: #3D5A2B; word-break: break-all;">${activationUrl}</a>
            </p>
          </div>
          <div style="background: #F7F8F5; padding: 16px; text-align: center; border-top: 1px solid #E5E9E4;">
            <p style="color: #69716A; font-size: 11px; margin: 0;">
              ${config.collegeName} — Kamala Institute of Technology and Science
            </p>
          </div>
        </div>
      `,
    });

    if (config.nodeEnv === 'development') {
      console.log(`[EMAIL] Student approval preview: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return true;
  } catch (err) {
    console.error('[EMAIL] Failed to send student approval email:', err);
    return false;
  }
}

// ============================================
// 3. STUDENT REJECTION EMAIL
// ============================================
export async function sendActivationRejectedEmail(
  to: string,
  studentName: string,
  rollNumber: string,
  reason?: string
): Promise<boolean> {
  try {
    const transport = await getTransporter();
    const registerUrl = `${config.frontendUrl}/register`;

    const info = await transport.sendMail({
      from: config.smtp.from,
      to,
      subject: 'KITSitude Student Portal Activation Update',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #E5E9E4; border-radius: 16px; overflow: hidden;">
          <div style="background: #3D5A2B; padding: 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 22px; font-weight: 800;">KITStitude</h1>
            <p style="margin: 4px 0 0; font-size: 13px; color: #DFE8D9;">Kamala Institute of Technology and Science</p>
          </div>
          <div style="padding: 32px 28px;">
            <span style="display: inline-block; padding: 4px 10px; background: #FAF2EB; color: #92400E; border: 1px solid #F3E2D0; border-radius: 6px; font-size: 11px; font-weight: 700;">
              Request Update
            </span>
            <h2 style="color: #172018; margin: 12px 0 6px; font-size: 20px; font-weight: 800;">
              Hello ${studentName},
            </h2>
            <p style="color: #69716A; font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
              Your activation request for student ID <strong>${rollNumber}</strong> could not be approved at this time.
            </p>

            ${reason ? `
            <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
              <p style="margin: 0 0 4px; font-size: 12px; font-weight: 700; color: #92400E;">Reason for non-approval:</p>
              <p style="margin: 0; font-size: 13px; color: #78350F; line-height: 1.5;">${reason}</p>
            </div>
            ` : ''}

            <p style="color: #69716A; font-size: 13px; line-height: 1.6; margin: 0 0 24px;">
              If you believe this is an error or would like to re-verify your roll number and institutional email, please submit a corrected activation request or contact the college administrative office.
            </p>

            <div style="text-align: center; margin: 24px 0;">
              <a href="${registerUrl}" style="background: #3D5A2B; color: white; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 13px; display: inline-block;">
                Submit Corrected Request →
              </a>
            </div>
          </div>
          <div style="background: #F7F8F5; padding: 16px; text-align: center; border-top: 1px solid #E5E9E4;">
            <p style="color: #69716A; font-size: 11px; margin: 0;">
              ${config.collegeName} — Kamala Institute of Technology and Science
            </p>
          </div>
        </div>
      `,
    });

    if (config.nodeEnv === 'development') {
      console.log(`[EMAIL] Student rejection preview: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return true;
  } catch (err) {
    console.error('[EMAIL] Failed to send student rejection email:', err);
    return false;
  }
}

// ============================================
// 4. PASSWORD RESET EMAIL
// ============================================
export async function sendPasswordResetEmail(to: string, token: string): Promise<boolean> {
  try {
    const transport = await getTransporter();
    const resetUrl = `${config.frontendUrl}/reset-password?token=${token}`;

    const info = await transport.sendMail({
      from: config.smtp.from,
      to,
      subject: 'Reset Your KITStitude Password',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #fff; border: 1px solid #E5E9E4; border-radius: 16px; overflow: hidden;">
          <div style="background: #3D5A2B; padding: 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 22px; font-weight: 800;">KITStitude</h1>
            <p style="margin: 4px 0 0; font-size: 13px; color: #DFE8D9;">Kamala Institute of Technology and Science</p>
          </div>
          <div style="padding: 32px 24px;">
            <h2 style="color: #172018; margin-top: 0; font-size: 20px; font-weight: 800;">Password Reset Request</h2>
            <p style="color: #69716A; line-height: 1.6; font-size: 14px;">
              We received a request to reset your password. Click the button below to create a new password.
            </p>
            <div style="text-align: center; margin: 28px 0;">
              <a href="${resetUrl}" style="background: #3D5A2B; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 14px; display: inline-block;">
                Reset Password →
              </a>
            </div>
            <p style="color: #69716A; font-size: 12px;">This link expires in 1 hour. If you did not request this, you can ignore this email.</p>
          </div>
          <div style="background: #F7F8F5; padding: 16px; text-align: center; border-top: 1px solid #E5E9E4;">
            <p style="color: #69716A; font-size: 11px; margin: 0;">${config.collegeName} — KITStitude Platform</p>
          </div>
        </div>
      `,
    });

    if (config.nodeEnv === 'development') {
      console.log(`[EMAIL] Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return true;
  } catch (err) {
    console.error('[EMAIL] Failed to send password reset email:', err);
    return false;
  }
}
