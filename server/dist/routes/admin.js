import { Router } from 'express';
import { CourseModel, EnrollmentModel, UserModel } from '../models/index.js';
import { db } from '../config/db.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
const router = Router();
// Apply auth + admin checks to all admin endpoints
router.use(authMiddleware);
router.use(adminMiddleware);
// Get Admin Analytics Dashboard Metrics
router.get('/analytics', async (req, res) => {
    try {
        const totalUsers = await db.count(UserModel, 'users');
        const totalCoursesCount = await db.count(CourseModel, 'courses');
        const totalEnrollments = await db.count(EnrollmentModel, 'enrollments');
        // Revenue calculations (mock sum based on enrolled users)
        const enrollmentsList = await db.find(EnrollmentModel, 'enrollments');
        let calculatedRevenue = 0;
        for (const enrollment of enrollmentsList) {
            const course = await db.findById(CourseModel, 'courses', enrollment.courseId);
            if (course) {
                calculatedRevenue += course.price || 0;
            }
        }
        // Active learners (courses where progress is > 0)
        const activeLearners = enrollmentsList.filter(e => e.progress > 0 && e.progress < 100).length;
        // Completed rates
        const completedCount = enrollmentsList.filter(e => e.progress === 100).length;
        const completionRate = totalEnrollments > 0 ? Math.round((completedCount / totalEnrollments) * 100) : 0;
        // Build lists of users & enrollments over time
        const analytics = {
            revenue: parseFloat(calculatedRevenue.toFixed(2)),
            usersCount: totalUsers,
            enrollmentsCount: totalEnrollments,
            activeLearners,
            completionRate,
            coursesCount: totalCoursesCount,
            recentActivities: [
                { id: '1', user: 'Alex Johnson', action: 'Enrolled in React Bootcamp', time: '10 mins ago' },
                { id: '2', user: 'Sarah Miller', action: 'Completed Quiz: HTML/CSS', time: '2 hours ago' },
                { id: '3', user: 'Jane Doe Admin', action: 'Added Course: UI/UX Masterclass', time: '1 day ago' }
            ]
        };
        res.json(analytics);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving administrator metrics', error: error.message });
    }
});
// Manage Courses - Add Course
router.post('/courses', async (req, res) => {
    try {
        const courseData = req.body;
        if (!courseData.title || !courseData.price || !courseData.category) {
            res.status(400).json({ message: 'Title, price, and category are required' });
            return;
        }
        const slug = courseData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const newCourse = await db.create(CourseModel, 'courses', {
            ...courseData,
            slug,
            rating: 5.0,
            reviewsCount: 0,
            reviews: [],
            syllabus: courseData.syllabus || [],
            learningOutcomes: courseData.learningOutcomes || [],
            lessonsCount: courseData.syllabus ? courseData.syllabus.reduce((acc, val) => acc + (val.lessons ? val.lessons.length : 0), 0) : 0
        });
        res.status(201).json({
            message: 'Course created successfully',
            course: newCourse
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error creating course', error: error.message });
    }
});
// Manage Courses - Edit Course
router.put('/courses/:id', async (req, res) => {
    try {
        const courseId = req.params.id;
        const updateData = req.body;
        if (updateData.title) {
            updateData.slug = updateData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }
        if (updateData.syllabus) {
            updateData.lessonsCount = updateData.syllabus.reduce((acc, val) => acc + (val.lessons ? val.lessons.length : 0), 0);
        }
        const updatedCourse = await db.findOneAndUpdate(CourseModel, 'courses', { _id: courseId }, updateData);
        if (!updatedCourse) {
            res.status(404).json({ message: 'Course not found' });
            return;
        }
        res.json({
            message: 'Course updated successfully',
            course: updatedCourse
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating course', error: error.message });
    }
});
// Manage Courses - Delete Course
router.delete('/courses/:id', async (req, res) => {
    try {
        const courseId = req.params.id;
        const deleted = await db.deleteOne(CourseModel, 'courses', { _id: courseId });
        if (!deleted) {
            res.status(404).json({ message: 'Course not found' });
            return;
        }
        res.json({ message: 'Course deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting course', error: error.message });
    }
});
// Manage Users - Get list of users
router.get('/users', async (req, res) => {
    try {
        const users = await db.find(UserModel, 'users');
        // Strip passwords before returning
        const safeUsers = users.map(u => {
            const plain = JSON.parse(JSON.stringify(u));
            delete plain.password;
            return plain;
        });
        res.json(safeUsers);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving user index', error: error.message });
    }
});
// Manage Users - Delete User
router.delete('/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        // Do not allow admin to delete themselves
        if (userId === req.user.id) {
            res.status(400).json({ message: 'You cannot delete your own administrator account' });
            return;
        }
        const deleted = await db.deleteOne(UserModel, 'users', { _id: userId });
        if (!deleted) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        res.json({ message: 'User account removed successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting user account', error: error.message });
    }
});
export default router;
