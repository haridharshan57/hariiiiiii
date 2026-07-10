import React, { createContext, useContext, useState } from 'react';

type Language = 'en' | 'es' | 'fr';

const translations = {
  en: {
    dashboard: 'Dashboard',
    courses: 'Courses',
    explore: 'Explore',
    profile: 'Profile',
    admin: 'Admin Panel',
    logout: 'Log Out',
    login: 'Log In',
    signup: 'Sign Up',
    welcomeBack: 'Welcome Back',
    trendingCourses: 'Trending Courses',
    streak: 'Streak',
    learningProgress: 'Learning Progress',
    completed: 'Completed',
    ongoing: 'Ongoing',
    certificates: 'Certificates',
    quizScores: 'Quiz Scores',
    aiTutor: 'AI Tutor',
    askTutor: 'Ask the EduMaster AI Tutor anything...',
    popularCategories: 'Popular Categories',
    popularInstructors: 'Featured Instructors',
    enrollNow: 'Enroll Now',
    darkmode: 'Dark Mode',
    lightmode: 'Light Mode',
    language: 'Language',
  },
  es: {
    dashboard: 'Panel de Control',
    courses: 'Cursos',
    explore: 'Explorar',
    profile: 'Perfil',
    admin: 'Admin Panel',
    logout: 'Cerrar Sesión',
    login: 'Iniciar Sesión',
    signup: 'Registrarse',
    welcomeBack: 'Bienvenido de nuevo',
    trendingCourses: 'Cursos de Tendencia',
    streak: 'Racha de Aprendizaje',
    learningProgress: 'Progreso de Aprendizaje',
    completed: 'Completado',
    ongoing: 'En Curso',
    certificates: 'Certificados',
    quizScores: 'Puntajes de Cuestionario',
    aiTutor: 'Tutor de IA',
    askTutor: 'Pregúntale a EduMaster AI Tutor cualquier cosa...',
    popularCategories: 'Categorías Populares',
    popularInstructors: 'Instructores Destacados',
    enrollNow: 'Inscribirse Ahora',
    darkmode: 'Modo Oscuro',
    lightmode: 'Modo Claro',
    language: 'Idioma',
  },
  fr: {
    dashboard: 'Tableau de bord',
    courses: 'Cours',
    explore: 'Explorer',
    profile: 'Profil',
    admin: 'Admin Panel',
    logout: 'Se Déconnecter',
    login: 'Se Connecter',
    signup: 'S\'inscrire',
    welcomeBack: 'Bon retour',
    trendingCourses: 'Cours Tendances',
    streak: 'Série d\'étude',
    learningProgress: 'Progression de l\'apprentissage',
    completed: 'Terminé',
    ongoing: 'En cours',
    certificates: 'Certificats',
    quizScores: 'Scores des quiz',
    aiTutor: 'Tutorat IA',
    askTutor: 'Demandez n\'importe quoi au tuteur IA d\'EduMaster...',
    popularCategories: 'Catégories Populaires',
    popularInstructors: 'Instructeurs Vedettes',
    enrollNow: 'S\'inscrire maintenant',
    darkmode: 'Mode Sombre',
    lightmode: 'Mode Clair',
    language: 'Langue',
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('edumaster_lang');
    if (saved === 'en' || saved === 'es' || saved === 'fr') return saved;
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('edumaster_lang', lang);
  };

  const t = (key: keyof typeof translations.en): string => {
    return translations[language][key] || translations.en[key] || '';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
