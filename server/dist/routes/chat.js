import { Router } from 'express';
import { CourseModel } from '../models/index.js';
import { db } from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';
const router = Router();
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            res.status(400).json({ message: 'Message content is required' });
            return;
        }
        const query = message.toLowerCase();
        let reply = "";
        let recommendations = [];
        // Smart regex-based learning responses
        if (query.includes('react') || query.includes('frontend') || query.includes('web')) {
            reply = "React is a popular JavaScript library for building user interfaces. On EduMaster, we highly recommend taking our 'Full-Stack Web Development Bootcamp'. It covers modern React hooks, state management, and JSX syntax!";
            const reactCourse = await db.findOne(CourseModel, 'courses', { slug: 'full-stack-web-development-bootcamp' });
            if (reactCourse)
                recommendations.push(reactCourse);
        }
        else if (query.includes('design') || query.includes('figma') || query.includes('ux') || query.includes('ui')) {
            reply = "Design is all about wireframes, design systems, and responsive spacing. In our 'UX/UI Design Masterclass', Sarah Connor covers everything from Figma auto-layout variables to creating high-fidelity portfolio assets.";
            const designCourse = await db.findOne(CourseModel, 'courses', { slug: 'ux-ui-design-masterclass' });
            if (designCourse)
                recommendations.push(designCourse);
        }
        else if (query.includes('ai') || query.includes('python') || query.includes('machine learning') || query.includes('deep learning')) {
            reply = "Artificial Intelligence is built on calculus, linear algebra, and data layers. The 'Introduction to AI & Deep Learning' course by Andrew Ng teaches regression, backpropagation, and PyTorch convolutional networks.";
            const aiCourse = await db.findOne(CourseModel, 'courses', { slug: 'intro-to-ai-deep-learning' });
            if (aiCourse)
                recommendations.push(aiCourse);
        }
        else if (query.includes('hello') || query.includes('hi ') || query.includes('hey')) {
            reply = "Hello there! I am the EduMaster AI Tutor. How can I help you along your learning journey today? Ask me about React, UI/UX Design, or Python Machine Learning!";
        }
        else if (query.includes('certificate') || query.includes('cert')) {
            reply = "You can earn an official Certificate of Completion by enrolling in a course, finishing all lessons in the syllabus, and passing the course quiz with a score of 70% or higher. Go to your Dashboard to view earned certificates!";
        }
        else if (query.includes('streak') || query.includes('study')) {
            reply = "To keep your study streak active, log into EduMaster and study a lesson every day! Streaks help build micro-habits that lead to successful career changes.";
        }
        else {
            reply = "I'm your EduMaster AI learning assistant! I can guide you on web development, design systems, machine learning modules, and quiz solutions. Try asking: 'What is React?' or 'How do I earn a certificate?'";
            // Recommend random course
            const courses = await db.find(CourseModel, 'courses');
            if (courses.length > 0) {
                recommendations.push(courses[Math.floor(Math.random() * courses.length)]);
            }
        }
        res.json({
            reply,
            recommendations,
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        res.status(500).json({ message: 'AI processing failure', error: error.message });
    }
});
export default router;
