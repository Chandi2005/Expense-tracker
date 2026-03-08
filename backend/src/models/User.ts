import pool from '../config/database';
import bcrypt from 'bcryptjs';
import { RowDataPacket } from 'mysql2/promise';

export interface User extends RowDataPacket {
  id: number;
  email: string;
  password: string;
  created_at: Date;
}

export class UserModel {
  // Create user table
  static async createTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    const connection = await pool.getConnection();
    try {
      await connection.execute(query);
      console.log('Users table created or already exists');
    } finally {
      connection.release();
    }
  }

  // Register user
  static async register(email: string, password: string): Promise<User | null> {
    const connection = await pool.getConnection();
    try {
      // Check if user exists
      const [existingUsers] = await connection.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );

      if ((existingUsers as User[]).length > 0) {
        throw new Error('Email already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert user
      const [result]: any = await connection.execute(
        'INSERT INTO users (email, password) VALUES (?, ?)',
        [email, hashedPassword]
      );

      return {
        id: result.insertId,
        email,
        password: hashedPassword,
        created_at: new Date(),
      } as User;
    } finally {
      connection.release();
    }
  }

  // Find user by email
  static async findByEmail(email: string): Promise<User | null> {
    const connection = await pool.getConnection();
    try {
      const [users] = await connection.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );

      const userList = users as User[];
      return userList.length > 0 ? userList[0] : null;
    } finally {
      connection.release();
    }
  }

  // Verify password
  static async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  // Find user by ID
  static async findById(id: number): Promise<User | null> {
    const connection = await pool.getConnection();
    try {
      const [users] = await connection.execute(
        'SELECT * FROM users WHERE id = ?',
        [id]
      );

      const userList = users as User[];
      return userList.length > 0 ? userList[0] : null;
    } finally {
      connection.release();
    }
  }
}
