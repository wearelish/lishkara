import pool from '../config/database';
import { generateOTP } from '../utils/auth';
import nodemailer from 'nodemailer';
import twilio from 'twilio';

const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES || '10');

// Email transporter
const emailTransporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Twilio client
const twilioClient = process.env.TWILIO_ACCOUNT_SID
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

export class OTPService {
  static async sendOTP(
    identifier: string,
    type: 'email' | 'phone'
  ): Promise<{ success: boolean; message: string }> {
    try {
      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

      // Store OTP in database
      await pool.query(
        `INSERT INTO otps (identifier, otp_code, identifier_type, expires_at)
         VALUES ($1, $2, $3, $4)`,
        [identifier, otp, type, expiresAt]
      );

      if (type === 'email') {
        await this.sendEmailOTP(identifier, otp);
      } else {
        await this.sendSMSOTP(identifier, otp);
      }

      return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
      console.error('Error sending OTP:', error);
      return { success: false, message: 'Failed to send OTP' };
    }
  }

  static async sendEmailOTP(email: string, otp: string): Promise<void> {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your Lishkara Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #232F3E;">Welcome to Lishkara!</h2>
          <p>Your verification code is:</p>
          <h1 style="color: #FF9900; font-size: 36px; letter-spacing: 5px;">${otp}</h1>
          <p>This code will expire in ${OTP_EXPIRY_MINUTES} minutes.</p>
          <p style="color: #666;">If you didn't request this code, please ignore this email.</p>
          <hr style="border: 1px solid #eee; margin: 20px 0;">
          <p style="color: #999; font-size: 12px;">© 2024 Lishkara. All rights reserved.</p>
        </div>
      `,
    };

    await emailTransporter.sendMail(mailOptions);
  }

  static async sendSMSOTP(phone: string, otp: string): Promise<void> {
    if (!twilioClient) {
      console.log(`📱 SMS OTP for ${phone}: ${otp}`);
      return;
    }

    await twilioClient.messages.create({
      body: `Your Lishkara verification code is: ${otp}. Valid for ${OTP_EXPIRY_MINUTES} minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
  }

  static async verifyOTP(
    identifier: string,
    otp: string,
    type: 'email' | 'phone'
  ): Promise<boolean> {
    try {
      const result = await pool.query(
        `SELECT * FROM otps 
         WHERE identifier = $1 
         AND otp_code = $2 
         AND identifier_type = $3 
         AND is_used = FALSE 
         AND expires_at > NOW()
         ORDER BY created_at DESC 
         LIMIT 1`,
        [identifier, otp, type]
      );

      if (result.rows.length === 0) {
        return false;
      }

      // Mark OTP as used
      await pool.query(
        `UPDATE otps SET is_used = TRUE WHERE id = $1`,
        [result.rows[0].id]
      );

      return true;
    } catch (error) {
      console.error('Error verifying OTP:', error);
      return false;
    }
  }

  static async cleanExpiredOTPs(): Promise<void> {
    await pool.query(`DELETE FROM otps WHERE expires_at < NOW()`);
  }
}
