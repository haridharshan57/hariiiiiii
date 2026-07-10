import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { seedDatabase } from './utils/seeder.js';
// Route Imports
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';
import userRoutes from './routes/users.js';
import quizRoutes from './routes/quizzes.js';
import adminRoutes from './routes/admin.js';
import chatRoutes from './routes/chat.js';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
// Middleware
app.use(cors());
app.use(express.json());
// Routes Mounting
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/user', userRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);
// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'EduMaster Backend Server is running smoothly' });
});
// Boot logic
async function bootstrap() {
    // Connect database
    await connectDB();
    // Seed Database (Mongoose or Fallback JSON)
    await seedDatabase();
    app.listen(PORT, () => {
        console.log(`\n======================================================`);
        console.log(`🎓 EduMaster Backend Server started on port ${PORT}`);
        console.log(`🔌 API endpoints accessible at http://localhost:${PORT}/api`);
        console.log(`======================================================\n`);
    });
}
bootstrap();
