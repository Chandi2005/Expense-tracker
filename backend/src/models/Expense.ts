import pool from '../config/database';
import { RowDataPacket } from 'mysql2/promise';

export interface Expense extends RowDataPacket {
  id: number;
  user_id: number;
  description: string;
  amount: number;
  category: string;
  date: string;
  created_at: Date;
}

export class ExpenseModel {
  // Create expense table
  static async createTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS expenses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        description VARCHAR(255) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        category VARCHAR(100) NOT NULL,
        date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;
    const connection = await pool.getConnection();
    try {
      await connection.execute(query);
      console.log('Expenses table created or already exists');
    } finally {
      connection.release();
    }
  }

  // Create expense
  static async create(
    userId: number,
    description: string,
    amount: number,
    category: string,
    date: string
  ): Promise<Expense> {
    const connection = await pool.getConnection();
    try {
      const [result]: any = await connection.execute(
        'INSERT INTO expenses (user_id, description, amount, category, date) VALUES (?, ?, ?, ?, ?)',
        [userId, description, amount, category, date]
      );

      return {
        id: result.insertId,
        user_id: userId,
        description,
        amount,
        category,
        date,
        created_at: new Date(),
      } as Expense;
    } finally {
      connection.release();
    }
  }

  // Get all expenses for user
  static async getByUserId(userId: number): Promise<Expense[]> {
    const connection = await pool.getConnection();
    try {
      const [expenses] = await connection.execute(
        'SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC',
        [userId]
      );

      return expenses as Expense[];
    } finally {
      connection.release();
    }
  }

  // Get single expense
  static async getById(id: number, userId: number): Promise<Expense | null> {
    const connection = await pool.getConnection();
    try {
      const [expenses] = await connection.execute(
        'SELECT * FROM expenses WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      const expenseList = expenses as Expense[];
      return expenseList.length > 0 ? expenseList[0] : null;
    } finally {
      connection.release();
    }
  }

  // Update expense
  static async update(
    id: number,
    userId: number,
    description?: string,
    amount?: number,
    category?: string,
    date?: string
  ): Promise<Expense | null> {
    const connection = await pool.getConnection();
    try {
      const updates: string[] = [];
      const values: any[] = [];

      if (description !== undefined) {
        updates.push('description = ?');
        values.push(description);
      }
      if (amount !== undefined) {
        updates.push('amount = ?');
        values.push(amount);
      }
      if (category !== undefined) {
        updates.push('category = ?');
        values.push(category);
      }
      if (date !== undefined) {
        updates.push('date = ?');
        values.push(date);
      }

      if (updates.length === 0) {
        return this.getById(id, userId);
      }

      values.push(id, userId);

      await connection.execute(
        `UPDATE expenses SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
        values
      );

      return this.getById(id, userId);
    } finally {
      connection.release();
    }
  }

  // Delete expense
  static async delete(id: number, userId: number): Promise<boolean> {
    const connection = await pool.getConnection();
    try {
      const [result]: any = await connection.execute(
        'DELETE FROM expenses WHERE id = ? AND user_id = ?',
        [id, userId]
      );

      return result.affectedRows > 0;
    } finally {
      connection.release();
    }
  }
}
