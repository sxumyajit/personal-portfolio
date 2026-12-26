import type { PortfolioConfig } from '../types/portfolio'

/**
 * Personal portfolio configuration.
 * Update this file as your skills, projects and experience grow.
 * Only list technologies and achievements you can confidently discuss.
 */
export const portfolio: PortfolioConfig = {
  profile: {
    name: 'Sxumyajit',
    monogram: 'SX',
    role: 'Engineering Student · Aspiring AI/ML Engineer',
    headline: 'Building software, exploring intelligence, and turning ideas into reality.',
    summary:
      'I am an engineering student interested in Artificial Intelligence, Machine Learning and Software Engineering. I enjoy learning how technology works and turning what I learn into practical projects.',
    about: [
      'I am building a strong foundation in programming, computer science and mathematics while exploring the technologies behind modern software and intelligent systems.',
      'My current focus is strengthening Python, problem-solving and object-oriented programming, then applying those foundations to data science and machine learning. I learn best by experimenting, building and improving real projects.',
    ],
    location: 'India',
    timezone: 'Asia/Kolkata',
    availability: {
      active: true,
      label: 'Open to learning, collaboration & internships',
    },
    currentFocus: 'Python · Data Structures · AI / ML foundations',
    metrics: [
      { label: 'Primary Focus', value: 'AI / ML' },
      { label: 'Languages', value: 'Python · C · C++ · Java' },
      { label: 'Learning Style', value: 'Build & experiment' },
      { label: 'GitHub', value: 'sxumyajit' },
    ],
    socials: {
      github: 'https://github.com/sxumyajit',
      linkedin: 'https://www.linkedin.com/in/sxumyajit/',
      email: 'soumyaxjitsahoo@gmail.com',
      resumeUrl: '#contact',
    },
  },

  projects: [
    {
      id: 'library-management',
      title: 'Library Management System',
      tagline: 'An object-oriented program for managing a simple library workflow.',
      category: 'Full-Stack',
      year: '2026',
      featured: true,
      status: 'Active',
      metric: 'Learning project · Object-oriented programming',
      stack: ['Python', 'OOP', 'Classes', 'Inheritance'],
      previewKind: 'library',
      accent: '#d95340',
      overview:
        'A learning project built to practise object-oriented programming by modelling a small library and the people who use it.',
      problem:
        'The project explores how related data and behaviour can be organized into classes instead of keeping an entire program in one procedural flow.',
      architecture: [
        'Uses classes and objects to represent the main parts of a library workflow.',
        'Practises constructors, inheritance and relationships between objects.',
        'Provides a foundation for adding book records, members and borrowing workflows.',
      ],
      highlights: [
        'Practised class design and object initialization.',
        'Explored inheritance and the use of super().',
        'Applied static methods, class methods and abstract methods while learning OOP.',
      ],
    },
    {
      id: 'slot-machine',
      title: 'Slot Machine (Python Practice)',
      tagline: 'A terminal-based game for practising functions, loops and program logic.',
      category: 'Systems',
      year: '2026',
      featured: true,
      status: 'Active',
      metric: 'Learning project · Python fundamentals',
      stack: ['Python', 'Functions', 'Loops', 'Random Module'],
      previewKind: 'slot',
      accent: '#e5e0dc',
      overview:
        'A small command-line game created as a way to practise Python fundamentals and organize interactive program logic.',
      problem:
        'The exercise brings together several beginner programming concepts in one interactive program rather than isolated examples.',
      architecture: [
        'Uses functions to separate input, game logic and balance updates.',
        'Uses the random module to generate symbol combinations.',
        'Uses collections and conditional logic to determine the result of a round.',
      ],
      highlights: [
        'Practised loops, input validation and functions.',
        'Used set operations to reason about matching symbols.',
        'Worked with conditional logic and balance management.',
      ],
    },
    {
      id: 'banking-program',
      title: 'Banking Program',
      tagline: 'A menu-driven Python program for practising functions and input handling.',
      category: 'Systems',
      year: '2026',
      status: 'Active',
      metric: 'Learning project · Programming fundamentals',
      stack: ['Python', 'Functions', 'Try / Except', 'Match'],
      previewKind: 'banking',
      accent: '#c7c1bc',
      overview:
        'A beginner programming project that models a simple banking menu and basic balance operations in the terminal.',
      problem:
        'The project helped practise how to structure a small interactive application and handle different user choices safely.',
      architecture: [
        'Separates menu actions into functions.',
        'Uses loops to keep the program running until the user exits.',
        'Uses try/except and match-case to handle input and menu choices.',
      ],
      highlights: [
        'Practised return values and function organization.',
        'Handled invalid input with exception handling.',
        'Considered edge cases such as negative starting balances.',
      ],
    },
  ],

  skillGroups: [
    {
      title: 'Programming Languages',
      description: 'Languages I have studied and used in coursework and practice projects.',
      items: [
        { name: 'Python', level: 'Proficient', note: 'Fundamentals & OOP practice' },
        { name: 'C', level: 'Familiar' },
        { name: 'C++', level: 'Familiar' },
        { name: 'Java', level: 'Familiar' },
      ],
    },
    {
      title: 'Data & Scientific Computing',
      description: 'Tools being explored for data analysis and machine learning foundations.',
      items: [
        { name: 'NumPy', level: 'Familiar' },
        { name: 'Pandas', level: 'Familiar' },
        { name: 'Matplotlib', level: 'Familiar' },
      ],
    },
    {
      title: 'Tools & Development',
      description: 'Tools used for learning, coding and managing projects.',
      items: [
        { name: 'VS Code', level: 'Proficient' },
        { name: 'Git', level: 'Familiar' },
        { name: 'GitHub', level: 'Familiar' },
      ],
    },
    {
      title: 'Currently Exploring',
      description: 'Areas I am actively developing through study and hands-on practice.',
      items: [
        { name: 'Data Structures & Algorithms', level: 'Familiar' },
        { name: 'Linear Algebra for ML', level: 'Familiar' },
        { name: 'Machine Learning', level: 'Familiar' },
        { name: 'React', level: 'Familiar' },
      ],
    },
  ],

  experience: [
    {
      id: 'education-current',
      role: 'Undergraduate Engineering Student',
      company: 'Education',
      period: 'Currently studying',
      location: 'India',
      type: 'Education',
      summary:
        'Building foundations in programming, engineering and computer science while developing an interest in Artificial Intelligence and Machine Learning.',
      achievements: [
        'Studied programming with C, C++, Python and Java through coursework and independent practice.',
        'Explored linear algebra concepts as preparation for machine learning.',
        'Building practical projects to strengthen programming and problem-solving skills.',
      ],
      technologies: ['Programming', 'Computer Science', 'Mathematics', 'AI / ML'],
    },
    {
      id: 'learning-journey',
      role: 'Independent Learning & Projects',
      company: 'Self-directed',
      period: 'Ongoing',
      location: 'Online',
      type: 'Learning',
      summary:
        'Learning through structured courses, experimentation and small projects, with a long-term goal of working in AI/ML engineering.',
      achievements: [
        'Completed the CS50P Python course.',
        'Studied the Essence of Linear Algebra series by 3Blue1Brown.',
        'Practised Python through small programs and object-oriented projects.',
      ],
      technologies: ['Python', 'OOP', 'Linear Algebra', 'NumPy'],
    },
  ],

  github: {
    username: 'sxumyajit',
    profileUrl: 'https://github.com/sxumyajit',
    enableLiveFetch: true,
    years: [2026, 2025, 2024],
    yearlyTargets: {},
    languages: [],
    pinnedRepos: [],
  },
}
