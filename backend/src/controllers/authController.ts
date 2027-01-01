import { Request, Response } from 'express';
import pool from '../config/database';
import { OTPService } from '../services/otpService';
import { generateToken, isAdmin } from '../utils/auth';

export class AuthController {
  // Request OTP for login/signup
  static async requestOTP(req: Request, res: Response) {
    try {
      const { identifier } = req.body;

      if (!identifier) {
        return res.status(400).json({ message: 'Email or phone required' });
      }

      // Determine if email or phone
      const isEmail = identifier.includes('@');
      const type = isEmail ? 'email' : 'phone';

      // Send OTP
      const result = await OTPService.sendOTP(identifier, type);

      if (!result.success) {
        return res.status(500).json({ message: result.message });
      }

      res.json({
        message: 'OTP sent successfully',
        type,
      });
    } catch (error) {
      console.error('Request OTP error:', error);
      res.status(500).json({ message: 'Failed to send OTP' });
    }
  }

  // Verify OTP and login/signup
  static async verifyOTP(req: Request, res: Response) {
    try {
      const { identifier, otp, fullName } = req.body;

      if (!identifier || !otp) {
        return res.status(400).json({ message: 'Identifier and OTP required' });
      }

      // Determine if email or phone
      const isEmail = identifier.includes('@');
      const type = isEmail ? 'email' : 'phone';

      // Verify OTP
      const isValid = await OTPService.verifyOTP(identifier, otp, type);

      if (!isValid) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }

      // Check if admin
      const role = isAdmin(identifier) ? 'admin' : 'customer';

      // Find or create user
      let user;
      const userQuery = isEmail
        ? 'SELECT * FROM users WHERE email = $1'
        : 'SELECT * FROM users WHERE phone = $1';

      const existingUser = await pool.query(userQuery, [identifier]);

      if (existingUser.rows.length > 0) {
        // Update user verification
        user = existingUser.rows[0];
        await pool.query(
          'UPDATE users SET is_verified = TRUE, updated_at = NOW() WHERE id = $1',
          [user.id]
        );
      } else {
        // Create new user
        const insertQuery = isEmail
          ? 'INSERT INTO users (email, full_name, role, is_verified) VALUES ($1, $2, $3, TRUE) RETURNING *'
          : 'INSERT INTO users (phone, full_name, role, is_verified) VALUES ($1, $2, $3, TRUE) RETURNING *';

        const newUser = await pool.query(insertQuery, [
          identifier,
          fullName || 'User',
          role,
        ]);
        user = newUser.rows[0];
      }

      // Generate token
      const token = generateToken({
        userId: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
      });

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          fullName: user.full_name,
          role: user.role,
        },
      });
    } catch (error) {
      console.error('Verify OTP error:', error);
      res.status(500).json({ message: 'Failed to verify OTP' });
    }
  }

  // Get current user profile
  static async getProfile(req: any, res: Response) {
    try {
      const userId = req.user.userId;

      const result = await pool.query(
        'SELECT id, email, phone, full_name, role, created_at FROM users WHERE id = $1',
        [userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({ user: result.rows[0] });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Failed to get profile' });
    }
  }
}
