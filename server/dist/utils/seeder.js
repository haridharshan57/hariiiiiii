import bcryptjs from 'bcryptjs';
import { db } from '../config/db.js';
import { UserModel, CourseModel, QuizModel } from '../models/index.js';
export async function seedDatabase() {
    try {
        // 1. Seed Users if empty
        const userCount = await db.count(UserModel, 'users');
        if (userCount === 0) {
            console.log('Seeding initial users...');
            const hashedPassword = await bcryptjs.hash('password123', 10);
            // Admin
            await db.create(UserModel, 'users', {
                name: 'Jane Doe Admin',
                email: 'admin@edumaster.com',
                password: hashedPassword,
                role: 'admin',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
                phone: '+15550199',
                bio: 'EduMaster Head Administrator and Curriculum Coordinator.',
                goals: ['Manage platform metrics', 'Add high quality courses'],
                learningStreak: 12,
                lastActiveDate: new Date().toISOString().split('T')[0]
            });
            // Student
            await db.create(UserModel, 'users', {
                name: 'Alex Johnson',
                email: 'student@edumaster.com',
                password: hashedPassword,
                role: 'student',
                avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                phone: '+15550143',
                bio: 'Enthusiastic developer and lifelong learner.',
                goals: ['Learn Full-Stack Development', 'Get a React Certification'],
                learningStreak: 3,
                lastActiveDate: new Date().toISOString().split('T')[0]
            });
        }
        // 2. Seed Courses if empty
        const courseCount = await db.count(CourseModel, 'courses');
        if (courseCount === 0) {
            console.log('Seeding initial courses...');
            const seedCourses = [
                {
                    title: 'Full-Stack Web Development Bootcamp',
                    description: 'Master HTML5, CSS3, JavaScript ES6, React, Node.js, Express, and MongoDB. Build real-world full-stack web applications and deploy them like a professional.',
                    slug: 'full-stack-web-development-bootcamp',
                    thumbnail: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800',
                    instructor: {
                        name: 'Angela Yu',
                        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
                        bio: 'Lead Developer & Programming Bootcamp Instructor. Taught over 1M students code.',
                        studentsCount: 450000,
                        coursesCount: 8
                    },
                    rating: 4.8,
                    reviewsCount: 1240,
                    duration: 42,
                    lessonsCount: 6,
                    price: 94.99,
                    category: 'Development',
                    level: 'Beginner',
                    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript'],
                    learningOutcomes: [
                        'Build responsive frontends using React and modern CSS styles',
                        'Develop RESTful APIs using Express.js and Node.js',
                        'Perform CRUD database operations with MongoDB and Mongoose',
                        'Understand web security, JWT authentication, and route guards',
                        'Deploy full-stack applications to cloud platforms'
                    ],
                    syllabus: [
                        {
                            id: 'm1',
                            title: 'Module 1: Getting Started & Web Architecture',
                            duration: '3 hours',
                            lessons: [
                                { id: 'm1_l1', title: 'Course Overview & Learning Strategy', duration: '15 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Intro_PDF.pdf'] },
                                { id: 'm1_l2', title: 'How the Web Works: Clients, Servers & DNS', duration: '25 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Architecture_Guide.pdf'] }
                            ]
                        },
                        {
                            id: 'm2',
                            title: 'Module 2: Frontend Fundamentals with React',
                            duration: '15 hours',
                            lessons: [
                                { id: 'm2_l1', title: 'Introduction to React & JSX', duration: '35 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['React_JSX_Slides.pdf'] },
                                { id: 'm2_l2', title: 'React Hooks: State & Side Effects', duration: '45 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Hooks_CheatSheet.md'] }
                            ]
                        },
                        {
                            id: 'm3',
                            title: 'Module 3: Backend Development with Node & Express',
                            duration: '12 hours',
                            lessons: [
                                { id: 'm3_l1', title: 'Node.js Core Modules & NPM Ecosystem', duration: '30 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Node_NPM_Basics.pdf'] },
                                { id: 'm3_l2', title: 'Building RESTful APIs with Express', duration: '50 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Express_Routing_Notes.md'] }
                            ]
                        }
                    ],
                    reviews: [
                        { user: 'Sarah Miller', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', rating: 5, comment: 'Absolutely spectacular. Angela Yu covers complex topics in such an accessible way!' },
                        { user: 'David Chen', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', rating: 4, comment: 'Great depth on React. The backend section could have slightly more MongoDB exercises, but overall fantastic.' }
                    ]
                },
                {
                    title: 'UX/UI Design Masterclass: Figma to Portfolio',
                    description: 'Learn layout theory, wireframing, color systems, modern typography, component states, and interactive prototyping in Figma. Create professional UI assets.',
                    slug: 'ux-ui-design-masterclass',
                    thumbnail: 'https://images.unsplash.com/photo-1561070791-26c113006238?w=800',
                    instructor: {
                        name: 'Sarah Connor',
                        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
                        bio: 'Senior UX Designer & Design Mentor. Formally worked at Google and Airbnb.',
                        studentsCount: 95000,
                        coursesCount: 3
                    },
                    rating: 4.7,
                    reviewsCount: 480,
                    duration: 24,
                    lessonsCount: 4,
                    price: 84.99,
                    category: 'Design',
                    level: 'Intermediate',
                    tags: ['Figma', 'UI Design', 'UX Research', 'Prototyping'],
                    learningOutcomes: [
                        'Perform user research, create user personas and map user flows',
                        'Master Figma variables, auto-layout, and interactive components',
                        'Build consistent, accessible design systems (WCAG alignment)',
                        'Create interactive high-fidelity prototypes and prepare files for handoff'
                    ],
                    syllabus: [
                        {
                            id: 'fig1',
                            title: 'Module 1: UX Foundations & User Research',
                            duration: '4 hours',
                            lessons: [
                                { id: 'fig1_l1', title: 'What is UX Design? The Double Diamond Lifecycle', duration: '20 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Double_Diamond_Model.pdf'] },
                                { id: 'fig1_l2', title: 'Conducting User Interviews & Synthesis', duration: '40 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Interview_Template.xlsx'] }
                            ]
                        },
                        {
                            id: 'fig2',
                            title: 'Module 2: Figma Hands-On & Design Systems',
                            duration: '8 hours',
                            lessons: [
                                { id: 'fig2_l1', title: 'Mastering Auto-Layout v5 in Figma', duration: '35 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['AutoLayout_Practice.fig'] },
                                { id: 'fig2_l2', title: 'Designing Color Tokens and Typography Styles', duration: '30 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['StyleGuide_Starter.fig'] }
                            ]
                        }
                    ],
                    reviews: [
                        { user: 'Emma Watson', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', rating: 5, comment: 'Sarah is an amazing teacher. The auto-layout tutorial alone was worth the course price!' }
                    ]
                },
                {
                    title: 'Introduction to AI & Deep Learning with Python',
                    description: 'A mathematical and practical introduction to Machine Learning, Neural Networks, Computer Vision, and Natural Language Processing using PyTorch and Python.',
                    slug: 'intro-to-ai-deep-learning',
                    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800',
                    instructor: {
                        name: 'Andrew Ng',
                        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
                        bio: 'Co-founder of Coursera & Stanford Adjunct Professor. Worldwide AI pioneer.',
                        studentsCount: 2100000,
                        coursesCount: 5
                    },
                    rating: 4.9,
                    reviewsCount: 3500,
                    duration: 38,
                    lessonsCount: 4,
                    price: 119.99,
                    category: 'Data Science',
                    level: 'Beginner',
                    tags: ['Python', 'Machine Learning', 'PyTorch', 'Neural Networks'],
                    learningOutcomes: [
                        'Understand key mathematical concepts behind neural weight adjustments',
                        'Code regression and classification algorithms from scratch in Python',
                        'Build, train, and validate Deep Neural Networks utilizing PyTorch',
                        'Design Convolutional Networks for image classification tasks'
                    ],
                    syllabus: [
                        {
                            id: 'ai1',
                            title: 'Module 1: Machine Learning Core Principles',
                            duration: '6 hours',
                            lessons: [
                                { id: 'ai1_l1', title: 'Linear Regression & Gradient Descent', duration: '40 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Linear_Regression_Math.pdf'] },
                                { id: 'ai1_l2', title: 'Logistic Regression & Binary Classification', duration: '45 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['Logistic_Reg_Code.zip'] }
                            ]
                        },
                        {
                            id: 'ai2',
                            title: 'Module 2: Neural Networks & PyTorch Fundamentals',
                            duration: '10 hours',
                            lessons: [
                                { id: 'ai2_l1', title: 'Introduction to Tensors and Autograd', duration: '30 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['PyTorch_Tensor_Cheatsheet.md'] },
                                { id: 'ai2_l2', title: 'Building your First Multi-Layer Perceptron (MLP)', duration: '50 mins', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', resources: ['MLP_Notebook.ipynb'] }
                            ]
                        }
                    ],
                    reviews: [
                        { user: 'Robert Downey', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', rating: 5, comment: 'Simply the gold standard for starting AI education. Highly recommend!' }
                    ]
                }
            ];
            for (const course of seedCourses) {
                const createdCourse = await db.create(CourseModel, 'courses', course);
                // Seed corresponding Quiz for the course
                await db.create(QuizModel, 'quizzes', {
                    courseId: createdCourse._id.toString(),
                    title: `${course.title} Evaluation Quiz`,
                    totalPoints: 100,
                    questions: [
                        {
                            question: 'Which of the following is NOT a core component of web architecture?',
                            options: ['DNS Server', 'Web Client', 'Docker Swarm Daemon', 'Web App Server'],
                            correctAnswerIndex: 2
                        },
                        {
                            question: 'What React Hook is used to trigger asynchronous network requests or side-effects?',
                            options: ['useState', 'useRef', 'useEffect', 'useMemo'],
                            correctAnswerIndex: 2
                        },
                        {
                            question: 'Which Express method is used to parse JSON payloads in request bodies?',
                            options: ['express.urlencoded()', 'express.json()', 'app.use(cors())', 'bodyParser.text()'],
                            correctAnswerIndex: 1
                        },
                        {
                            question: 'What is the purpose of Mongoose in a Node/Express backend?',
                            options: ['It builds front-end React components', 'It acts as an Object Data Modeling (ODM) library for MongoDB', 'It serves static client bundles', 'It manages CSS tailwind styling'],
                            correctAnswerIndex: 1
                        }
                    ]
                });
            }
        }
    }
    catch (error) {
        console.error('Error seeding database:', error);
    }
}
