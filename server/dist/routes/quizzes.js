import { Router } from 'express';
import { QuizModel, EnrollmentModel, CertificateModel, UserModel, CourseModel } from '../models/index.js';
import { db } from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';
const router = Router();
// Get Quiz questions for a Course
router.get('/:courseId', authMiddleware, async (req, res) => {
    try {
        const courseId = req.params.courseId;
        const quiz = await db.findOne(QuizModel, 'quizzes', { courseId });
        if (!quiz) {
            res.status(404).json({ message: 'Quiz not found for this course' });
            return;
        }
        // Return quiz questions (without correctAnswerIndex for privacy, although this is a demo platform)
        // For local evaluation, we can keep the correctAnswerIndex or strip it. Let's keep it but handle scoring on the server
        res.json(quiz);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving quiz', error: error.message });
    }
});
// Evaluate Quiz Answers & Save Score & Conditionally Issue Certificate
router.post('/:courseId/submit', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const courseId = req.params.courseId;
        const { answers } = req.body; // Array of selected indices: [2, 0, 1, 3]
        if (!answers || !Array.isArray(answers)) {
            res.status(400).json({ message: 'Answers array is required' });
            return;
        }
        const quiz = await db.findOne(QuizModel, 'quizzes', { courseId });
        if (!quiz) {
            res.status(404).json({ message: 'Quiz not found' });
            return;
        }
        let correctCount = 0;
        const questions = quiz.questions || [];
        const evaluation = questions.map((q, idx) => {
            const selected = answers[idx];
            const isCorrect = selected === q.correctAnswerIndex;
            if (isCorrect)
                correctCount++;
            return {
                question: q.question,
                selectedOption: selected,
                correctOption: q.correctAnswerIndex,
                isCorrect
            };
        });
        const scorePercentage = Math.round((correctCount / questions.length) * 100);
        const passed = scorePercentage >= 70;
        // Get enrollment record
        const enrollment = await db.findOne(EnrollmentModel, 'enrollments', { userId, courseId });
        if (!enrollment) {
            res.status(404).json({ message: 'Enrollment record not found. You must be enrolled to take the quiz.' });
            return;
        }
        // Update Quiz scores map inside the enrollment
        const updatedScores = enrollment.quizScores instanceof Map ? Object.fromEntries(enrollment.quizScores) : { ...(enrollment.quizScores || {}) };
        updatedScores[quiz._id.toString()] = scorePercentage;
        let cert = null;
        let certificateIssued = enrollment.certificateIssued || false;
        // Issue certificate if: passed quiz (>= 70%) AND progress is 100% (or we let them unlock it once the quiz is passed!)
        if (passed && !certificateIssued) {
            const user = await db.findById(UserModel, 'users', userId);
            const course = await db.findById(CourseModel, 'courses', courseId);
            if (user && course) {
                certificateIssued = true;
                const certId = `CERT-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
                cert = await db.create(CertificateModel, 'certificates', {
                    studentName: user.name,
                    courseName: course.title,
                    issueDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
                    certificateId: certId,
                    qrCodeString: `https://edumaster.com/verify/${certId}`
                });
            }
        }
        await db.findOneAndUpdate(EnrollmentModel, 'enrollments', { _id: enrollment._id.toString() }, {
            quizScores: updatedScores,
            certificateIssued
        });
        res.json({
            score: scorePercentage,
            totalQuestions: questions.length,
            correctCount,
            passed,
            evaluation,
            certificateIssued,
            certificate: cert
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error evaluating quiz responses', error: error.message });
    }
});
// Fetch Leaderboard for Course
router.get('/:courseId/leaderboard', authMiddleware, async (req, res) => {
    try {
        const courseId = req.params.courseId;
        // Find all enrollments for this course
        const enrollments = await db.find(EnrollmentModel, 'enrollments', { courseId });
        const leaderboard = [];
        for (const enrollment of enrollments) {
            const user = await db.findById(UserModel, 'users', enrollment.userId);
            if (user) {
                // Find highest quiz score
                const scores = enrollment.quizScores instanceof Map ? Object.fromEntries(enrollment.quizScores) : (enrollment.quizScores || {});
                const scoreValues = Object.values(scores);
                const highestScore = scoreValues.length > 0 ? Math.max(...scoreValues) : 0;
                leaderboard.push({
                    name: user.name,
                    avatar: user.avatar,
                    progress: enrollment.progress,
                    score: highestScore
                });
            }
        }
        // Sort by score high-to-low, then by progress
        leaderboard.sort((a, b) => b.score - a.score || b.progress - a.progress);
        // Limit to top 10
        res.json(leaderboard.slice(0, 10));
    }
    catch (error) {
        res.status(500).json({ message: 'Error loading course leaderboard', error: error.message });
    }
});
// Get Certificate by ID
router.get('/certificate/:id', async (req, res) => {
    try {
        const cert = await db.findOne(CertificateModel, 'certificates', { certificateId: req.params.id });
        if (!cert) {
            return res.status(404).json({ message: 'Certificate not found' });
        }
        res.json(cert);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving certificate', error: error.message });
    }
});
export default router;
