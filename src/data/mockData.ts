import { PlacementAnalysisResult, SampleProfilePreset } from '../types';

export const SAMPLE_PRESETS: SampleProfilePreset[] = [
  {
    id: 'sde-google',
    title: 'Software Development Engineer (SDE) — Google / Tech Giant',
    company: 'Google',
    role: 'Software Development Engineer (Campus Graduate)',
    resumeFileName: 'Sample_SDE_Resume.pdf',
    resumeFileSize: 148200,
    extractedText: `SAMPLE CANDIDATE (SDE TRACK)
Bangalore, India | demo.candidate@example.edu | +91 98765 43210 | linkedin.com/in/demo-candidate | github.com/demo-candidate

EDUCATION
Bachelor of Technology in Computer Science & Engineering
National Institute of Technology (NIT) | CGPA: 8.85 / 10.0 | 2021 – 2025 (Expected)
Relevant Coursework: Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, Computer Networks

TECHNICAL SKILLS
• Programming Languages: C++, Java, Python, JavaScript, TypeScript, SQL
• Frameworks & Web: React.js, Node.js, Express.js, Tailwind CSS, HTML5, CSS3
• Databases & Tooling: PostgreSQL, MongoDB, Git, GitHub, Linux/Bash, Docker (Basics), Postman
• Core CS: DSA (350+ LeetCode problems solved), OOP Concepts, System Architecture Basics

PROJECTS
1. Campus Connect — Student Event & Resource Hub (React, Node.js, PostgreSQL)
• Developed a full-stack web application using React.js, Node.js, Express, and PostgreSQL to streamline campus announcements and club registrations for 4,000+ students.
• Designed relational database schemas with indexed queries, reducing query response times by 35%.
• Implemented JWT authentication and role-based access control for club heads and student attendees.

2. Distributed File Sync Utility (C++, POSIX Sockets, Multithreading)
• Built a lightweight multithreaded client-server file synchronization tool in C++ utilizing POSIX sockets.
• Handled concurrent connections with worker thread pools and mutex locks to prevent race conditions.

3. Algorithm Visualizer Platform (React, Canvas, Algorithms)
• Built an interactive React application visualizing pathfinding (Dijkstra, A*) and sorting algorithms.
• Deployed on Vercel with responsive mobile-first design.

ACHIEVEMENTS & EXTRACURRICULARS
• Knight on LeetCode (Max Rating 1940); Solved 350+ algorithmic challenges.
• Finalist, Inter-College Hackathon 2024 (Top 10 out of 120 teams).
• Technical Lead, Campus Open Source & Coding Club (Conducted peer DSA workshops for 150+ juniors).`,
    aiAnalysis: {
      candidateName: 'Sample Candidate (SDE Track)',
      cgpa: '8.85 / 10.0',
      skills: [
        'C++', 'Java', 'Python', 'JavaScript', 'TypeScript', 'SQL',
        'React.js', 'Node.js', 'Express.js', 'Tailwind CSS', 'HTML5', 'CSS3',
        'PostgreSQL', 'MongoDB', 'Git', 'GitHub', 'Linux/Bash', 'Docker (Basics)', 'Postman',
        'Data Structures & Algorithms (DSA)', 'Object-Oriented Programming (OOP)', 'System Architecture Basics'
      ],
      education: [
        {
          degree: 'Bachelor of Technology in Computer Science & Engineering',
          institution: 'National Institute of Technology (NIT)',
          year: '2021 – 2025 (Expected)',
          details: 'Relevant Coursework: Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, Computer Networks'
        }
      ],
      projects: [
        {
          title: 'Campus Connect — Student Event & Resource Hub',
          description: 'Developed a full-stack web application using React.js, Node.js, Express, and PostgreSQL to streamline campus announcements and club registrations for 4,000+ students. Designed indexed relational schemas reducing query response times by 35%.',
          technologies: ['React', 'Node.js', 'Express', 'PostgreSQL', 'JWT']
        },
        {
          title: 'Distributed File Sync Utility',
          description: 'Built a lightweight multithreaded client-server file synchronization tool in C++ utilizing POSIX sockets, worker thread pools, and mutex locks.',
          technologies: ['C++', 'POSIX Sockets', 'Multithreading']
        },
        {
          title: 'Algorithm Visualizer Platform',
          description: 'Built an interactive React application visualizing pathfinding (Dijkstra, A*) and sorting algorithms with responsive canvas UI.',
          technologies: ['React', 'Canvas', 'Algorithms']
        }
      ],
      workExperience: [
        {
          role: 'Not found',
          organization: 'Not found',
          duration: 'Not found',
          highlights: ['Not found']
        }
      ],
      certifications: [
        'Not found'
      ],
      summary: 'Computer Science undergraduate with strong competitive programming background (350+ LeetCode problems), solid full-stack project portfolio in React/Node/PostgreSQL, and core CS fundamentals.'
    },
    jobDescription: `Job Title: Software Development Engineer (Campus Graduate)
Company: Google
Location: Bangalore / Hyderabad / Remote Eligible

Qualifications:
- Bachelor's or Master's degree in Computer Science, related technical field or equivalent practical experience.
- Strong foundational knowledge in Data Structures and Algorithms (C++, Java, or Python).
- Experience with full-stack web development, RESTful APIs, and distributed systems.
- Familiarity with Cloud platforms (GCP / AWS), Docker containers, and CI/CD pipelines.
- Knowledge of relational databases (PostgreSQL/MySQL) and NoSQL (MongoDB/Redis).
- Proven track record of personal projects, competitive programming, or open-source contributions.
- Excellent problem-solving, analytical, and collaborative communication skills.`,
    result: {
      overallScore: 84,
      matchStatus: 'High Match',
      summaryHeadline: 'Strong technical fit for SDE campus hiring with solid algorithmic foundation',
      summaryText: 'The candidate demonstrates rigorous CS fundamentals (DSA in C++ and Java) and good hands-on full-stack projects. Primary opportunities to achieve higher placement readiness include formalizing cloud deployment architecture (Docker/GCP) and detailing system design trade-offs in project bullet points.',
      analyzedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      targetCompany: 'Google',
      targetRole: 'Software Development Engineer (Campus Graduate)',
      resumeFileName: 'Sample_SDE_Resume.pdf',
      skillsMatchPercentage: 86,
      atsReadabilityScore: 92,
      isDemoPreview: true,
      recommendedKeywords: [
        'Data Structures & Algorithms',
        'C++',
        'System Design',
        'PostgreSQL',
        'RESTful APIs',
        'Docker',
        'Google Cloud Platform',
        'CI/CD Pipelines',
        'Redis Caching',
        'Microservices'
      ],
      skillBreakdown: [
        {
          category: 'Core Computer Science & DSA',
          matched: ['Data Structures', 'Algorithms', 'C++', 'Java', 'OOP Concepts', 'Time & Space Complexity Analysis'],
          missing: ['Advanced Dynamic Programming Optimization'],
          score: 90
        },
        {
          category: 'Web & Backend Development',
          matched: ['RESTful APIs', 'Node.js', 'React.js', 'PostgreSQL', 'Express.js'],
          missing: ['Microservices Architecture', 'gRPC'],
          score: 82
        },
        {
          category: 'Cloud, DevOps & Tooling',
          matched: ['Git/GitHub', 'Linux Shell', 'Docker Basics'],
          missing: ['Google Cloud Platform (GCP)', 'Kubernetes Orchestration', 'CI/CD Pipelines'],
          score: 68
        },
        {
          category: 'Database & Caching',
          matched: ['PostgreSQL', 'MongoDB', 'Database Indexing'],
          missing: ['Redis In-Memory Caching'],
          score: 80
        }
      ],
      strongSkills: [
        {
          name: 'Data Structures & Algorithms',
          context: 'Solved 350+ LeetCode problems; strong mastery of Trees, Graphs, and Greedy Algorithms.',
          proficiency: 'Advanced',
          matchLevel: 'Direct Match'
        },
        {
          name: 'C++ / Object Oriented Programming',
          context: 'Used in competitive programming and academic core operating systems coursework.',
          proficiency: 'Advanced',
          matchLevel: 'Direct Match'
        },
        {
          name: 'Full-Stack Web (React + Node.js)',
          context: 'Built campus event management portal with authentication and relational data schema.',
          proficiency: 'Proficient',
          matchLevel: 'Direct Match'
        },
        {
          name: 'PostgreSQL & SQL Design',
          context: 'Structured multi-table schema with indexed foreign keys and ACID transaction handling.',
          proficiency: 'Proficient',
          matchLevel: 'Direct Match'
        }
      ],
      missingSkills: [
        {
          name: 'Google Cloud Platform (GCP) or AWS',
          impact: 'High',
          reason: 'Job description lists cloud familiarity as preferred qualification for campus SDEs.',
          learningTime: '1 - 2 weeks',
          recommendedResource: 'Deploy existing React+Node full-stack project on Google Cloud Run with Cloud SQL.'
        },
        {
          name: 'Redis In-Memory Caching',
          impact: 'Medium',
          reason: 'High-frequency systems at Google emphasize caching strategies and latency reduction.',
          learningTime: '3 - 5 days',
          recommendedResource: 'Integrate Redis caching layer into REST API endpoints to demonstrate cache hit/miss logic.'
        },
        {
          name: 'CI/CD Automated Pipelines',
          impact: 'Medium',
          reason: 'Automated testing and continuous delivery workflows are expected in modern team engineering.',
          learningTime: '3 - 4 days',
          recommendedResource: 'Add GitHub Actions workflow running unit tests (Jest/Mocha) on pull requests.'
        }
      ],
      keyStrengths: [
        {
          title: 'Algorithmic Problem-Solving Discipline',
          description: 'Strong candidate profile in online coding platforms (top 8% in campus code-a-thons).',
          evidence: 'Validated through consistent project performance and foundational DSA coursework.'
        },
        {
          title: 'Practical Production-Style Project',
          description: 'Engineered a real-world web application with user authentication, role controls, and SQL queries.',
          evidence: 'GitHub repository showcases clean modular code, commit history, and README setup.'
        },
        {
          title: 'High ATS Compatibility & Layout Hygiene',
          description: 'Resume structure is single-column, standard font, free of parsing blockers, scoring 92/100.',
          evidence: 'Standard section headers (Education, Experience, Projects, Skills) parsed smoothly.'
        }
      ],
      actionableSuggestions: [
        {
          id: 'act-1',
          priority: 'P1',
          area: 'Resume Impact',
          currentObservation: 'Project bullet reads: "Worked on frontend and backend for campus management portal."',
          suggestion: 'Quantify metrics using the Google XYZ Formula: Accomplished [X], as measured by [Y], by doing [Z].',
          exampleSnippet: 'Architected full-stack event portal supporting 1,200+ active student users, reducing registration processing time by 45% using optimized PostgreSQL indexing.'
        },
        {
          id: 'act-2',
          priority: 'P1',
          area: 'Keywords / ATS',
          currentObservation: 'Missing prominent keywords: Cloud Deployment, Docker Containerization, CI/CD.',
          suggestion: 'Deploy one existing project to Docker & Cloud Run, then list these exact technical keywords in the Technical Skills header.',
          exampleSnippet: 'Tools & DevOps: Docker, Git, GitHub Actions (CI/CD), GCP Cloud Run, Postman, Linux'
        },
        {
          id: 'act-3',
          priority: 'P2',
          area: 'Interview Alignment',
          currentObservation: 'Interviewers will focus heavily on System Design and Big-O efficiency trade-offs.',
          suggestion: 'Prepare 2-minute elevator pitches explaining time/space complexities and architectural decisions made in your top 2 projects.'
        }
      ],
      preparationRoadmap: [
        {
          period: 'Week 1: Core DSA & LeetCode Sprints',
          focus: 'Recursion, Graphs (BFS/DFS), Dynamic Programming, and Topological Sort.',
          milestones: [
            'Solve 15 medium problems on Binary Trees and Graph Traversals',
            'Time yourself (20-25 mins per question with dry-run explanation)',
            'Review Bit Manipulation and Two-Pointer sliding window techniques'
          ]
        },
        {
          period: 'Week 2: Cloud Integration & Resume Metric Revamp',
          focus: 'Dockerize project, set up GitHub Actions CI, rewrite resume bullets with metrics.',
          milestones: [
            'Containerize full-stack application using Docker & Docker Compose',
            'Deploy live demo on Cloud Run or Render with live URL in resume header',
            'Update resume bullet points using quantified impact statements'
          ]
        },
        {
          period: 'Week 3: Low-Level Design & CS Fundamentals',
          focus: 'Operating Systems, DBMS concurrency/indexing, Computer Networks, OOP Design Patterns.',
          milestones: [
            'Revise ACID properties, Normalization vs Denormalization, B+ Trees indexing',
            'Review OS Threading, Deadlocks, Virtual Memory, and Process Scheduling',
            'Practice 3 Low-Level Design patterns (Factory, Singleton, Observer)'
          ]
        },
        {
          period: 'Week 4: Mock Technical & Behavioral Rounds',
          focus: 'Live whiteboard coding simulation and STAR-method behavioral storytelling.',
          milestones: [
            'Conduct 2 peer mock interviews focusing on verbalizing thought process',
            'Draft STAR stories for "Overcoming technical roadblocks" and "Team conflict"',
            'Final polish of the 60-second "Tell me about yourself" technical elevator pitch'
          ]
        }
      ],
      mockInterviewQuestions: [
        {
          question: 'How do list comprehensions, generators, and iterators differ in Python memory management, and when would you use yield over return?',
          category: 'Python',
          reasonForAsking: 'Evaluates depth of Python runtime knowledge, memory efficiency, and streaming large data chunks.',
          idealAnswerTip: 'Explain that generators evaluate lazily yielding one item at a time without allocating full lists in memory (O(1) memory overhead).'
        },
        {
          question: 'Given an employee salary table, write a query using window functions to find the top 2 highest-paid employees in each department.',
          category: 'SQL',
          reasonForAsking: 'Tests competency with analytical SQL, DENSE_RANK() vs RANK(), and PARTITION BY logic.',
          idealAnswerTip: 'Use a Common Table Expression (CTE) with DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) where rank <= 2.'
        },
        {
          question: 'Explain the bias-variance tradeoff and how techniques like regularization (L1 Lasso vs L2 Ridge) prevent model overfitting.',
          category: 'Machine Learning',
          reasonForAsking: 'Checks foundational understanding of predictive modeling generalization and loss functions.',
          idealAnswerTip: 'High bias causes underfitting; high variance causes overfitting. L1 drives coefficients to zero (feature selection); L2 penalizes large weights.'
        },
        {
          question: 'Given an array of integers representing course dependencies, design an algorithm to find a valid ordering to finish all courses or detect a cycle.',
          category: 'DSA',
          reasonForAsking: 'Standard technical interview problem testing Graph modeling, Kahn Topological Sort (BFS) or DFS cycle detection.',
          idealAnswerTip: 'Compute in-degrees of all nodes, use a queue with in-degree 0 nodes, and decrement neighbor counts. Time complexity O(V + E).'
        },
        {
          question: 'Tell me about a challenging technical roadblock you encountered in a team project. How did you diagnose the issue and align the team?',
          category: 'HR',
          reasonForAsking: 'Evaluates behavioral maturity, root-cause troubleshooting, conflict resolution, and communication.',
          idealAnswerTip: 'Structure with STAR: Situation (tight deadline), Task (bug fixing), Action (collaborative debugging/profiling), Result (delivered on time).'
        }
      ]
    }
  },
  {
    id: 'data-analyst-deloitte',
    title: 'Data Analyst / BI Associate — Deloitte / Consulting',
    company: 'Deloitte',
    role: 'Associate Analyst — Business & Data Analytics',
    resumeFileName: 'Sample_Data_Analytics_Resume.pdf',
    resumeFileSize: 162400,
    extractedText: `SAMPLE CANDIDATE (DATA ANALYTICS TRACK)
Mumbai, India | demo.analytics@example.edu | +91 98123 45678 | linkedin.com/in/demo-analytics | github.com/demo-analytics

EDUCATION
Bachelor of Technology in Information Technology
Mumbai University | CGPA: 8.70 / 10.0 | 2021 – 2025 (Expected)
Relevant Coursework: Business Analytics, Database Management, Statistics & Probability, Applied Machine Learning, Data Warehousing

TECHNICAL SKILLS
• Programming & Scripting: Python (Pandas, NumPy, Matplotlib, Seaborn), SQL (MySQL, PostgreSQL), R (Basics)
• BI & Analytics Tools: Power BI (DAX, Dashboards), Tableau, Excel (VLOOKUP, Pivot Tables, Solver), Jupyter Notebooks
• Core Competencies: Exploratory Data Analysis (EDA), Statistical Hypothesis Testing, Data Cleansing, KPI Dashboarding, Data Storytelling

PROJECTS
1. E-Commerce Sales Performance & Customer Segmentation Dashboard (Python, Power BI, SQL)
• Analyzed 500,000+ transactional records using Python (Pandas) and engineered RFM segmentation to identify high-value customer clusters.
• Built an interactive Power BI dashboard tracking monthly recurring revenue, customer churn, and regional sales KPIs.

2. Healthcare Appointment No-Show Prediction & EDA (Python, Pandas, Seaborn)
• Performed end-to-end data cleaning and exploratory analysis on 110k patient clinic records.
• Formulated correlation matrices and feature importance rankings using Python and Seaborn.

3. Supply Chain Inventory SQL Optimization (SQL, Window Functions)
• Wrote advanced SQL queries featuring window functions (RANK, LEAD, LAG) and CTEs to identify inventory reorder thresholds.

ACHIEVEMENTS & CERTIFICATIONS
• Google Data Analytics Professional Certificate (Coursera).
• 1st Place, National Level Data Analytics Hackathon (Analyzed urban traffic dataset).`,
    aiAnalysis: {
      candidateName: 'Sample Candidate (Data Analytics Track)',
      cgpa: '8.70 / 10.0',
      skills: [
        'Python (Pandas, NumPy, Matplotlib, Seaborn)', 'SQL (MySQL, PostgreSQL)', 'R (Basics)',
        'Power BI (DAX, Dashboards)', 'Tableau', 'Excel (VLOOKUP, Pivot Tables, Solver)', 'Jupyter Notebooks',
        'Exploratory Data Analysis (EDA)', 'Statistical Hypothesis Testing', 'Data Cleansing', 'KPI Dashboarding', 'Data Storytelling'
      ],
      education: [
        {
          degree: 'Bachelor of Technology in Information Technology',
          institution: 'Mumbai University',
          year: '2021 – 2025 (Expected)',
          details: 'Relevant Coursework: Business Analytics, Database Management, Statistics & Probability, Applied Machine Learning, Data Warehousing'
        }
      ],
      projects: [
        {
          title: 'E-Commerce Sales Performance & Customer Segmentation Dashboard',
          description: 'Analyzed 500,000+ transactional records using Python (Pandas) and engineered RFM segmentation to identify high-value customer clusters. Built an interactive Power BI dashboard tracking revenue, churn, and regional sales.',
          technologies: ['Python', 'Power BI', 'SQL', 'Pandas']
        },
        {
          title: 'Healthcare Appointment No-Show Prediction & EDA',
          description: 'Performed end-to-end data cleaning and exploratory analysis on 110k patient clinic records. Formulated correlation matrices and feature importance rankings using Python and Seaborn.',
          technologies: ['Python', 'Pandas', 'Seaborn']
        },
        {
          title: 'Supply Chain Inventory SQL Optimization',
          description: 'Wrote advanced SQL queries featuring window functions (RANK, LEAD, LAG) and CTEs to identify inventory reorder thresholds.',
          technologies: ['SQL', 'Window Functions', 'CTEs']
        }
      ],
      workExperience: [
        {
          role: 'Not found',
          organization: 'Not found',
          duration: 'Not found',
          highlights: ['Not found']
        }
      ],
      certifications: [
        'Google Data Analytics Professional Certificate (Coursera)',
        '1st Place, National Level Data Analytics Hackathon'
      ],
      summary: 'Data Analytics and IT student specializing in SQL querying, exploratory data analysis with Python, and interactive KPI dashboard design in Power BI.'
    },
    jobDescription: `Job Title: Associate Analyst — Business & Data Analytics
Company: Deloitte
Location: Hyderabad / Mumbai / Gurgaon

Key Responsibilities:
- Transform raw multi-source business data into actionable executive insights and dashboards.
- Write advanced SQL queries, stored procedures, window functions, and data transformations.
- Develop interactive data visualisations using Power BI or Tableau.
- Apply statistical modeling and exploratory data analysis (EDA) using Python (Pandas, NumPy, Matplotlib/Seaborn).
- Work directly with cross-functional stakeholders to formulate business requirements and KPI tracking.
- Possess strong business acumen, presentation skills, and attention to data integrity and governance.`,
    result: {
      overallScore: 79,
      matchStatus: 'Competitive',
      summaryHeadline: 'Solid analytical skills in SQL and Python with room to showcase end-to-end BI dashboarding',
      summaryText: 'The profile demonstrates high proficiency in exploratory data analysis (Python/Pandas) and core SQL. To stand out for Deloitte consulting analytics, emphasize executive-facing BI dashboards (Tableau/Power BI) and highlight business impact metrics (e.g. revenue lift or operational cost savings).',
      analyzedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      targetCompany: 'Deloitte',
      targetRole: 'Associate Analyst — Business & Data Analytics',
      resumeFileName: 'Sample_Data_Analytics_Resume.pdf',
      skillsMatchPercentage: 81,
      atsReadabilityScore: 88,
      isDemoPreview: true,
      skillBreakdown: [
        {
          category: 'Data Querying & Databases',
          matched: ['SQL Joins', 'Window Functions', 'Data Aggregation', 'MySQL'],
          missing: ['Stored Procedures & CTE Optimization'],
          score: 85
        },
        {
          category: 'Data Science & Scripting',
          matched: ['Python', 'Pandas', 'NumPy', 'Jupyter Notebooks', 'Exploratory Data Analysis (EDA)'],
          missing: ['Scikit-Learn Regression Modeling'],
          score: 88
        },
        {
          category: 'Business Intelligence & Dashboards',
          matched: ['Tableau Basics', 'Data Visualization Principles'],
          missing: ['Power BI DAX Expressions', 'Automated ETL Pipelines'],
          score: 65
        },
        {
          category: 'Business Communication & Consulting',
          matched: ['Stakeholder Presentation', 'Requirement Gathering', 'Report Generation'],
          missing: ['A/B Testing & Hypothesis Testing'],
          score: 75
        }
      ],
      strongSkills: [
        {
          name: 'SQL Data Manipulation & CTEs',
          context: 'Engineered complex multi-table queries with window partitions (RANK, DENSE_RANK, LEAD/LAG).',
          proficiency: 'Advanced',
          matchLevel: 'Direct Match'
        },
        {
          name: 'Python (Pandas & Data Cleaning)',
          context: 'Cleaned messy real-world datasets of 500k+ rows handling null values and categorical encoding.',
          proficiency: 'Advanced',
          matchLevel: 'Direct Match'
        },
        {
          name: 'Data Storytelling & Visualization',
          context: 'Created informative charts using Seaborn/Matplotlib that convey KPI distributions clearly.',
          proficiency: 'Proficient',
          matchLevel: 'Direct Match'
        }
      ],
      missingSkills: [
        {
          name: 'Power BI & DAX Calculations',
          impact: 'High',
          reason: 'Deloitte client engagements heavily standardize on Power BI for corporate reporting.',
          learningTime: '1 week',
          recommendedResource: 'Build a published sales performance dashboard with DAX measures (YOY Growth, Moving Averages).'
        },
        {
          name: 'Hypothesis Testing & Statistical Inference',
          impact: 'Medium',
          reason: 'Consulting interviews frequently ask business case studies based on p-values and confidence intervals.',
          learningTime: '4 - 6 days',
          recommendedResource: 'Practice two-sample t-tests and Chi-Square tests on A/B conversion data.'
        }
      ],
      keyStrengths: [
        {
          title: 'Strong Statistical & Analytical Foundation',
          description: 'Hands-on coursework in Statistics, Data Wrangling, and Regression modeling.',
          evidence: 'Comprehensive capstone project on customer churn prediction with evaluated accuracy metrics.'
        },
        {
          title: 'Clean Code & Structured Notebooks',
          description: 'Well-commented GitHub repository demonstrating step-by-step EDA and documentation.',
          evidence: 'Clear modular functions and documented markdown explaining data assumptions.'
        }
      ],
      actionableSuggestions: [
        {
          id: 'del-1',
          priority: 'P1',
          area: 'Project Enhancement',
          currentObservation: 'Project shows academic charts in Jupyter, but lacks an interactive web dashboard link.',
          suggestion: 'Publish a live interactive Tableau Public or Power BI link in your resume header.',
          exampleSnippet: 'Portfolio: tableau.com/profile/demo-analytics | github.com/demo-analytics'
        },
        {
          id: 'del-2',
          priority: 'P1',
          area: 'Resume Impact',
          currentObservation: 'Bullet: "Analyzed retail sales dataset using Python and found trends."',
          suggestion: 'Frame the business finding in terms of stakeholder recommendations and executive value.',
          exampleSnippet: 'Conducted exploratory data analysis across 450,000 transaction records, identifying 3 key churn indicators that proposed a retention strategy projected to save $35,000 annually.'
        }
      ],
      preparationRoadmap: [
        {
          period: 'Week 1: Advanced SQL & Data Wrangling Drill',
          focus: 'Window functions, CTEs, Pivot tables, Self Joins, Subqueries.',
          milestones: [
            'Practice 25 SQL interview questions on LeetCode / StrataScratch',
            'Master SUM() OVER (PARTITION BY ... ORDER BY ...)',
            'Review database normalization (1NF to 3NF) and index performance'
          ]
        },
        {
          period: 'Week 2: Power BI / Tableau Live Portfolio',
          focus: 'Interactive multi-page dashboard with drill-through filters and KPI cards.',
          milestones: [
            'Construct an Executive Sales & Profitability Dashboard in Power BI',
            'Implement 5 custom DAX measures for Year-over-Year calculations',
            'Embed live link into resume portfolio section'
          ]
        },
        {
          period: 'Week 3: Business Analytics Case Studies',
          focus: 'Guesstimates, Root Cause Analysis, Metrics definition (CAC, LTV, Retention, Churn).',
          milestones: [
            'Solve 4 consulting business case interview prompts',
            'Practice articulating root-cause decomposition ("If sales dropped 15%, how would you investigate?")'
          ]
        },
        {
          period: 'Week 4: Final Presentation & HR Polish',
          focus: 'Executive storytelling and behavioral communication.',
          milestones: [
            'Practice delivering data findings in 3 bullet takeaways to a non-technical manager',
            'Review Deloitte corporate values and campus interview framework'
          ]
        }
      ],
      mockInterviewQuestions: [
        {
          question: 'If a key metric like user retention drops by 12% in a single month, walk me through the step-by-step data analysis framework you would use to pinpoint the cause.',
          category: 'System Design & Problem Solving',
          reasonForAsking: 'Assesses business intuition, metric decomposition, and structured problem solving.',
          idealAnswerTip: 'Break down by dimensions: Platform (iOS/Android/Web), Geography, User Cohort, Recent app updates, and external seasonality.'
        },
        {
          question: 'Explain the difference between ROW_NUMBER(), RANK(), and DENSE_RANK() in SQL with a quick salary example.',
          category: 'Technical',
          reasonForAsking: 'Standard technical screen question for data analyst roles.',
          idealAnswerTip: 'Explain how ties are handled and whether ranking values skip numbers after ties.'
        },
        {
          question: 'How do you communicate complex statistical findings or uncertainty to executive leaders who may not have a technical background?',
          category: 'Behavioral / HR',
          reasonForAsking: 'Consulting requires translating complex data into simple, actionable executive slides.',
          idealAnswerTip: 'Emphasize starting with the "So What?" bottom-line recommendation before showing methodology.'
        }
      ]
    }
  },
  {
    id: 'frontend-microsoft',
    title: 'Frontend / UI Engineer — Microsoft / Product Tech',
    company: 'Microsoft',
    role: 'Software Engineer — Frontend & UI Platform',
    resumeFileName: 'Sample_Frontend_Resume.pdf',
    resumeFileSize: 135000,
    extractedText: `SAMPLE CANDIDATE (FRONTEND TRACK)
Hyderabad, India | demo.frontend@example.edu | +91 97654 32109 | linkedin.com/in/demo-frontend | github.com/demo-frontend

EDUCATION
Bachelor of Technology in Computer Science
IIIT Hyderabad | CGPA: 8.92 / 10.0 | 2021 – 2025 (Expected)
Relevant Coursework: Web Architecture, Software Engineering, Human-Computer Interaction, Design Systems

TECHNICAL SKILLS
• Languages: TypeScript, JavaScript (ES6+), HTML5, CSS3
• Frameworks & Libraries: React 18, Next.js, Tailwind CSS, Vite, Zustand, React Query, Redux Toolkit
• Testing & Quality: Jest, React Testing Library, ESLint, Prettier, Lighthouse Performance Auditing
• Design & Tools: Figma, Git, GitHub, Webpack, Vercel

PROJECTS
1. UI Component Library & Design System (React, TypeScript, Tailwind)
• Architected 25+ fully accessible, keyboard-navigable React + TypeScript UI components adhering to WCAG 2.1 AA standards.
• Maintained 95%+ code coverage with Jest and React Testing Library.

2. Real-Time Collaborative Workspace (React, Zustand, WebSockets)
• Built a fast React SPA with Zustand state management, optimistic UI updates, and responsive dark/light theme switching.
• Achieved 98+ Google Lighthouse Performance score through code-splitting and asset optimization.

ACHIEVEMENTS
• Open source contributor to popular React UI ecosystem projects.
• Winner, HackFrontend 2024.`,
    aiAnalysis: {
      candidateName: 'Sample Candidate (Frontend Track)',
      cgpa: '8.92 / 10.0',
      skills: [
        'TypeScript', 'JavaScript (ES6+)', 'HTML5', 'CSS3', 'React 18', 'Next.js',
        'Tailwind CSS', 'Vite', 'Zustand', 'React Query', 'Redux Toolkit',
        'Jest', 'React Testing Library', 'ESLint', 'Prettier', 'Lighthouse Performance Auditing',
        'Figma', 'Git', 'GitHub', 'Webpack', 'Vercel'
      ],
      education: [
        {
          degree: 'Bachelor of Technology in Computer Science',
          institution: 'IIIT Hyderabad',
          year: '2021 – 2025 (Expected)',
          details: 'Relevant Coursework: Web Architecture, Software Engineering, Human-Computer Interaction, Design Systems'
        }
      ],
      projects: [
        {
          title: 'UI Component Library & Design System',
          description: 'Architected 25+ fully accessible, keyboard-navigable React + TypeScript UI components adhering to WCAG 2.1 AA standards. Maintained 95%+ code coverage with Jest and React Testing Library.',
          technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Jest']
        },
        {
          title: 'Real-Time Collaborative Workspace',
          description: 'Built a fast React SPA with Zustand state management, optimistic UI updates, and responsive dark/light theme switching. Achieved 98+ Google Lighthouse Performance score through code-splitting and asset optimization.',
          technologies: ['React', 'Zustand', 'WebSockets', 'Tailwind CSS']
        }
      ],
      workExperience: [
        {
          role: 'Not found',
          organization: 'Not found',
          duration: 'Not found',
          highlights: ['Not found']
        }
      ],
      certifications: [
        'Winner, HackFrontend 2024'
      ],
      summary: 'Frontend-focused Computer Science student with deep React 18 / TypeScript architecture expertise, accessibility (WCAG 2.1 AA) focus, and high performance web app design.'
    },
    jobDescription: `Job Title: Software Engineer — Frontend & UI Platform
Company: Microsoft
Location: Hyderabad / Bangalore

Responsibilities:
- Build responsive, accessible, and high-performance user interfaces using React, TypeScript, and modern CSS.
- Architect state management solutions (Redux Toolkit, Zustand, or React Query) for complex web applications.
- Optimize client-side bundle size, Core Web Vitals, and rendering performance.
- Implement comprehensive automated unit and component tests using Jest, React Testing Library, and Cypress.
- Collaborate with designers, product managers, and backend engineers to craft inclusive user experiences following WCAG accessibility guidelines.`,
    result: {
      overallScore: 88,
      matchStatus: 'High Match',
      summaryHeadline: 'Exceptional frontend craftsmanship and React/TypeScript skills aligned with enterprise standards',
      summaryText: 'Strong alignment with modern frontend toolchains including React, TypeScript, and state management. To secure top tier placement results, strengthen automated UI testing (Jest/Cypress) and highlight Core Web Vitals optimization in projects.',
      analyzedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      targetCompany: 'Microsoft',
      targetRole: 'Software Engineer — Frontend & UI Platform',
      resumeFileName: 'Sample_Frontend_Resume.pdf',
      skillsMatchPercentage: 90,
      atsReadabilityScore: 94,
      isDemoPreview: true,
      skillBreakdown: [
        {
          category: 'Frontend Core & Frameworks',
          matched: ['React 18', 'TypeScript', 'HTML5/Semantic UI', 'Tailwind CSS', 'CSS3 Modern Layouts'],
          missing: ['Next.js App Router (SSR/SSG)'],
          score: 95
        },
        {
          category: 'State Management & Architecture',
          matched: ['React Context', 'Zustand', 'Custom Hooks', 'REST API Integration'],
          missing: ['GraphQL Apollo Client'],
          score: 85
        },
        {
          category: 'Performance & Accessibility (a11y)',
          matched: ['Responsive Design', 'Lighthouse Optimization'],
          missing: ['WCAG 2.1 AA Screen Reader Auditing', 'Core Web Vitals (LCP/CLS) Profiling'],
          score: 75
        },
        {
          category: 'Testing & Tooling',
          matched: ['Vite', 'Git', 'ESLint/Prettier', 'Webpack Basics'],
          missing: ['React Testing Library', 'Cypress / Playwright E2E'],
          score: 70
        }
      ],
      strongSkills: [
        {
          name: 'React & TypeScript Ecosystem',
          context: 'Built 4 production-grade SPAs with strict TypeScript type safety and reusable component libraries.',
          proficiency: 'Advanced',
          matchLevel: 'Direct Match'
        },
        {
          name: 'Modern CSS & Responsive Systems',
          context: 'Expert in Tailwind CSS, Flexbox, CSS Grid, and fluid viewport transitions.',
          proficiency: 'Advanced',
          matchLevel: 'Direct Match'
        },
        {
          name: 'Component Lifecycle & Custom Hooks',
          context: 'Designed robust data-fetching hooks with debouncing, caching, and race condition handling.',
          proficiency: 'Advanced',
          matchLevel: 'Direct Match'
        }
      ],
      missingSkills: [
        {
          name: 'React Testing Library & Jest',
          impact: 'High',
          reason: 'Enterprise product teams at Microsoft enforce strict component unit test coverage.',
          learningTime: '4 - 6 days',
          recommendedResource: 'Write test suites verifying user events, form submissions, and accessibility roles.'
        },
        {
          name: 'Accessibility (ARIA & Keyboard Navigation)',
          impact: 'Medium',
          reason: 'Microsoft products emphasize universal design and WCAG accessibility standards.',
          learningTime: '3 - 4 days',
          recommendedResource: 'Audit your portfolio app using axe-core and implement full keyboard navigation support.'
        }
      ],
      keyStrengths: [
        {
          title: 'Strong Visual Aesthetic & Code Architecture',
          description: 'Clear modular folder structure (components, hooks, lib, types) with zero TypeScript `any` types.',
          evidence: 'GitHub code review demonstrates production-ready clean code patterns.'
        },
        {
          title: 'Cross-Device Responsiveness',
          description: 'All showcase web applications render seamlessly across mobile, tablet, and ultra-wide screens.',
          evidence: 'Responsive breakpoint testing confirmed.'
        }
      ],
      actionableSuggestions: [
        {
          id: 'fe-1',
          priority: 'P1',
          area: 'Project Enhancement',
          currentObservation: 'Projects lack automated testing badges.',
          suggestion: 'Add React Testing Library test suites and include a "90%+ Test Coverage" badge in the README.',
          exampleSnippet: 'Tested with Jest & React Testing Library (35 unit and integration tests passing).'
        },
        {
          id: 'fe-2',
          priority: 'P2',
          area: 'Resume Impact',
          currentObservation: 'Bullet: "Built responsive frontend for e-commerce website."',
          suggestion: 'Highlight performance scores and rendering improvements.',
          exampleSnippet: 'Engineered responsive frontend in Next.js/TypeScript, improving Lighthouse performance score from 68 to 98 and cutting First Contentful Paint by 1.2s.'
        }
      ],
      preparationRoadmap: [
        {
          period: 'Week 1: JavaScript Deep Dive & Event Loop',
          focus: 'Prototypes, Closures, Event Loop, Microtasks vs Macrotasks, Memory Leaks.',
          milestones: [
            'Deep dive into JavaScript V8 engine execution',
            'Code custom implementations of Array.prototype.flat, debounce, and throttle',
            'Review Promise.all vs Promise.allSettled'
          ]
        },
        {
          period: 'Week 2: React Internals & Performance Optimization',
          focus: 'Fiber architecture, reconciliation, useMemo/useCallback boundaries, Virtual DOM.',
          milestones: [
            'Profile React component re-renders using React DevTools Profiler',
            'Implement virtualized long-list rendering (React Window / Virtualizer)',
            'Audit Core Web Vitals (INP, LCP, CLS)'
          ]
        },
        {
          period: 'Week 3: Testing & Web Accessibility (a11y)',
          focus: 'Jest, React Testing Library, ARIA roles, focus management.',
          milestones: [
            'Write integration tests for interactive modal and form validation',
            'Ensure WCAG AA color contrast and tab navigation compliance'
          ]
        },
        {
          period: 'Week 4: Frontend System Design & Whiteboard Coding',
          focus: 'Designing large scale web apps (Infinite Scroll, Autocomplete, News Feed).',
          milestones: [
            'Practice 3 frontend system design problems on a virtual whiteboard',
            'Prepare STAR format answers for cross-functional collaboration'
          ]
        }
      ],
      mockInterviewQuestions: [
        {
          question: 'How does React Fiber reconciliation algorithm work under the hood, and how does it prevent blocking the main browser thread?',
          category: 'Technical',
          reasonForAsking: 'Tests deep knowledge of React scheduling, work units, and concurrent rendering.',
          idealAnswerTip: 'Explain how Fiber splits render work into chunks, supports cooperative multitasking, and separates render phase from commit phase.'
        },
        {
          question: 'Design an accessible Autocomplete / Search Typeahead component from scratch. How would you handle network debouncing, keyboard navigation (arrow keys/Escape), and ARIA attributes?',
          category: 'System Design & Problem Solving',
          reasonForAsking: 'Classic frontend platform interview question evaluating architecture, edge cases, and accessibility.',
          idealAnswerTip: 'Detail state management, aborting stale fetch requests via AbortController, and role="combobox" / aria-expanded.'
        },
        {
          question: 'Tell me about a time you identified a critical frontend performance bottleneck. How did you diagnose and fix it?',
          category: 'Behavioral / HR',
          reasonForAsking: 'Evaluates real-world troubleshooting skills and systematic debugging.',
          idealAnswerTip: 'Cite specific metrics (LCP, bundle size reduction, memoization) and the measurable outcome achieved.'
        }
      ]
    }
  }
];

