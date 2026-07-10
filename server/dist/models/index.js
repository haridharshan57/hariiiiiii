import mongoose, { Schema } from 'mongoose';
// User Schema
const UserSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    avatar: { type: String, default: '' },
    phone: { type: String, default: '' },
    bio: { type: String, default: '' },
    goals: { type: [String], default: [] },
    savedCourses: { type: [String], default: [] },
    learningStreak: { type: Number, default: 0 },
    lastActiveDate: { type: String, default: '' }
}, { timestamps: true });
export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
// Course Schema
const LessonSchema = new Schema({
    id: { type: String, required: true },
    title: { type: String, required: true },
    duration: { type: String, required: true }, // e.g. "12 mins"
    videoUrl: { type: String, default: '' },
    resources: { type: [String], default: [] } // array of download link names
});
const ModuleSchema = new Schema({
    id: { type: String, required: true },
    title: { type: String, required: true },
    duration: { type: String, required: true },
    lessons: { type: [LessonSchema], default: [] }
});
const ReviewSchema = new Schema({
    user: { type: String, required: true },
    avatar: { type: String, default: '' },
    rating: { type: Number, required: true },
    comment: { type: String, default: '' },
    createdAt: { type: String, default: () => new Date().toISOString() }
});
const CourseSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    thumbnail: { type: String, required: true },
    instructor: {
        name: { type: String, required: true },
        avatar: { type: String, default: '' },
        bio: { type: String, default: '' },
        studentsCount: { type: Number, default: 0 },
        coursesCount: { type: Number, default: 0 }
    },
    rating: { type: Number, default: 4.5 },
    reviewsCount: { type: Number, default: 0 },
    duration: { type: Number, required: true }, // in hours
    lessonsCount: { type: Number, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    tags: { type: [String], default: [] },
    syllabus: { type: [ModuleSchema], default: [] },
    reviews: { type: [ReviewSchema], default: [] },
    learningOutcomes: { type: [String], default: [] }
}, { timestamps: true });
export const CourseModel = mongoose.models.Course || mongoose.model('Course', CourseSchema);
// Enrollment Schema
const EnrollmentSchema = new Schema({
    userId: { type: String, required: true },
    courseId: { type: String, required: true },
    progress: { type: Number, default: 0 }, // percentage 0 - 100
    completedLessons: { type: [String], default: [] }, // array of lesson IDs
    quizScores: { type: Map, of: Number, default: {} }, // quizId -> score
    certificateIssued: { type: Boolean, default: false }
}, { timestamps: true });
export const EnrollmentModel = mongoose.models.Enrollment || mongoose.model('Enrollment', EnrollmentSchema);
// Quiz Schema
const QuestionSchema = new Schema({
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswerIndex: { type: Number, required: true }
});
const QuizSchema = new Schema({
    courseId: { type: String, required: true },
    title: { type: String, required: true },
    questions: { type: [QuestionSchema], required: true },
    totalPoints: { type: Number, default: 100 }
}, { timestamps: true });
export const QuizModel = mongoose.models.Quiz || mongoose.model('Quiz', QuizSchema);
// Certificate Schema
const CertificateSchema = new Schema({
    studentName: { type: String, required: true },
    courseName: { type: String, required: true },
    issueDate: { type: String, required: true },
    certificateId: { type: String, required: true, unique: true },
    qrCodeString: { type: String, required: true }
}, { timestamps: true });
export const CertificateModel = mongoose.models.Certificate || mongoose.model('Certificate', CertificateSchema);
// Notification Schema
const NotificationSchema = new Schema({
    userId: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'success', 'warning'], default: 'info' },
    read: { type: Boolean, default: false }
}, { timestamps: true });
export const NotificationModel = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
