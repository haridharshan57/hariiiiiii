import { Router } from 'express';
import { CourseModel, EnrollmentModel } from '../models/index.js';
import { db } from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';
const router = Router();
// Get all courses with query parameters
router.get('/', async (req, res) => {
    try {
        const { category, level, search, minPrice, maxPrice, rating, sort } = req.query;
        // Fetch all courses
        let courses = await db.find(CourseModel, 'courses');
        // Filter logic
        if (category) {
            courses = courses.filter(c => c.category.toLowerCase() === category.toLowerCase());
        }
        if (level) {
            courses = courses.filter(c => c.level.toLowerCase() === level.toLowerCase());
        }
        if (search) {
            const q = search.toLowerCase();
            courses = courses.filter(c => c.title.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q) ||
                c.instructor.name.toLowerCase().includes(q) ||
                (c.tags && c.tags.some((tag) => tag.toLowerCase().includes(q))));
        }
        if (minPrice !== undefined) {
            courses = courses.filter(c => c.price >= parseFloat(minPrice));
        }
        if (maxPrice !== undefined) {
            courses = courses.filter(c => c.price <= parseFloat(maxPrice));
        }
        if (rating !== undefined) {
            courses = courses.filter(c => c.rating >= parseFloat(rating));
        }
        // Sort logic
        if (sort) {
            if (sort === 'popularity') {
                courses.sort((a, b) => (b.instructor?.studentsCount || 0) - (a.instructor?.studentsCount || 0));
            }
            else if (sort === 'rating') {
                courses.sort((a, b) => b.rating - a.rating);
            }
            else if (sort === 'price-low') {
                courses.sort((a, b) => a.price - b.price);
            }
            else if (sort === 'price-high') {
                courses.sort((a, b) => b.price - a.price);
            }
        }
        res.json(courses);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving courses', error: error.message });
    }
});
// Get a course by ID / Slug
router.get('/:idOrSlug', async (req, res) => {
    try {
        const param = req.params.idOrSlug;
        // First try by ID, then by Slug
        let course = null;
        if (param.length === 24 || param.length === 9) { // standard Mongo ID or Fallback ID lengths
            course = await db.findById(CourseModel, 'courses', param);
        }
        if (!course) {
            course = await db.findOne(CourseModel, 'courses', { slug: param });
        }
        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }
        res.json(course);
    }
    catch (error) {
        res.status(500).json({ message: 'Error retrieving course details', error: error.message });
    }
});
// Check enrollment status
router.get('/:courseId/enrollment-status', authMiddleware, async (req, res) => {
    try {
        const enrollment = await db.findOne(EnrollmentModel, 'enrollments', {
            userId: req.user.id,
            courseId: req.params.courseId
        });
        res.json({
            isEnrolled: !!enrollment,
            enrollment: enrollment || null
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error checking enrollment status', error: error.message });
    }
});
// Enroll in a course
router.post('/:courseId/enroll', authMiddleware, async (req, res) => {
    try {
        const courseId = req.params.courseId;
        // Check if course exists
        const course = await db.findById(CourseModel, 'courses', courseId);
        if (!course) {
            res.status(404).json({ message: 'Course not found' });
            return;
        }
        // Check if already enrolled
        const existingEnrollment = await db.findOne(EnrollmentModel, 'enrollments', {
            userId: req.user.id,
            courseId
        });
        if (existingEnrollment) {
            res.status(400).json({ message: 'You are already enrolled in this course', enrollment: existingEnrollment });
            return;
        }
        // Create new enrollment
        const newEnrollment = await db.create(EnrollmentModel, 'enrollments', {
            userId: req.user.id,
            courseId,
            progress: 0,
            completedLessons: [],
            quizScores: {},
            certificateIssued: false
        });
        res.status(201).json({
            message: 'Enrollment successful!',
            enrollment: newEnrollment
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error enrolling in course', error: error.message });
    }
});
// Submit a review for a course
router.post('/:courseId/reviews', authMiddleware, async (req, res) => {
    try {
        const courseId = req.params.courseId;
        const { rating, comment, userName, userAvatar } = req.body;
        if (!rating || !comment) {
            res.status(400).json({ message: 'Rating and comment are required' });
            return;
        }
        const course = await db.findById(CourseModel, 'courses', courseId);
        if (!course) {
            res.status(404).json({ message: 'Course not found' });
            return;
        }
        const newReview = {
            user: userName || 'Anonymous Student',
            avatar: userAvatar || '',
            rating: parseFloat(rating),
            comment,
            createdAt: new Date().toISOString()
        };
        const updatedReviews = [...(course.reviews || []), newReview];
        const totalRating = updatedReviews.reduce((acc, curr) => acc + curr.rating, 0);
        const averageRating = parseFloat((totalRating / updatedReviews.length).toFixed(1));
        const updatedCourse = await db.findOneAndUpdate(CourseModel, 'courses', { _id: courseId }, {
            reviews: updatedReviews,
            reviewsCount: updatedReviews.length,
            rating: averageRating
        });
        res.status(201).json({
            message: 'Review submitted successfully',
            course: updatedCourse
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error submitting review', error: error.message });
    }
});
export default router;