/**
 * Dynamically synthesizes a realistic, highly relevant mock analysis
 * for any custom user input (company, role, JD text, resume name).
 */
export function generateDynamicMockAnalysis(
  company: string,
  role: string,
  resumeName: string,
  jobDescription: string
): PlacementAnalysisResult {
  const comp = company.trim() || 'Target Company';
  const r = role.trim() || 'Software Engineer';
  const jdLower = jobDescription.toLowerCase();
  
  // Detect relevant skill keywords in JD
  const hasCloud = jdLower.includes('cloud') || jdLower.includes('aws') || jdLower.includes('gcp') || jdLower.includes('azure');
  const hasReact = jdLower.includes('react') || jdLower.includes('frontend') || jdLower.includes('ui');
  const hasPython = jdLower.includes('python') || jdLower.includes('data') || jdLower.includes('ml');
  const hasSql = jdLower.includes('sql') || jdLower.includes('database') || jdLower.includes('query');
  const hasJava = jdLower.includes('java') || jdLower.includes('spring') || jdLower.includes('c++');
  
  const score = Math.floor(75 + (Math.random() * 15)); // 75 to 90
  
  return {
    overallScore: score,
    matchStatus: score >= 85 ? 'High Match' : 'Competitive',
    summaryHeadline: `Solid profile alignment for ${r} at ${comp} with distinct foundational strengths`,
    summaryText: `Your uploaded resume (${resumeName}) demonstrates strong foundational skills matching the core requirements for ${r} at ${comp}. By addressing a few specific skill gaps highlighted below and optimizing your project impact metrics, you can substantially improve your shortlist probability in campus recruitment drives.`,
    analyzedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    targetCompany: comp,
    targetRole: r,
    resumeFileName: resumeName || 'Candidate_Resume.pdf',
    skillsMatchPercentage: Math.min(95, score + 4),
    atsReadabilityScore: Math.floor(88 + (Math.random() * 8)),
    skillBreakdown: [
      {
        category: 'Core Technical Competencies',
        matched: hasJava ? ['Data Structures', 'Algorithms', 'Java / OOP', 'Problem Solving'] : ['Problem Solving', 'Data Structures & Algorithms', 'Object-Oriented Design', 'Code Versioning (Git)'],
        missing: ['High-Concurrency Multithreading', 'Low-Level Design Patterns'],
        score: Math.min(96, score + 6)
      },
      {
        category: 'Frameworks & Applied Stack',
        matched: hasReact ? ['React.js', 'REST APIs', 'Modern JavaScript/TypeScript'] : ['Full-Stack Principles', 'API Development', 'Component Design'],
        missing: hasCloud ? ['Docker & Microservices'] : ['System Architecture Scalability'],
        score: Math.min(92, score - 2)
      },
      {
        category: 'Data & Cloud Infrastructure',
        matched: hasSql ? ['Relational Databases (SQL)', 'Query Optimization'] : ['Database Fundamentals', 'Data Modeling'],
        missing: hasCloud ? ['Production Cloud Services (AWS/GCP)', 'CI/CD Pipelines'] : ['Cloud Deployment Best Practices'],
        score: Math.max(65, score - 14)
      },
      {
        category: 'Behavioral & Collaborative Readiness',
        matched: ['Agile Collaboration', 'Technical Documentation', 'Project Presentation'],
        missing: ['Structured STAR Method for Leadership Stories'],
        score: 86
      }
    ],
    strongSkills: [
      {
        name: hasPython ? 'Python & Data Processing' : 'Data Structures & Algorithmic Logic',
        context: 'Consistently demonstrated in project development and coursework fundamentals.',
        proficiency: 'Advanced',
        matchLevel: 'Direct Match'
      },
      {
        name: hasReact ? 'React & Web UI Architecture' : 'Core Object-Oriented Programming (OOP)',
        context: 'Evident through clean application structure and modular project implementation.',
        proficiency: 'Proficient',
        matchLevel: 'Direct Match'
      },
      {
        name: 'Relational Database Design & SQL',
        context: 'Understands schema normalization, relational keys, and query composition.',
        proficiency: 'Proficient',
        matchLevel: 'Direct Match'
      }
    ],
    missingSkills: [
      {
        name: hasCloud ? 'Cloud Architecture (AWS / GCP Deployment)' : 'Continuous Integration & Containerization (Docker)',
        impact: 'High',
        reason: `Prominently emphasized in the job description for ${comp} recruitment.`,
        learningTime: '1 - 2 weeks',
        recommendedResource: 'Deploy your primary academic capstone project to a live cloud host and configure automated builds.'
      },
      {
        name: 'Automated Unit Testing (Jest / JUnit / PyTest)',
        impact: 'Medium',
        reason: 'Enterprise teams expect candidates to write verifiable unit tests alongside feature code.',
        learningTime: '4 - 5 days',
        recommendedResource: 'Add unit tests covering edge cases for core functions and API controllers.'
      }
    ],
    keyStrengths: [
      {
        title: 'Strong Foundational Knowledge Base',
        description: 'Academic background and coursework provide a stable grounding for rapid onboarding.',
        evidence: 'Core technical concepts match the baseline requirements specified in the JD.'
      },
      {
        title: 'Hands-on Capstone Project Experience',
        description: 'Portfolio includes practical software implementations rather than purely theoretical exercises.',
        evidence: 'Projects detail multi-layered architectures and integrated database storage.'
      }
    ],
    actionableSuggestions: [
      {
        id: 'gen-1',
        priority: 'P1',
        area: 'Resume Impact',
        currentObservation: 'Project descriptions focus heavily on features built rather than measurable business impact.',
        suggestion: 'Revise bullets using the Google XYZ framework: "Accomplished [X], as measured by [Y], by doing [Z]".',
        exampleSnippet: `Engineered ${r.toLowerCase()} prototype serving 500+ users, reducing query turnaround by 35% through cached data structures.`
      },
      {
        id: 'gen-2',
        priority: 'P1',
        area: 'Keywords / ATS',
        currentObservation: 'Target job description has specific keyword density for cloud tooling and test suites.',
        suggestion: `Include direct keyword mentions in your Technical Skills section to maximize ATS scoring for ${comp}.`,
        exampleSnippet: 'Skills: Git, Docker, RESTful APIs, SQL, Agile/Scrum, Automated Testing'
      },
      {
        id: 'gen-3',
        priority: 'P2',
        area: 'Interview Alignment',
        currentObservation: `Technical interviewers at ${comp} typically assess depth in computer science fundamentals and trade-offs.`,
        suggestion: 'Prepare clear explanations for why you chose specific libraries, data models, or algorithms in each project.'
      }
    ],
    preparationRoadmap: [
      {
        period: 'Week 1: Core Fundamentals & Algorithmic Drills',
        focus: `Review essential data structures and coding problems relevant to ${r}.`,
        milestones: [
          'Solve 15-20 targeted coding exercises covering top interview patterns',
          'Review Time and Space complexity (Big-O notation) for all custom algorithms',
          'Revise OOP concepts (Encapsulation, Polymorphism, Abstraction, Inheritance)'
        ]
      },
      {
        period: 'Week 2: Cloud Deployment & Resume Metrics Polish',
        focus: 'Deploy capstone project live and quantify all resume project bullet points.',
        milestones: [
          'Deploy working project to cloud hosting with live demonstration link',
          'Rewrite resume bullet points with quantifiable performance metrics',
          'Run ATS readability check ensuring clean formatting'
        ]
      },
      {
        period: 'Week 3: System Design & Low-Level Architecture',
        focus: 'Database indexing, API contract design, caching, and concurrency.',
        milestones: [
          'Design 2 end-to-end architectures (e.g. Rate Limiter, Notification Service)',
          'Review SQL vs NoSQL trade-offs and relational database transactions',
          'Practice explaining architectural trade-offs out loud'
        ]
      },
      {
        period: 'Week 4: Mock Interviews & Behavioral Storytelling',
        focus: `Simulate real ${comp} campus interview rounds.`,
        milestones: [
          'Conduct 2 timed mock interviews with a peer or mentor',
          'Structure 5 core STAR-method behavioral stories for common leadership questions',
          'Final review of company background, values, and target team mission'
        ]
      }
    ],
    mockInterviewQuestions: [
      {
        question: `How would you architect and optimize the performance of an application built for the ${r} role at ${comp}?`,
        category: 'System Design & Problem Solving',
        reasonForAsking: 'Assesses architectural maturity, bottleneck identification, and scalability awareness.',
        idealAnswerTip: 'Discuss modular decomposition, caching layers, efficient database indexing, and asynchronous job processing.'
      },
      {
        question: 'Walk me through a challenging bug or technical roadblock you encountered in your projects. How did you isolate the root cause?',
        category: 'Technical',
        reasonForAsking: 'Tests debugging discipline, logical thinking under uncertainty, and depth of hands-on knowledge.',
        idealAnswerTip: 'Use a structured debugging approach: hypothesis -> logging/profiling -> root cause -> verified fix -> regression tests.'
      },
      {
        question: `Why are you interested in joining ${comp} as a ${r}, and how does your academic journey prepare you for this team?`,
        category: 'Behavioral / HR',
        reasonForAsking: 'Tests company research, culture alignment, and authentic passion for the role.',
        idealAnswerTip: 'Connect specific company products/technologies to your personal projects and career growth milestones.'
      }
    ]
  };
}
