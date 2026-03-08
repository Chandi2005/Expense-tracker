import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { ExpenseModel } from '../models/Expense';

export class ExpenseController {
  // Create expense
  static async create(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId;
      const { description, amount, category, date } = req.body;

      // Validation
      if (!description || !amount || !category || !date) {
        return res.status(400).json({ error: 'All fields required' });
      }

      if (isNaN(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Amount must be a positive number' });
      }

      const expense = await ExpenseModel.create(
        userId!,
        description,
        parseFloat(amount),
        category,
        date
      );

      res.status(201).json({
        success: true,
        message: 'Expense created successfully',
        expense,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get all expenses (with optional category filter)
  static async getAll(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId;
      const category = req.query.category as string;

      let expenses = await ExpenseModel.getByUserId(userId!);

      // Filter by category if provided
      if (category) {
        expenses = expenses.filter(exp => exp.category === category);
      }

      res.json({
        success: true,
        expenses,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Get single expense
  static async getById(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId;
      const { id } = req.params;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({ error: 'Invalid expense ID' });
      }

      const expense = await ExpenseModel.getById(parseInt(id), userId!);

      if (!expense) {
        return res.status(404).json({ error: 'Expense not found' });
      }

      res.json({
        success: true,
        expense,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Update expense
  static async update(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId;
      const { id } = req.params;
      const { description, amount, category, date } = req.body;

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({ error: 'Invalid expense ID' });
      }

      if (amount !== undefined && (isNaN(amount) || amount <= 0)) {
        return res.status(400).json({ error: 'Amount must be a positive number' });
      }

      const expense = await ExpenseModel.update(
        parseInt(id),
        userId!,
        description,
        amount ? parseFloat(amount) : undefined,
        category,
        date
      );

      if (!expense) {
        return res.status(404).json({ error: 'Expense not found' });
      }

      res.json({
        success: true,
        message: 'Expense updated successfully',
        expense,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Delete expense
  static async delete(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId;
      const { id } = req.params;

      console.log('Delete request - ID:', id, 'UserID:', userId);

      if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({ error: 'Invalid expense ID' });
      }

      // Check if expense exists first
      const expense = await ExpenseModel.getById(parseInt(id), userId!);
      
      if (!expense) {
        console.error(`Expense ${id} not found or doesn't belong to user ${userId}`);
        return res.status(404).json({ 
          error: 'Expense not found or does not belong to user',
          details: { expenseId: id, userId }
        });
      }

      const deleted = await ExpenseModel.delete(parseInt(id), userId!);
      console.log('Delete result:', deleted);

      if (!deleted) {
        return res.status(404).json({ error: 'Failed to delete expense' });
      }

      res.json({
        success: true,
        message: 'Expense deleted successfully',
      });
    } catch (error: any) {
      console.error('Delete error:', error);
      res.status(500).json({ error: error.message });
    }
  }
}
