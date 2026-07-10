import { Router } from 'express';
import { UserModel, CourseModel, EnrollmentModel, CertificateModel } from '../models/index.js';
import { db } from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';
const router = Router();
// Get User Dashboard Stats
router.get('/dashboard', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        // Fetch user details
        const user = await db.findById(UserModel, 'users', userId);
        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        // Fetch enrollments
        const enrollments = await db.find(EnrollmentModel, 'enrollments', { userId });
        const totalCourses = enrollments.length;
        const completedCourses = enrollments.filter(e => e.progress === 100).length;
        const ongoingCourses = totalCourses - completedCourses;
        // Fetch certificates count
        const certsCount = await db.count(CertificateModel, 'certificates', { studentName: user.name });
        // Calculate Quiz Average
        let quizSum = 0;
        let quizCount = 0;
        enrollments.forEach(e => {
            const scores = e.quizScores instanceof Map ? Object.fromEntries(e.quizScores) : (e.quizScores || {});
            const scoreValues = Object.values(scores);
            scoreValues.forEach(val => {
                quizSum += val;
                quizCount++;
            });
        });
        const quizAverage = quizCount > 0 ? parseFloat((quizSum / quizCount).toFixed(1)) : 0;
        // Build charts mock data customized to this user
        // 1. Weekly Study Time (Hours)
        const weeklyProgress = [
            { name: 'Mon', hours: 1.5, completed: 1 },
            { name: 'Tue', hours: 2.2, completed: 2 },
            { name: 'Wed', hours: 0.8, completed: 0 },
            { name: 'Thu', hours: 3.0, completed: 3 },
            { name: 'Fri', hours: 1.2, completed: 1 },
            { name: 'Sat', hours: 4.5, completed: 4 },
            { name: 'Sun', hours: 2.0, completed: 2 }
        ];
        // 2. Learning Progress (Percentage by month)
        const learningProgress = [
            { month: 'Jan', rate: 10 },
            { month: 'Feb', rate: 25 },
            { month: 'Mar', rate: 45 },
            { month: 'Apr', rate: 60 },
            { month: 'May', rate: 75 },
            { month: 'Jun', rate: 90 }
        ];
        // 3. Quiz Scores historical comparison
        const quizPerformance = [
            { subject: 'HTML/CSS', score: 85, fullMark: 100 },
            { subject: 'React JSX', score: 78, fullMark: 100 },
            { subject: 'Express.js', score: 92, fullMark: 100 },
            { subject: 'Databases', score: 80, fullMark: 100 },
            { subject: 'Security', score: 88, fullMark: 100 }
        ];
        res.json({
            summary: {
                totalCourses,
                completedCourses,
                ongoingCourses,
                certificatesEarned: certsCount,
                learningStreak: user.learningStreak || 0,
                quizAverage,
                weeklyProgressPercentage: 68 // static benchmark indicator
            },
            charts: {
                weeklyProgress,
                learningProgress,
                quizPerformance
            }
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving user dashboard metrics', error: error.message });
    }
});
// Get User Enrolled Courses
router.get('/courses', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const enrollments = await db.find(EnrollmentModel, 'enrollments', { userId });
        // "Populate" Course Data manually
        const populatedEnrollments = [];
        for (const enrollment of enrollments) {
            const course = await db.findById(CourseModel, 'courses', enrollment.courseId);
            if (course) {
                // Mongoose document might need to be converted to plain object, or fallback object is already plain
                const plainEnrollment = JSON.parse(JSON.stringify(enrollment));
                plainEnrollment.course = course;
                populatedEnrollments.push(plainEnrollment);
            }
        }
        res.json(populatedEnrollments);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving enrolled courses', error: error.message });
    }
});
// Mark Lesson Completed & Update Course Progress
router.post('/progress/:courseId/lesson/:lessonId', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { courseId, lessonId } = req.params;
        const { completed } = req.body; // boolean
        const enrollment = await db.findOne(EnrollmentModel, 'enrollments', { userId, courseId });
        if (!enrollment) {
            res.status(404).json({ message: 'Enrollment record not found' });
            return;
        }
        const course = await db.findById(CourseModel, 'courses', courseId);
        if (!course) {
            res.status(404).json({ message: 'Associated course details not found' });
            return;
        }
        let completedList = [...(enrollment.completedLessons || [])];
        if (completed) {
            if (!completedList.includes(lessonId)) {
                completedList.push(lessonId);
            }
        }
        else {
            completedList = completedList.filter(id => id !== lessonId);
        }
        // Calculate progress percentage based on syllabus lessons count
        const totalLessons = course.lessonsCount || 1;
        const progressRate = Math.min(100, Math.round((completedList.length / totalLessons) * 100));
        const updatedEnrollment = await db.findOneAndUpdate(EnrollmentModel, 'enrollments', { _id: enrollment._id.toString() }, {
            completedLessons: completedList,
            progress: progressRate
        });
        res.json({
            message: 'Lesson status updated',
            enrollment: updatedEnrollment
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating course progress', error: error.message });
    }
});
// Update Profile
router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, phone, bio, goals, savedCourses, avatar } = req.body;
        const updateFields = {};
        if (name)
            updateFields.name = name;
        if (phone !== undefined)
            updateFields.phone = phone;
        if (bio !== undefined)
            updateFields.bio = bio;
        if (goals)
            updateFields.goals = goals;
        if (savedCourses)
            updateFields.savedCourses = savedCourses;
        if (avatar)
            updateFields.avatar = avatar;
        const updatedUser = await db.findOneAndUpdate(UserModel, 'users', { _id: userId }, updateFields);
        res.json({
            message: 'Profile updated successfully',
            user: {
                id: updatedUser._id.toString(),
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                avatar: updatedUser.avatar,
                phone: updatedUser.phone,
                bio: updatedUser.bio,
                goals: updatedUser.goals,
                savedCourses: updatedUser.savedCourses,
                learningStreak: updatedUser.learningStreak
            }
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating profile settings', error: error.message });
    }
});
export default router;
