import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserModel } from '../models/User';
import jwt from 'jsonwebtoken';

export class AuthController {
  // Login
  static async login(req: AuthRequest, res: Response) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
      }

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Verify password
      const isValidPassword = await UserModel.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Generate JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET || 'secret_key',
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Register
  static async register(req: AuthRequest, res: Response) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }

      // Register user
      const user = await UserModel.register(email, password);

      // Generate JWT
      const token = jwt.sign(
        { userId: user!.id, email: user!.email },
        process.env.JWT_SECRET || 'secret_key',
        { expiresIn: '24h' }
      );

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        token,
        user: {
          id: user!.id,
          email: user!.email,
        },
      });
    } catch (error: any) {
      if (error.message.includes('Email already exists')) {
        return res.status(400).json({ error: 'Email already registered' });
      }
      res.status(500).json({ error: error.message });
    }
  }

  // Get current user
  static async getCurrentUser(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId;

      const user = await UserModel.findById(userId!);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
