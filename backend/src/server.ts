import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import expenseRoutes from './routes/expense.routes';
import chatRoutes from './routes/chat.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/chat', chatRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API Documentation:`);
  console.log(`  POST   /api/auth/login - Login user`);
  console.log(`  POST   /api/auth/register - Register user`);
  console.log(`  POST   /api/expenses - Add expense`);
  console.log(`  GET    /api/expenses - Get all expenses`);
  console.log(`  GET    /api/expenses/:id - Get single expense`);
  console.log(`  PUT    /api/expenses/:id - Update expense`);
  console.log(`  DELETE /api/expenses/:id - Delete expense`);
});
