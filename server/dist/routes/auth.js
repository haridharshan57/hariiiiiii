import { Router } from 'express';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/index.js';
import { db } from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'edumaster-super-secret-key-12345';
// Register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    try {
        const existingUser = await db.findOne(UserModel, 'users', { email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }
        const hashedPassword = await bcryptjs.hash(password, 10);
        const user = await db.create(UserModel, 'users', {
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: 'student',
            avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
            learningStreak: 1,
            lastActiveDate: new Date().toISOString().split('T')[0]
        });
        const token = jwt.sign({ id: user._id.toString(), role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({
            token,
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar
            }
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error during registration', error: error.message });
    }
});
// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    try {
        const user = await db.findOne(UserModel, 'users', { email: email.toLowerCase() });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const isMatch = await bcryptjs.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        // Update streak if active on a new day
        const today = new Date().toISOString().split('T')[0];
        let newStreak = user.learningStreak || 0;
        if (user.lastActiveDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            if (user.lastActiveDate === yesterdayStr) {
                newStreak += 1;
            }
            else {
                newStreak = 1; // reset streak
            }
            await db.findOneAndUpdate(UserModel, 'users', { _id: user._id.toString() }, {
                learningStreak: newStreak,
                lastActiveDate: today
            });
        }
        const token = jwt.sign({ id: user._id.toString(), role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
        res.json({
            token,
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                learningStreak: newStreak,
                phone: user.phone,
                bio: user.bio,
                goals: user.goals,
                savedCourses: user.savedCourses
            }
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error during login', error: error.message });
    }
});
// Google Login Mock
router.post('/google', async (req, res) => {
    const { name, email, googleId, avatar } = req.body;
    if (!email || !name) {
        return res.status(400).json({ message: 'Google data missing' });
    }
    try {
        let user = await db.findOne(UserModel, 'users', { email: email.toLowerCase() });
        if (!user) {
            // Create user with a random high-entropy placeholder password
            const hashedPassword = await bcryptjs.hash(Math.random().toString(36), 10);
            user = await db.create(UserModel, 'users', {
                name,
                email: email.toLowerCase(),
                password: hashedPassword,
                role: 'student',
                avatar: avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
                learningStreak: 1,
                lastActiveDate: new Date().toISOString().split('T')[0]
            });
        }
        const token = jwt.sign({ id: user._id.toString(), role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
        res.json({
            token,
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                learningStreak: user.learningStreak,
                phone: user.phone,
                bio: user.bio,
                goals: user.goals,
                savedCourses: user.savedCourses
            }
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error during Google auth', error: error.message });
    }
});
// Get Current User Profile
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await db.findById(UserModel, 'users', req.user.id);
        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json({
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            learningStreak: user.learningStreak,
            phone: user.phone,
            bio: user.bio,
            goals: user.goals,
            savedCourses: user.savedCourses
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error getting user profile', error: error.message });
    }
});
export default router;
