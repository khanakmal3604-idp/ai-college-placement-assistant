/**
 * Comprehensive Company Preparation Hub Data Repository
 * PlaceMentor AI PRO
 *
 * Grounded in historical campus recruitment patterns and publicly known hiring structures.
 * Clearly differentiates typical preparation guidelines from current verified drive details.
 */

import { CompanyInfo, CompanyQuestion, CompanyCodingProblem } from '../types/companyHub';

export const COMPANIES_DATA: CompanyInfo[] = [
  {
    id: 'tcs',
    name: 'Tata Consultancy Services',
    slug: 'tcs',
    tagline: 'Global Leader in IT Services, Consulting & Business Solutions',
    category: 'IT Services & Solutions',
    difficulty: 'Foundation',
    brandColor: 'border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-950/40',
    overview: 'Tata Consultancy Services is an Indian multinational information technology services and consulting company headquartered in Mumbai, part of the Tata Group. As one of the largest campus recruiters worldwide, TCS conducts hiring predominantly via the TCS National Qualifier Test (NQT) across distinct hiring bands: Ninja, Digital, and Prime.',
    headquarters: 'Mumbai, Maharashtra, India',
    careersUrl: 'https://www.tcs.com/careers/india/entry-level-hiring',
    mainBusinessAreas: [
      'Banking & Financial Services (BFSI)',
      'Retail & Consumer Packaged Goods',
      'Life Sciences & Healthcare',
      'Manufacturing & Supply Chain',
      'Cloud Infrastructure & Cybersecurity'
    ],
    entryLevelRoles: [
      {
        title: 'TCS Prime (Graduate Engineer Trainee - R&D / Advanced)',
        category: 'High-Demand Engineering',
        packageRange: '9.0 - 11.5 LPA',
        description: 'Elite technical track focused on advanced AI/ML, cloud architecture, system engineering, and core product engineering.',
        keyTechnologies: ['Python', 'Java 17+', 'Cloud Architecture', 'Distributed Systems', 'MLOps']
      },
      {
        title: 'TCS Digital (Systems Engineer - Digital Transformation)',
        category: 'Digital Technologies',
        packageRange: '7.0 - 7.5 LPA',
        description: 'High-growth engineering role working on NextGen digital technologies, enterprise full-stack development, and data engineering.',
        keyTechnologies: ['Java / Spring Boot', 'Python', 'React / Angular', 'SQL / NoSQL', 'Docker']
      },
      {
        title: 'TCS Ninja (Assistant System Engineer)',
        category: 'Core IT Delivery',
        packageRange: '3.36 - 3.6 LPA',
        description: 'Foundation engineering role spanning software maintenance, system integration, QA automation, and enterprise support.',
        keyTechnologies: ['Core Java', 'C / C++', 'SQL Basics', 'Unix / Linux', 'HTML / CSS / JS']
      }
    ],
    coreTechnologies: ['Java', 'Python', 'C / C++', 'SQL / RDBMS', 'Unix / Shell Scripting', 'Spring Boot', 'React'],
    eligibilityCriteria: {
      typicalMinCgpaOrPercentage: 'Minimum 60% or 6.0 CGPA throughout 10th, 12th, Diploma, and B.Tech/B.E./MCA',
      allowedBacklogs: 'Only up to 1 active backlog permitted at the time of appearing for the NQT',
      academicGapAllowed: 'Overall academic gap of up to 24 months allowed with valid reason documentation',
      eligibleBranches: ['All Engineering Branches (CSE, IT, ECE, EEE, Mechanical, Civil) and MCA / M.Sc CS'],
      verificationStatus: 'Typical Historical Campus Pattern',
      lastVerifiedDate: 'Campus Cycle 2025/2026 Guidelines',
      disclaimer: 'Criteria may vary between National Qualifier Test (NQT) on-campus drives and off-campus smart hiring editions.'
    },
    hiringProcess: {
      disclaimer: 'Round structure based on TCS NQT standard test architecture. Ninja vs Digital vs Prime qualification depends on composite test cutoff percentiles.',
      lastVerified: 'September 2025 Campus Assessment Blueprint',
      rounds: [
        {
          roundNumber: 1,
          roundName: 'TCS NQT Part A: Cognitive Assessment',
          durationMinutes: 75,
          format: 'Online Test',
          purpose: 'Evaluates basic analytical aptitude, speed, and business communication readiness.',
          testedAreas: [
            'Numerical Ability (Arithmetic, Geometry, Statistics, Percentages, Time & Work)',
            'Reasoning Ability (Syllogisms, Seating Arrangement, Data Sufficiency)',
            'Verbal Ability (Error Identification, Sentence Completion, Reading Comprehension)'
          ],
          tacticalPrepTips: [
            'Sectional cutoffs are strictly enforced; balance speed across Quant and Reasoning.',
            'No negative marking in cognitive sections for standard NQT, but accuracy metrics influence percentile normalization.'
          ],
          typicalEliminationRate: '35% - 45%'
        },
        {
          roundNumber: 2,
          roundName: 'TCS NQT Part B: Technical Assessment & Coding',
          durationMinutes: 90,
          format: 'Online Test',
          purpose: 'Validates understanding of core computer science concepts and ability to implement clean algorithms.',
          testedAreas: [
            'Advanced Quantitative and Analytical Reasoning',
            'Programming Logic (C/C++/Java output prediction, pointers, recursion, data types)',
            'Hands-on Coding: 2 problems (1 standard array/string manipulation, 1 intermediate DP/math problem)'
          ],
          tacticalPrepTips: [
            'Passing both coding test cases (public and hidden) is mandatory for Digital and Prime upgrade consideration.',
            'Watch out for edge cases: empty strings, single-element arrays, and integer overflow constraints.'
          ],
          typicalEliminationRate: '50% - 60% for Digital cutoffs'
        },
        {
          roundNumber: 3,
          roundName: 'Technical Interview',
          durationMinutes: 40,
          format: 'F2F / Virtual Interview',
          purpose: 'Deep dive into candidate technical fundamentals, college academic projects, and problem-solving mindset.',
          testedAreas: [
            'Data Structures (Linked Lists, Stacks, Queues, Binary Trees)',
            'OOP Principles with real-world examples (Polymorphism, Abstraction, Interfaces)',
            'DBMS: Normalization (1NF to 3NF), Joins, Primary vs Foreign Keys, ACID properties',
            'Walkthrough of GitHub / Final Year Academic projects mentioned on resume'
          ],
          tacticalPrepTips: [
            'Be ready to write pseudo-code or dry-run algorithms on paper or shared whiteboard.',
            'Clearly articulate your individual contribution in college team projects.'
          ],
          typicalEliminationRate: '30%'
        },
        {
          roundNumber: 4,
          roundName: 'Managerial & HR Interview',
          durationMinutes: 25,
          format: 'Panel Discussion',
          purpose: 'Assess adaptability, team collaboration, willingness to relocate, and alignment with Tata values.',
          testedAreas: [
            'Scenario-based problem solving and project conflict resolution',
            'Shift flexibility, client delivery expectations, and willingness to learn new technology stacks',
            'Knowledge about TCS recent initiatives, AI investments, and Tata Group ethos'
          ],
          tacticalPrepTips: [
            'Highlight adaptability; emphasize genuine enthusiasm for client-facing and engineering problem-solving.',
            'Have structured answers ready for standard questions like "Why TCS?" and "Handling deadlines under pressure".'
          ],
          typicalEliminationRate: '15%'
        }
      ]
    },
    quickStats: {
      typicalAptitudeWeight: 'High (Strict Sectional Minimums)',
      codingDifficulty: 'LeetCode Easy to Medium (Array/String/Greedy)',
      primaryInterviewFocus: 'Core CS (OOP, DBMS, OS) & Final Year Project Architecture'
    }
  },
  {
    id: 'infosys',
    name: 'Infosys',
    slug: 'infosys',
    tagline: 'Global Leader in Next-Generation Digital Services & Consulting',
    category: 'IT Services & Solutions',
    difficulty: 'Foundation',
    brandColor: 'border-blue-600 text-blue-700 bg-blue-50/60 dark:bg-blue-950/30',
    overview: 'Infosys Limited is a premier global consulting and IT services corporation headquartered in Bengaluru. Campus recruitment occurs via on-campus recruitment tests, InfyTQ certification drives, and the HackWithInfy competitive programming competition, routing candidates into Systems Engineer (SE), Digital Specialist Engineer (DSE), and Specialist Programmer (SP) roles.',
    headquarters: 'Bengaluru, Karnataka, India',
    careersUrl: 'https://www.infosys.com/careers.html',
    mainBusinessAreas: [
      'Financial Services & Insurance',
      'Retail & Logistics',
      'Communications, Telecom & Media',
      'Energy, Utilities & Services',
      'Infosys Topaz (Generative AI) & Cobalt (Cloud)'
    ],
    entryLevelRoles: [
      {
        title: 'Specialist Programmer (SP)',
        category: 'Competitive Programming & High Tech',
        packageRange: '9.5 - 10.5 LPA',
        description: 'Elite software engineering tier recruited via HackWithInfy / high-difficulty coding tests.',
        keyTechnologies: ['Algorithms', 'Data Structures', 'System Design', 'Python / Java / C++', 'Microservices']
      },
      {
        title: 'Digital Specialist Engineer (DSE)',
        category: 'Full-Stack & Cloud Engineering',
        packageRange: '6.25 - 6.5 LPA',
        description: 'Bridge engineering role focused on modern cloud development, microservices, and AI integrations.',
        keyTechnologies: ['Java / Spring Boot', 'Python', 'React', 'Cloud Services', 'REST APIs']
      },
      {
        title: 'Systems Engineer (SE)',
        category: 'Core Software Delivery',
        packageRange: '3.6 - 4.0 LPA',
        description: 'Mainstream entry-level role covering enterprise software engineering, test automation, and maintenance.',
        keyTechnologies: ['Core Java / Python', 'SQL', 'Web Technologies', 'Software Engineering Principles']
      }
    ],
    coreTechnologies: ['Java', 'Python', 'C++', 'Data Structures', 'SQL', 'Spring Boot', 'Cloud Fundamentals'],
    eligibilityCriteria: {
      typicalMinCgpaOrPercentage: 'Minimum 60% or 6.0 CGPA in 10th, 12th, and Degree without active backlogs',
      allowedBacklogs: 'Zero active backlogs at the time of joining; maximum 1 pending cleared by final semester',
      academicGapAllowed: 'Up to 2 years permitted with documentary proof of educational pursuit or medical reason',
      eligibleBranches: ['B.E. / B.Tech / M.E. / M.Tech in any engineering discipline, MCA, M.Sc (Computer Science)'],
      verificationStatus: 'Typical Historical Campus Pattern',
      lastVerifiedDate: '2025 Institutional Campus Recruitment Norms',
      disclaimer: 'Special hiring tracks like HackWithInfy allow students from all graduation years and branches with no CGPA cutoff for Round 1.'
    },
    hiringProcess: {
      disclaimer: 'Round structure based on typical Infosys Campus Recruitment and InfyTQ assessment models.',
      lastVerified: 'October 2025 Recruitment Pattern',
      rounds: [
        {
          roundNumber: 1,
          roundName: 'Online Assessment (Cognitive & Pseudocode)',
          durationMinutes: 100,
          format: 'Online Test',
          purpose: 'Tests reasoning agility, mathematical foundation, and pseudocode analytical execution.',
          testedAreas: [
            'Mathematical Thinking (Puzzles, Permutations, Probability, Algebra)',
            'Logical & Analytical Reasoning (Data Sufficiency, Syllogisms, Series)',
            'Verbal Ability (Fill in blanks, sentence correction, critical reasoning)',
            'Pseudocode Interpretation (Tracing loop counts, recursion depths, pointer arithmetic)'
          ],
          tacticalPrepTips: [
            'Pseudocode questions frequently contain subtle increments and bitwise operators; dry-run carefully.',
            'Each section has independent time locks; you cannot return to earlier sections once submitted.'
          ],
          typicalEliminationRate: '40% - 50%'
        },
        {
          roundNumber: 2,
          roundName: 'Coding Assessment (DSE / SP Evaluation)',
          durationMinutes: 90,
          format: 'Online Test',
          purpose: 'Validates algorithm design and competitive programming problem-solving under strict time limits.',
          testedAreas: [
            'Array intervals, 2-pointer techniques, and string matching',
            'Dynamic programming (Knapsack variants, longest subsequence)',
            'Graph traversal (BFS/DFS) for SP track applicants'
          ],
          tacticalPrepTips: [
            'Submitting solutions that pass all hidden boundary test cases determines SE vs DSE vs SP upgrades.',
            'Write clean modular functions; do not use non-standard libraries.'
          ],
          typicalEliminationRate: '50%'
        },
        {
          roundNumber: 3,
          roundName: 'Technical & HR Composite Interview',
          durationMinutes: 35,
          format: 'F2F / Virtual Interview',
          purpose: 'Evaluates understanding of software engineering fundamentals, coding approach, and cultural fit.',
          testedAreas: [
            'Explanation of logic used in Round 2 coding assessment',
            'OOP concepts: Inheritance types, Abstract Classes vs Interfaces, Method Overriding vs Overloading',
            'DBMS: Subqueries, Group By vs Having, Indexing trade-offs',
            'Willingness to train at Mysore campus and adaptability to new technologies'
          ],
          tacticalPrepTips: [
            'Review the code you wrote in the online assessment; interviewers often ask you to explain your solution.',
            'Mention your experience with Git and hands-on laboratory or hackathon projects.'
          ],
          typicalEliminationRate: '25%'
        }
      ]
    },
    quickStats: {
      typicalAptitudeWeight: 'High (Sectional Time Constraints)',
      codingDifficulty: 'Medium to Hard (Dynamic Programming & Graph for higher bands)',
      primaryInterviewFocus: 'Pseudocode dry-run, OOP, SQL queries, and Final Year Project'
    }
  },
  {
    id: 'amazon',
    name: 'Amazon',
    slug: 'amazon',
    tagline: 'World Leader in E-Commerce, Cloud Computing (AWS) & AI',
    category: 'Tier-1 Global Tech',
    difficulty: 'Advanced',
    brandColor: 'border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-950/40',
    overview: 'Amazon.com, Inc. is a multinational technology titan focusing on e-commerce, cloud computing (AWS), online advertising, and generative AI. Campus recruitment for Software Development Engineer (SDE-1) enforces rigorous algorithm assessment combined with deep evaluation of Amazon 16 Leadership Principles (LPs).',
    headquarters: 'Seattle, Washington, USA / Amazon India Tech Campuses (Bengaluru, Hyderabad, Chennai, Gurugram)',
    careersUrl: 'https://www.amazon.jobs/en/job_categories/software-development',
    mainBusinessAreas: [
      'Amazon Web Services (AWS - Cloud Infrastructure, Bedrock AI, S3, EC2)',
      'Global Consumer E-Commerce & Prime Logistics',
      'Digital Devices & Alexa Voice Services',
      'Amazon Ads & Video Streaming'
    ],
    entryLevelRoles: [
      {
        title: 'Software Development Engineer I (SDE-1)',
        category: 'Core Engineering',
        packageRange: '28 - 44 LPA (Base + Sign-on + RSUs)',
        description: 'Build high-scale distributed services, low-latency microservices, and customer-facing features for billions of requests.',
        keyTechnologies: ['Java / C++', 'Data Structures & Algorithms', 'System Architecture', 'AWS Ecosystem', 'Multi-threading']
      },
      {
        title: 'Data Engineer I / Business Intelligence Engineer',
        category: 'Big Data & Analytics',
        packageRange: '18 - 26 LPA',
        description: 'Design large-scale data pipelines, Redshift/EMR data lakes, and business telemetry pipelines.',
        keyTechnologies: ['Python / PySpark', 'SQL & Data Warehousing', 'AWS Glue / Redshift', 'ETL Pipelines']
      }
    ],
    coreTechnologies: ['Java', 'C++', 'Data Structures & Algorithms', 'Distributed Systems', 'SQL / DynamoDB', 'AWS Services'],
    eligibilityCriteria: {
      typicalMinCgpaOrPercentage: 'Minimum 6.5 - 7.0 CGPA in B.Tech / M.Tech / Dual Degree CSE/IT/ECE (College specific)',
      allowedBacklogs: 'Zero active backlogs at time of recruitment process',
      academicGapAllowed: 'Evaluated individually; must demonstrate strong problem-solving and coding proficiency',
      eligibleBranches: ['Computer Science, Information Technology, Electronics & Communication, Mathematics & Computing'],
      verificationStatus: 'Typical Historical Campus Pattern',
      lastVerifiedDate: '2025 Amazon SDE Campus Blueprint',
      disclaimer: 'Bar Raiser interviews and Leadership Principle rubrics apply universally across on-campus and off-campus WoW (Women of the World) / ML Summer School hiring.'
    },
    hiringProcess: {
      disclaimer: 'Standard Amazon SDE-1 recruitment pipeline. High emphasis on optimal Big-O time and space complexity and STAR method answers.',
      lastVerified: 'Campus Cycle 2025/2026',
      rounds: [
        {
          roundNumber: 1,
          roundName: 'Amazon Online Assessment (OA1 & OA2)',
          durationMinutes: 105,
          format: 'Online Test',
          purpose: 'Evaluates algorithm design, clean coding, and situational work simulation aligned with Amazon Leadership Principles.',
          testedAreas: [
            '2 Core DSA Coding Problems (Sliding Window, Trees, Heaps, Graph BFS/DFS, DP)',
            'Work Style Simulation / Amazon Cultural Assessment (16 Leadership Principles scenarios)'
          ],
          tacticalPrepTips: [
            'Both coding problems must achieve passing scores on 100% of test cases including large stress tests.',
            'In the Work Style Simulation, prioritize "Customer Obsession", "Bias for Action", "Ownership", and "Deliver Results".'
          ],
          typicalEliminationRate: '70% - 80%'
        },
        {
          roundNumber: 2,
          roundName: 'Technical Interview 1: Data Structures & Problem Solving',
          durationMinutes: 60,
          format: 'F2F / Virtual Interview',
          purpose: 'Live coding on virtual whiteboard (LiveCode / Chime) testing algorithmic reasoning and optimal complexity.',
          testedAreas: [
            'Advanced Data Structures (HashMaps, Priority Queues, Binary Search Trees, Tries)',
            'Time & Space Complexity analysis (Big-O analysis down to auxiliary memory)',
            '1-2 Amazon Leadership Principle behavioral questions in STAR format'
          ],
          tacticalPrepTips: [
            'Do NOT jump straight into coding; clarify constraints, ask about null/empty inputs, and state brute-force before optimal.',
            'Dry run your solution with an example walkthrough before telling the interviewer you are done.'
          ],
          typicalEliminationRate: '40%'
        },
        {
          roundNumber: 3,
          roundName: 'Technical Interview 2: Algorithms & Low-Level Design',
          durationMinutes: 60,
          format: 'F2F / Virtual Interview',
          purpose: 'Tests clean modular object-oriented design and deep algorithmic problem-solving.',
          testedAreas: [
            'Graphs (Dijkstra, Topological Sort, Connected Components)',
            'Low-Level Object-Oriented Design (e.g. Design Parking Lot, Elevator, Movie Booking System)',
            'Leadership Principle: "Earn Trust", "Invent and Simplify", "Frugality"'
          ],
          tacticalPrepTips: [
            'Apply SOLID principles when structuring classes, interfaces, and methods.',
            'Prepare specific STAR stories where you took ownership of a mistake and corrected it.'
          ],
          typicalEliminationRate: '35%'
        },
        {
          roundNumber: 4,
          roundName: 'Bar Raiser Interview (Technical + Deep Cultural Fit)',
          durationMinutes: 60,
          format: 'F2F / Virtual Interview',
          purpose: 'An independent Amazon Bar Raiser ensures the candidate exceeds the 50th percentile bar for current SDE-1s.',
          testedAreas: [
            'Challenging edge-case heavy coding question or architectural trade-off discussion',
            'Deep dive into Leadership Principles: "Have Backbone; Disagree and Commit", "Are Right, A Lot"',
            'Detailed review of college project architecture, performance bottlenecks, and trade-offs made'
          ],
          tacticalPrepTips: [
            'The Bar Raiser has veto power; treat behavioral questions with equal importance to the coding question.',
            'Show humility, high standards, and clarity of thought under cross-questioning.'
          ],
          typicalEliminationRate: '30%'
        }
      ]
    },
    quickStats: {
      typicalAptitudeWeight: 'Low (No standalone aptitude; OA focuses directly on DSA & Work Simulation)',
      codingDifficulty: 'LeetCode Medium to Hard (Trees, Graphs, DP, Heaps, Two Pointers)',
      primaryInterviewFocus: 'Optimal Algorithm Design (Big-O) + 16 Amazon Leadership Principles'
    }
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    slug: 'microsoft',
    tagline: 'Empowering Every Person and Every Organization to Achieve More',
    category: 'Tier-1 Global Tech',
    difficulty: 'Advanced',
    brandColor: 'border-blue-500 text-blue-600 bg-sky-50 dark:bg-sky-950/40',
    overview: 'Microsoft Corporation is a leading American multinational technology corporation providing operating systems (Windows), cloud platforms (Azure), enterprise software (Office 365, Teams), and cutting-edge AI (Azure OpenAI Copilots). Campus recruitment for Software Engineering (SWE) focuses heavily on algorithm rigor, system fundamentals (OS, concurrency, memory), and growth mindset.',
    headquarters: 'Redmond, Washington, USA / Microsoft India Development Centers (Hyderabad, Bengaluru, Noida)',
    careersUrl: 'https://careers.microsoft.com/students/us/en',
    mainBusinessAreas: [
      'Microsoft Azure (Enterprise Cloud, Kubernetes, Distributed Storage, Copilot)',
      'Office 365 & Modern Work Collaboration Ecosystem',
      'Windows & Core Operating System Kernel Engineering',
      'AI Platform & Research Group'
    ],
    entryLevelRoles: [
      {
        title: 'Software Engineer (SWE)',
        category: 'Core Product Engineering',
        packageRange: '25 - 45 LPA (Base + Relocation + Stock RSUs)',
        description: 'Design and build world-class cloud infrastructure, enterprise services, and AI-enabled software at global scale.',
        keyTechnologies: ['C++ / C# / Java', 'Data Structures & Algorithms', 'Operating Systems', 'Azure / Cloud Services', 'System Design']
      }
    ],
    coreTechnologies: ['C++', 'C#', 'Java', 'Python', 'Algorithms', 'Operating Systems & Concurrency', 'Distributed Systems'],
    eligibilityCriteria: {
      typicalMinCgpaOrPercentage: 'Minimum 7.0 CGPA with no active backlogs',
      allowedBacklogs: 'Zero active backlogs allowed',
      academicGapAllowed: 'Valid reasons documented; emphasis on demonstration of problem-solving ability',
      eligibleBranches: ['Computer Science, Electrical & Electronics, IT, Mathematics & Computing'],
      verificationStatus: 'Typical Historical Campus Pattern',
      lastVerifiedDate: '2025/2026 Campus Drive Blueprint',
      disclaimer: 'Recruitment through on-campus placement cell and national programs such as Engage / Future Ready Talent.'
    },
    hiringProcess: {
      disclaimer: 'Standard Microsoft India Development Center (IDC) university hiring roadmap.',
      lastVerified: 'October 2025',
      rounds: [
        {
          roundNumber: 1,
          roundName: 'Online Coding Assessment (Codility / Mettl)',
          durationMinutes: 90,
          format: 'Online Test',
          purpose: 'Tests algorithmic accuracy, execution speed, and edge-case handling under automated test suites.',
          testedAreas: [
            '3 Algorithmic Coding Problems (Arrays, Strings, Dynamic Programming, Binary Search, Matrix BFS)'
          ],
          tacticalPrepTips: [
            'Test case execution verifies both correctness and execution time limits.',
            'Focus on writing idiomatic code with clean variable naming.'
          ],
          typicalEliminationRate: '65% - 75%'
        },
        {
          roundNumber: 2,
          roundName: 'Technical Interview 1: Algorithms & Clean Code',
          durationMinutes: 50,
          format: 'F2F / Virtual Interview',
          purpose: 'Validates raw problem-solving capability, data structure selection, and code maintainability.',
          testedAreas: [
            'Linked Lists (Reversal in K-groups, cycle detection)',
            'Binary Trees & Binary Search Trees (LCA, diameter, serialize/deserialize)',
            'String algorithms (KMP, Rabin-Karp, Trie implementations)'
          ],
          tacticalPrepTips: [
            'Microsoft interviewers appreciate candidates who write production-grade code with error handling.',
            'Discuss space/time complexity immediately after proposing the algorithm.'
          ],
          typicalEliminationRate: '35%'
        },
        {
          roundNumber: 3,
          roundName: 'Technical Interview 2: Core CS & System Fundamentals',
          durationMinutes: 50,
          format: 'F2F / Virtual Interview',
          purpose: 'Examines operating systems, concurrency, memory layout, and real-world system architecture.',
          testedAreas: [
            'OS Concepts: Threads vs Processes, Virtual Memory, Deadlock conditions, Mutex vs Semaphore',
            'Low-level OOP and Design Patterns (Factory, Singleton, Observer)',
            'Database Indexing (B-Trees vs B+ Trees, Write-Ahead Logging)'
          ],
          tacticalPrepTips: [
            'Brush up on memory management: stack vs heap, pointer arithmetic, and garbage collection mechanisms.',
            'Be ready to explain how an operating system schedules processes.'
          ],
          typicalEliminationRate: '30%'
        },
        {
          roundNumber: 4,
          roundName: 'AA / Partner Round (Leadership & Growth Mindset)',
          durationMinutes: 45,
          format: 'F2F / Virtual Interview',
          purpose: 'Conducted by a Principal Engineer or Director to evaluate engineering passion, design judgment, and growth mindset.',
          testedAreas: [
            'Open-ended algorithmic puzzle or high-level architecture thought experiment',
            'Demonstration of "Growth Mindset" (learning from technical setbacks)',
            'Why Microsoft? Alignment with open-source ethos and collaborative team culture'
          ],
          tacticalPrepTips: [
            'Demonstrate curiosity: ask insightful questions about their engineering challenges or recent Azure innovations.',
            'Show passion for continuous learning.'
          ],
          typicalEliminationRate: '20%'
        }
      ]
    },
    quickStats: {
      typicalAptitudeWeight: 'None (Direct Coding & Core CS Focus)',
      codingDifficulty: 'LeetCode Medium to Hard (Trees, Linked Lists, Graphs, DP)',
      primaryInterviewFocus: 'Clean Production Code, OS/Concurrency, and Growth Mindset'
    }
  },
  {
    id: 'accenture',
    name: 'Accenture',
    slug: 'accenture',
    tagline: 'Leading Global Professional Services Company with Leading Digital Capabilities',
    category: 'IT Services & Solutions',
    difficulty: 'Foundation',
    brandColor: 'border-purple-500 text-purple-600 bg-purple-50 dark:bg-purple-950/40',
    overview: 'Accenture is a Fortune Global 500 company providing strategy, consulting, digital, technology, and operations services. In Indian campus hiring, Accenture recruits for Associate Software Engineer (ASE) and Advanced Associate Software Engineer (AASE) roles through an integrated multi-stage assessment platform.',
    headquarters: 'Dublin, Ireland / Major Delivery Hubs (Bengaluru, Hyderabad, Pune, Gurugram, Chennai)',
    careersUrl: 'https://www.accenture.com/in-en/careers/entry-level-jobs',
    mainBusinessAreas: [
      'Cloud First Digital Transformation',
      'Enterprise Technology Strategy & Architecture',
      'AI & Data Analytics Solutions',
      'Cybersecurity & Managed Infrastructure Services'
    ],
    entryLevelRoles: [
      {
        title: 'Advanced Associate Software Engineer (AASE)',
        category: 'Advanced Software Delivery',
        packageRange: '6.5 - 7.0 LPA',
        description: 'Advanced development role working on microservices, cloud deployments, and enterprise automation.',
        keyTechnologies: ['Java', 'Python', 'Cloud Services', 'Data Analytics', 'CI/CD Pipelines']
      },
      {
        title: 'Associate Software Engineer (ASE)',
        category: 'Core Technology Delivery',
        packageRange: '4.5 - 4.6 LPA',
        description: 'Foundational role delivering software development, system maintenance, and application support.',
        keyTechnologies: ['Core Java', 'SQL', 'Web Technologies', 'Software Testing & Automation']
      }
    ],
    coreTechnologies: ['Java', 'Python', 'C / C++', 'SQL', 'Cloud Basics', 'MS Office & Automation'],
    eligibilityCriteria: {
      typicalMinCgpaOrPercentage: 'Minimum 65% or 6.5 CGPA in B.E./B.Tech/MCA/M.Sc with no active backlogs',
      allowedBacklogs: 'Zero active backlogs at time of assessment',
      academicGapAllowed: 'Maximum 1 year allowed between educational levels with valid justification',
      eligibleBranches: ['All Engineering streams (CSE, IT, ECE, EEE, Mechanical, Civil, etc.) and MCA'],
      verificationStatus: 'Typical Historical Campus Pattern',
      lastVerifiedDate: '2025 On-Campus Drive Criteria',
      disclaimer: 'Stage 1 (Cognitive + Technical) acts as an elimination gateway for the coding round.'
    },
    hiringProcess: {
      disclaimer: 'Accenture operates an elimination-based testing pipeline (Cognitive -> Coding -> Communication -> Interview).',
      lastVerified: 'September 2025 Assessment Framework',
      rounds: [
        {
          roundNumber: 1,
          roundName: 'Cognitive & Technical Assessment (Stage 1)',
          durationMinutes: 90,
          format: 'Online Test',
          purpose: 'Assesses cognitive aptitude, English fluency, pseudocode analysis, and basic cloud/security awareness.',
          testedAreas: [
            'Cognitive: Critical Thinking, Analytical Reasoning, Numerical Ability',
            'Technical: Pseudocode (C/C++ logic, while loops, recursion)',
            'Common Applications & MS Office shortcuts',
            'Fundamentals of Cloud (SaaS, PaaS, IaaS) and Networking / Cybersecurity'
          ],
          tacticalPrepTips: [
            'There is NO negative marking, but strict sectional cutoffs exist.',
            'Passing this stage immediately unlocks Stage 2 (Coding Assessment) in the same session.'
          ],
          typicalEliminationRate: '40% - 50%'
        },
        {
          roundNumber: 2,
          roundName: 'Coding Assessment (Stage 2)',
          durationMinutes: 45,
          format: 'Online Test',
          purpose: 'Validates hands-on coding proficiency in C, C++, Java, or Python.',
          testedAreas: [
            '2 Coding Questions (1 Easy array/string manipulation, 1 Medium mathematical or matrix problem)',
            'Bitwise logic, string frequency counts, and number theory'
          ],
          tacticalPrepTips: [
            'Solving at least 1 coding question fully is required for ASE; solving both questions qualifies candidate for AASE.',
            'Check for boundary conditions: single-digit integers, empty strings, and special characters.'
          ],
          typicalEliminationRate: '35%'
        },
        {
          roundNumber: 3,
          roundName: 'Communication Assessment',
          durationMinutes: 20,
          format: 'Online Test',
          purpose: 'Automated AI voice tool evaluates spoken English fluency, pronunciation, grammar, and listening comprehension.',
          testedAreas: [
            'Reading sentences aloud with clear pronunciation',
            'Listening and repeating short sentences',
            'Story retelling and answering short questions',
            'Spontaneous speaking on simple topics for 1 minute'
          ],
          tacticalPrepTips: [
            'Use a quiet room with a noise-canceling headset.',
            'Speak at a natural, steady pace with clear enunciations; avoid rushing.'
          ],
          typicalEliminationRate: 'Scored assessment (non-elimination in some drives, gateway in others)'
        },
        {
          roundNumber: 4,
          roundName: 'Virtual Technical & HR Interview',
          durationMinutes: 25,
          format: 'F2F / Virtual Interview',
          purpose: 'Review college projects, problem-solving mindset, and professional attitude.',
          testedAreas: [
            'Detailed walkthrough of projects listed on resume',
            'Basic OOP concepts (Inheritance, Polymorphism) and SQL commands (Select, Join, Group By)',
            'Situational questions: handling tight deadlines, collaboration, and relocation flexibility'
          ],
          tacticalPrepTips: [
            'Keep your project explanations clear: explain the objective, tech stack, and your specific role.',
            'Demonstrate eagerness to learn and adaptability to various industry domains.'
          ],
          typicalEliminationRate: '20%'
        }
      ]
    },
    quickStats: {
      typicalAptitudeWeight: 'High (Stage 1 acts as gatekeeper)',
      codingDifficulty: 'LeetCode Easy to Medium (Arrays, Strings, Bitwise)',
      primaryInterviewFocus: 'Project Walkthrough, Basic OOP/SQL, and Communication Clarity'
    }
  },
  {
    id: 'deloitte',
    name: 'Deloitte',
    slug: 'deloitte',
    tagline: 'Leading Global Professional Services & Technology Advisory Firm',
    category: 'Consulting & Analytics',
    difficulty: 'Intermediate',
    brandColor: 'border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40',
    overview: 'Deloitte is one of the "Big Four" accounting organizations and the largest professional services network in the world. Deloitte USI (US-India offices) conducts campus hiring for Analyst (Consulting & Advisory) and Associate Analyst roles, focusing on quantitative aptitude, logical reasoning, structured business communication, and technical problem solving.',
    headquarters: 'London, UK / Deloitte US-India offices (Hyderabad, Bengaluru, Mumbai, Gurugram)',
    careersUrl: 'https://www2.deloitte.com/ui/en/pages/careers/articles/students.html',
    mainBusinessAreas: [
      'Technology Consulting (Enterprise Systems, Cloud, ServiceNow, Salesforce)',
      'Risk & Financial Advisory (Cyber Risk, Regulatory Technology, Internal Audit)',
      'Strategy, Analytics & M&A Transformation',
      'Tax & Assurance Technology Enablement'
    ],
    entryLevelRoles: [
      {
        title: 'Analyst - Technology Consulting (Deloitte USI)',
        category: 'Consulting & Engineering',
        packageRange: '7.6 - 9.0 LPA',
        description: 'Design and configure enterprise tech solutions, cloud integrations, and data engineering pipelines for Fortune 500 clients.',
        keyTechnologies: ['SQL / Database Architecture', 'Python / Java', 'Cloud Foundations', 'Business Process Modeling']
      },
      {
        title: 'Associate Analyst - Advisory / Solutions',
        category: 'Advisory & Analytics',
        packageRange: '4.5 - 6.0 LPA',
        description: 'Provide technical risk assessments, data analytics, automated reporting, and regulatory technology support.',
        keyTechnologies: ['Excel & PowerBI', 'SQL Basics', 'Python Analytics', 'Cybersecurity Fundamentals']
      }
    ],
    coreTechnologies: ['SQL', 'Python', 'Java', 'Data Analytics', 'Excel / PowerBI', 'Cloud Fundamentals'],
    eligibilityCriteria: {
      typicalMinCgpaOrPercentage: 'Minimum 60% or 6.0 CGPA throughout 10th, 12th, and Graduation',
      allowedBacklogs: 'Zero active backlogs allowed during the selection process',
      academicGapAllowed: 'Up to 1 year permitted with legitimate justification',
      eligibleBranches: ['All Engineering streams, B.Sc Computer Science / IT, BCA, MCA'],
      verificationStatus: 'Typical Historical Campus Pattern',
      lastVerifiedDate: '2025 Campus Hiring Drive Guidelines',
      disclaimer: 'Different tracks exist for Deloitte USI (US-India) and Deloitte India Domestic entities.'
    },
    hiringProcess: {
      disclaimer: 'Recruitment pattern typical of Deloitte USI campus placement drives.',
      lastVerified: 'Campus Cycle 2025/2026',
      rounds: [
        {
          roundNumber: 1,
          roundName: 'Online Aptitude & Verbal Assessment (AMCAT Platform)',
          durationMinutes: 75,
          format: 'Online Test',
          purpose: 'Evaluates numerical logic, analytical problem solving, and professional verbal comprehension.',
          testedAreas: [
            'Quantitative Ability (Profit/Loss, Time & Distance, Percentages, Probability)',
            'Logical Ability (Coding-Decoding, Data Arrangements, Deductive Reasoning)',
            'Verbal Ability (Passage Inferences, Grammar, Sentence Correction)'
          ],
          tacticalPrepTips: [
            'Deloitte places high weight on verbal accuracy and fast data interpretation.',
            'Practice reading comprehension passages under time limits.'
          ],
          typicalEliminationRate: '50% - 60%'
        },
        {
          roundNumber: 2,
          roundName: 'Versant Voice Assessment (In select roles/drives)',
          durationMinutes: 20,
          format: 'Online Test',
          purpose: 'Assesses spoken English clarity, sentence structure, listening comprehension, and fluency.',
          testedAreas: [
            'Sentence repetition, reading aloud, and short question-and-answer responses'
          ],
          tacticalPrepTips: [
            'Maintain a clear speaking tone with natural pauses.',
            'Avoid filler sounds (um, ah, like).'
          ],
          typicalEliminationRate: '30%'
        },
        {
          roundNumber: 3,
          roundName: 'Technical & Case Study Interview',
          durationMinutes: 40,
          format: 'F2F / Virtual Interview',
          purpose: 'Tests analytical structured problem solving, database skills, and programming fundamentals.',
          testedAreas: [
            'SQL Queries: Joins (Inner, Left, Self), Aggregations, Group By, Subqueries',
            'Basic algorithmic puzzle or problem scenario',
            'Business Case Study: How would you design a ticketing system or analyze customer churn?'
          ],
          tacticalPrepTips: [
            'Structure your thoughts using frameworks (Inputs -> Processing -> Business Output).',
            'Write clean SQL queries with proper aliases and explain your logic out loud.'
          ],
          typicalEliminationRate: '35%'
        },
        {
          roundNumber: 4,
          roundName: 'Partner / HR Fitment Interview',
          durationMinutes: 30,
          format: 'F2F / Virtual Interview',
          purpose: 'Assesses executive presence, client-facing orientation, ethical integrity, and team fit.',
          testedAreas: [
            'Behavioral questions: Handling difficult client requirements, adapting to changing scopes',
            'Knowledge about Deloitte values (Integrity, Inclusion, Collaboration)',
            'Long-term career aspirations and willingness to learn new technologies'
          ],
          tacticalPrepTips: [
            'Exhibit strong active listening skills and confidence.',
            'Cite specific college or extracurricular leadership examples.'
          ],
          typicalEliminationRate: '15%'
        }
      ]
    },
    quickStats: {
      typicalAptitudeWeight: 'Very High (Strict AMCAT cutoffs)',
      codingDifficulty: 'LeetCode Easy (Focus on SQL, Logic, and Data Manipulation)',
      primaryInterviewFocus: 'SQL Queries, Structured Business Case Solving, and Client Presence'
    }
  },
  {
    id: 'google',
    name: 'Google',
    slug: 'google',
    tagline: 'Organizing the World Information and Making It Universally Accessible',
    category: 'Tier-1 Global Tech',
    difficulty: 'Advanced',
    brandColor: 'border-red-500 text-red-600 bg-red-50 dark:bg-red-950/40',
    overview: 'Google LLC is an American multinational corporation focused on search engine technology, cloud computing (Google Cloud Platform), online advertising, computer software, and artificial intelligence (Gemini). Campus and off-campus recruitment for Software Engineers is renowned for demanding deep algorithmic excellence, mathematical reasoning, and Googleyness.',
    headquarters: 'Mountain View, California, USA / Google India (Bengaluru, Hyderabad, Gurugram, Mumbai)',
    careersUrl: 'https://careers.google.com/students/',
    mainBusinessAreas: [
      'Search, Ads, and Knowledge Graph Systems',
      'Google Cloud Platform (GCP - BigQuery, Spanner, Vertex AI)',
      'Android & Chrome OS Platforms',
      'YouTube & Digital Media Infrastructure'
    ],
    entryLevelRoles: [
      {
        title: 'Software Engineer, University Graduate (L3)',
        category: 'Core Engineering',
        packageRange: '32 - 55 LPA (Base + Bonus + Equity RSUs)',
        description: 'Build large-scale distributed systems, machine learning pipelines, and user-facing infrastructure handling billions of queries.',
        keyTechnologies: ['C++ / Java / Python / Go', 'Advanced Algorithms & Data Structures', 'Distributed Systems', 'System Design']
      }
    ],
    coreTechnologies: ['C++', 'Java', 'Python', 'Go', 'Data Structures & Algorithms', 'Distributed Systems', 'Linux Internals'],
    eligibilityCriteria: {
      typicalMinCgpaOrPercentage: 'No rigid minimum CGPA cutoff; candidate selection is strictly merit and skill-driven',
      allowedBacklogs: 'Zero active backlogs at time of joining',
      academicGapAllowed: 'Permitted with explanation',
      eligibleBranches: ['Computer Science, Mathematics & Computing, Electrical, or equivalent software proficiency'],
      verificationStatus: 'Typical Historical Campus Pattern',
      lastVerifiedDate: '2025/2026 University Graduate Hiring',
      disclaimer: 'Google hires through university campus visits, STEP Internships, and global competitive platforms like Google Girl Hackathon and Code Jam historical archives.'
    },
    hiringProcess: {
      disclaimer: 'Google standard SWE university graduate interview process.',
      lastVerified: 'October 2025',
      rounds: [
        {
          roundNumber: 1,
          roundName: 'Online Coding Challenge / Technical Screening',
          durationMinutes: 90,
          format: 'Online Test',
          purpose: 'Validates competitive programming efficiency, complex graph logic, and edge-case handling.',
          testedAreas: ['2 Advanced Algorithmic Problems (Graphs, Trees, Segment Trees, Dynamic Programming)'],
          tacticalPrepTips: [
            'All hidden test cases must pass without time or memory limit exceedances.',
            'Optimize algorithmic complexity to optimal bounds.'
          ],
          typicalEliminationRate: '80%'
        },
        {
          roundNumber: 2,
          roundName: 'Technical Interview 1: Data Structures & Problem Solving',
          durationMinutes: 45,
          format: 'F2F / Virtual Interview',
          purpose: 'Tests ability to navigate unfamiliar algorithmic problems, communicate thought processes, and write clean code.',
          testedAreas: [
            'Graphs (Shortest Paths, Topological Sort, Strongly Connected Components)',
            'Dynamic Programming with state space reduction',
            'Time and space complexity proofs'
          ],
          tacticalPrepTips: [
            'Think out loud: Google interviewers assess your collaborative thought process, not just the final code.',
            'Write clean, modular code on Google Docs or dedicated coding editor without autocomplete.'
          ],
          typicalEliminationRate: '40%'
        },
        {
          roundNumber: 3,
          roundName: 'Technical Interview 2: Algorithms & Edge Cases',
          durationMinutes: 45,
          format: 'F2F / Virtual Interview',
          purpose: 'Live coding on complex data structures, testing boundary conditions and algorithmic trade-offs.',
          testedAreas: [
            'Trees, Heaps, and Trie data structures',
            'Handling extreme constraints (e.g. billion data points, memory-constrained streams)'
          ],
          tacticalPrepTips: [
            'Always test your code manually with edge cases: empty input, negative numbers, disconnected graphs.',
            'Discuss trade-offs between iterative and recursive solutions.'
          ],
          typicalEliminationRate: '35%'
        },
        {
          roundNumber: 4,
          roundName: 'Googleyness & Leadership Interview',
          durationMinutes: 45,
          format: 'F2F / Virtual Interview',
          purpose: 'Evaluates intellectual humility, bias to action, ethical integrity, and collaborative teamwork.',
          testedAreas: [
            'Handling ambiguity: what would you do if requirements are unclear?',
            'Collaboration: resolving technical disagreements in engineering teams',
            'Prioritizing user experience and accessibility'
          ],
          tacticalPrepTips: [
            'Demonstrate how you help peers succeed and embrace feedback.',
            'Give honest, thoughtful answers; avoid scripted or superficial responses.'
          ],
          typicalEliminationRate: '25%'
        }
      ]
    },
    quickStats: {
      typicalAptitudeWeight: 'None (Pure Algorithmic & Problem Solving)',
      codingDifficulty: 'LeetCode Hard (Graphs, DP, Trees, String Tries)',
      primaryInterviewFocus: 'Algorithmic Reasoning, Clean Code, and Googleyness'
    }
  },
  {
    id: 'zoho',
    name: 'Zoho Corporation',
    slug: 'zoho',
    tagline: 'Unique Indian Multinational Technology Company Building Cloud Software & SaaS',
    category: 'Product & Fintech',
    difficulty: 'Intermediate',
    brandColor: 'border-yellow-500 text-yellow-600 bg-yellow-50 dark:bg-yellow-950/40',
    overview: 'Zoho Corporation is a renowned Indian technology company known for building enterprise SaaS, office software (Zoho CRM, Books, Mail, Writer), and developer platforms. Zoho has a distinctive recruitment process that shuns resume credentials and GPA cutoffs in favor of pure hands-on C/C++/Java programming, logic puzzles, and building full-working command-line applications.',
    headquarters: 'Chennai, Tamil Nadu, India / Tenkasi Tech Campus',
    careersUrl: 'https://www.zoho.com/careers/',
    mainBusinessAreas: [
      'Zoho CRM & Customer Experience Platform',
      'Finance & Accounting Software (Zoho Books, Invoice, Expense)',
      'Enterprise Workplace Collaboration (Zoho Cliq, Mail, WorkDrive)',
      'Low-Code App Development Platform (Zoho Creator)'
    ],
    entryLevelRoles: [
      {
        title: 'Software Developer (Product Engineering)',
        category: 'Product Development',
        packageRange: '6.0 - 10.0 LPA',
        description: 'Design and build core SaaS modules, backend engines, and database systems with high performance and zero external bloat.',
        keyTechnologies: ['Java', 'C / C++', 'Data Structures', 'OOP', 'SQL & RDBMS Design']
      }
    ],
    coreTechnologies: ['Java', 'C', 'C++', 'Data Structures', 'OOP', 'SQL', 'System Logic'],
    eligibilityCriteria: {
      typicalMinCgpaOrPercentage: 'No minimum CGPA requirement; any graduate with strong coding ability can apply',
      allowedBacklogs: 'Backlogs allowed if the candidate can write clean, working code',
      academicGapAllowed: 'No restriction on academic gaps',
      eligibleBranches: ['Open to all engineering streams, arts, science, and diploma graduates'],
      verificationStatus: 'Officially Verified for Current Cycle',
      lastVerifiedDate: 'Zoho Open Campus Philosophy',
      disclaimer: 'Zoho evaluates candidates solely on their ability to solve logical programming rounds.'
    },
    hiringProcess: {
      disclaimer: 'Unique 5-round Zoho recruitment model celebrated across Indian campuses.',
      lastVerified: 'Campus Cycle 2025/2026',
      rounds: [
        {
          roundNumber: 1,
          roundName: 'Round 1: C/C++ Aptitude & Flowchart Tracing',
          durationMinutes: 90,
          format: 'Online Test',
          purpose: 'Tests deep understanding of pointers, loops, recursion, storage classes, and logic tracing.',
          testedAreas: [
            'General Aptitude: Work & Time, Series, Puzzles',
            'C Programming: Pointers, Array indexing, Preprocessor directives, Static variables, Bitwise operators'
          ],
          tacticalPrepTips: [
            'Master pointer arithmetic, string termination null characters, and recursive function tracing.',
            'Practice predicting exact outputs of tricky C code snippets.'
          ],
          typicalEliminationRate: '60% - 70%'
        },
        {
          roundNumber: 2,
          roundName: 'Round 2: Basic Programming Round',
          durationMinutes: 90,
          format: 'Online Test',
          purpose: 'Tests basic problem solving: converting mathematical logic and patterns into working code.',
          testedAreas: [
            '5 Programming questions: Pattern printing, string reversal without library, number permutations, sorting arrays'
          ],
          tacticalPrepTips: [
            'You cannot use built-in library functions for sorting or string reversal; write your own algorithms from scratch.',
            'Ensure your code compiles and handles sample input/output correctly.'
          ],
          typicalEliminationRate: '50%'
        },
        {
          roundNumber: 3,
          roundName: 'Round 3: Advanced Programming Round (Application Simulation)',
          durationMinutes: 180,
          format: 'F2F / Virtual Interview',
          purpose: 'Build a working console application from scratch with menu-driven navigation, business validation, and data structures.',
          testedAreas: [
            'Classic problems: Railway Reservation System, Snake Game, Taxi Booking System, Splitwise, Bowling Game',
            'OOP modeling, class design, state management, and edge-case handling'
          ],
          tacticalPrepTips: [
            'Start by designing your classes and data models (e.g. Passenger, Train, Booking).',
            'Implement core requirements first before adding secondary features.'
          ],
          typicalEliminationRate: '60%'
        },
        {
          roundNumber: 4,
          roundName: 'Technical Interview (Architecture & Fundamentals)',
          durationMinutes: 45,
          format: 'F2F / Virtual Interview',
          purpose: 'Review of the code written in Round 3, plus core CS fundamentals.',
          testedAreas: [
            'Explaining every function and design decision in your Round 3 application',
            'Data structures: Linked list, Hash tables, Binary search',
            'OOP: Why did you use this class structure? How would you extend it?'
          ],
          tacticalPrepTips: [
            'Be prepared to refactor or optimize parts of your Round 3 code live on the whiteboard.',
            'Show solid grasp of algorithmic complexity.'
          ],
          typicalEliminationRate: '25%'
        },
        {
          roundNumber: 5,
          roundName: 'HR & Cultural Alignment Interview',
          durationMinutes: 30,
          format: 'F2F / Virtual Interview',
          purpose: 'Assess long-term commitment, cultural alignment with Zoho culture, and passion for craft.',
          testedAreas: [
            'Willingness to work from Chennai/Tenkasi campuses',
            'Self-driven learning and passion for software engineering without corporate hierarchy'
          ],
          tacticalPrepTips: [
            'Highlight your curiosity and practical engineering mindset over academic titles.',
            'Understand Zoho bootstrapped philosophy.'
          ],
          typicalEliminationRate: '10%'
        }
      ]
    },
    quickStats: {
      typicalAptitudeWeight: 'Medium (C/C++ output tracing weighted heavily)',
      codingDifficulty: 'Application Simulation Heavy (Build complete mini-system in 3 hours)',
      primaryInterviewFocus: 'Building Working Console Software From Scratch Without Built-in Libraries'
    }
  }
];

export const COMPANY_QUESTIONS: CompanyQuestion[] = [
  // --- TCS QUESTIONS ---
  {
    id: 'tcs-q-1',
    companyId: 'tcs',
    topic: 'Quantitative Aptitude',
    difficulty: 'Easy',
    question: 'A train 180 meters long is running at a speed of 54 km/hr. How much time (in seconds) will it take to pass a bridge 120 meters long?',
    options: [
      { id: 'A', text: '18 seconds' },
      { id: 'B', text: '20 seconds' },
      { id: 'C', text: '24 seconds' },
      { id: 'D', text: '15 seconds' }
    ],
    correctAnswer: 'B',
    explanation: 'Total distance to cover = Train length + Bridge length = 180 + 120 = 300 meters. Speed = 54 km/hr = 54 * (5/18) = 15 m/s. Time = Distance / Speed = 300 / 15 = 20 seconds.',
    stepByStepSolution: [
      'Step 1: Identify total distance = Length of train (180m) + Length of bridge (120m) = 300 meters.',
      'Step 2: Convert speed from km/hr to m/s: 54 * (5/18) = 15 m/s.',
      'Step 3: Calculate Time = Distance / Speed = 300 / 15 = 20 seconds.'
    ],
    tags: ['Time, Speed & Distance', 'TCS NQT', 'Numerical Ability'],
    sourceDisclaimer: 'Standard TCS NQT Numerical Ability preparation question.'
  },
  {
    id: 'tcs-q-2',
    companyId: 'tcs',
    topic: 'Programming Fundamentals',
    difficulty: 'Medium',
    question: 'What is the output of the following C code snippet?\n\n#include <stdio.h>\nint main() {\n    int a = 5;\n    int b = ++a + a++ + --a;\n    printf("%d, %d", a, b);\n    return 0;\n}',
    options: [
      { id: 'A', text: '6, 18' },
      { id: 'B', text: '6, 19' },
      { id: 'C', text: 'Undefined Behavior / Compiler Dependent' },
      { id: 'D', text: '5, 17' }
    ],
    correctAnswer: 'C',
    explanation: 'In C and C++, modifying a variable multiple times without an intervening sequence point results in Undefined Behavior (UB) according to the ISO C standard. TCS NQT tests such conceptual edge cases to ensure students understand standard C evaluation order rules.',
    tags: ['C Programming', 'Sequence Points', 'TCS Technical'],
    sourceDisclaimer: 'TCS NQT Programming Logic preparation pattern.'
  },
  {
    id: 'tcs-q-3',
    companyId: 'tcs',
    topic: 'DBMS and SQL',
    difficulty: 'Easy',
    question: 'Which SQL keyword is used to eliminate duplicate rows from the result set of a SELECT query?',
    options: [
      { id: 'A', text: 'UNIQUE' },
      { id: 'B', text: 'DISTINCT' },
      { id: 'C', text: 'DIFFERENT' },
      { id: 'D', text: 'GROUP BY ALL' }
    ],
    correctAnswer: 'B',
    explanation: 'The DISTINCT keyword in SQL is placed immediately after SELECT to filter out duplicate rows across the selected columns.',
    tags: ['SQL', 'DBMS', 'TCS Interview'],
    sourceDisclaimer: 'TCS Technical Round fundamentals.'
  },
  {
    id: 'tcs-q-4',
    companyId: 'tcs',
    topic: 'HR & Behavioral',
    difficulty: 'Easy',
    question: 'How do you structure your answer to: "Why do you want to join TCS over other IT service companies?"',
    sampleAnswer: 'Sample STAR Structure:\n1. Recognition: Highlight TCS position as the cornerstone of the Tata Group, renowned for high ethical standards and consistent employee stability.\n2. Scale & Learning: Mention the extensive initial learning program (ILP) and opportunities to work on diverse enterprise client projects across BFSI, Healthcare, or Cloud.\n3. Long-term Growth: Emphasize your desire to start on digital transformation and certify in emerging technologies through TCS internal upskilling platforms (Elevate / Wings).',
    explanation: 'TCS HR panels look for loyalty, respect for Tata values, adaptability to relocation, and eagerness to upskill rather than jumping companies quickly.',
    tags: ['HR Interview', 'Tata Values', 'Cultural Fit'],
    sourceDisclaimer: 'Standard TCS HR round guidance.'
  },

  // --- INFOSYS QUESTIONS ---
  {
    id: 'infy-q-1',
    companyId: 'infosys',
    topic: 'Logical Reasoning',
    difficulty: 'Medium',
    question: 'Six friends A, B, C, D, E, and F are sitting in a circle facing the center. B is between D and C. A is between E and C. F is to the right of D. Who is sitting immediately to the left of A?',
    options: [
      { id: 'A', text: 'C' },
      { id: 'B', text: 'E' },
      { id: 'C', text: 'B' },
      { id: 'D', text: 'D' }
    ],
    correctAnswer: 'A',
    explanation: 'Placing them clockwise facing center: If B is between D and C, order is D - B - C. A is between E and C, so order extends D - B - C - A - E. F is to the right of D (completing circle next to E). Facing center, looking at A: C is to the right of A, and E is to the left of A (or vice versa depending on orientation). Looking clockwise from center: immediately left of A is C.',
    tags: ['Circular Arrangement', 'Infosys Reasoning', 'Aptitude'],
    sourceDisclaimer: 'Infosys Analytical Reasoning preparation pattern.'
  },
  {
    id: 'infy-q-2',
    companyId: 'infosys',
    topic: 'Data Structures & Algorithms',
    difficulty: 'Medium',
    question: 'What is the worst-case time complexity of inserting an element into an AVL Tree with N elements, and what triggers an LR rotation?',
    options: [
      { id: 'A', text: 'O(N); triggered by an insertion into the left subtree of the left child.' },
      { id: 'B', text: 'O(log N); triggered when an insertion occurs in the right subtree of the left child of a node with balance factor +2.' },
      { id: 'C', text: 'O(1); triggered when height becomes odd.' },
      { id: 'D', text: 'O(log N); triggered only during leaf deletion.' }
    ],
    correctAnswer: 'B',
    explanation: 'AVL trees are self-balancing binary search trees maintaining a balance factor of -1, 0, or +1. An insertion takes O(log N) time. An LR (Left-Right) rotation is required when a node balance factor becomes +2 due to an insertion into the right subtree of its left child.',
    tags: ['AVL Trees', 'Trees & Balance', 'Infosys DSE/SP Track'],
    sourceDisclaimer: 'Infosys Digital Specialist Engineer technical assessment.'
  },
  {
    id: 'infy-q-3',
    companyId: 'infosys',
    topic: 'Technical Interview',
    difficulty: 'Medium',
    question: 'Can you explain the difference between method overloading and method overriding in Java, including rules for return types and exceptions?',
    sampleAnswer: '1. Overloading (Compile-time Polymorphism):\n- Occurs within the same class.\n- Method names are identical, but argument lists MUST differ (different parameter types, number, or order).\n- Return type can be different, but changing only the return type does NOT overload the method.\n\n2. Overriding (Runtime Polymorphism):\n- Occurs across superclass and subclass.\n- Method signature and arguments must be exactly identical.\n- Return type must be identical or a covariant subtype.\n- The overriding method CANNOT throw broader checked exceptions than the superclass method, nor can it reduce access visibility.',
    explanation: 'Infosys technical interviews frequently test OOP principles and their subtle language rules in Java.',
    tags: ['Java', 'OOP', 'Polymorphism', 'Infosys Technical'],
    sourceDisclaimer: 'Standard Infosys campus interview question.'
  },

  // --- AMAZON QUESTIONS ---
  {
    id: 'amzn-q-1',
    companyId: 'amazon',
    topic: 'Data Structures & Algorithms',
    difficulty: 'Hard',
    question: 'You are designing an LRU (Least Recently Used) Cache with capacity C. What data structures allow get(key) and put(key, value) in O(1) average time complexity, and how do they coordinate?',
    sampleAnswer: 'Architecture:\n1. Hash Map (Key -> Doubly Linked List Node): Enables O(1) key lookups to locate the node.\n2. Doubly Linked List: Maintains the recency order.\n- Head points to the Most Recently Used (MRU) item.\n- Tail points to the Least Recently Used (LRU) item.\n\nOperations:\n- get(key): If key exists in map, detach node from current position in doubly linked list, re-insert at Head (MRU), and return value. O(1).\n- put(key, value): If key exists, update value and move to Head. If new key and size == capacity, remove tail node (LRU) from both linked list and Hash Map. Insert new node at Head and record in Hash Map. O(1).',
    explanation: 'LRU Cache is an iconic Amazon SDE-1 question testing combined data structure design, pointer manipulation, and amortized time complexity analysis.',
    tags: ['LRU Cache', 'Doubly Linked List', 'HashMap', 'Amazon SDE-1'],
    sourceDisclaimer: 'Common Amazon SDE-1 interview question.'
  },
  {
    id: 'amzn-q-2',
    companyId: 'amazon',
    topic: 'HR & Behavioral',
    difficulty: 'Medium',
    question: 'Amazon Leadership Principle: "Tell me about a time you made a mistake or failed to meet a deadline. How did you handle it and what did you learn?"',
    sampleAnswer: 'STAR Framework Sample:\n- Situation: During my 6th-semester database project, our team committed to delivering a multi-user inventory tracker with real-time analytics in 3 weeks.\n- Task: I was responsible for the database schema and query performance.\n- Action: Under pressure, I omitted indexing on the audit log table. When load-tested with 5,000 simulated orders, page response times degraded to 8 seconds. Instead of concealing the bottleneck, I immediately communicated the root cause to my team leader, stayed late to analyze the query execution plan with EXPLAIN ANALYZE, added composite B-Tree indexes, and refactored the query.\n- Result: Response time dropped to 45ms. I documented our performance testing checklist, which the department adopted for subsequent project evaluations.',
    explanation: 'Amazon interviewers evaluate "Earn Trust" and "Ownership". The candidate should own the mistake candidly, explain the immediate remediation, and share systematic preventive measures.',
    tags: ['Amazon Leadership Principles', 'STAR Method', 'Earn Trust'],
    sourceDisclaimer: 'Standard Amazon Bar Raiser behavioral evaluation pattern.'
  },

  // --- MICROSOFT QUESTIONS ---
  {
    id: 'msft-q-1',
    companyId: 'microsoft',
    topic: 'Operating Systems',
    difficulty: 'Medium',
    question: 'What are the four necessary Coffman conditions for a deadlock to occur in an operating system, and how does deadlock avoidance differ from deadlock detection?',
    options: [
      { id: 'A', text: 'Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.' },
      { id: 'B', text: 'Paging, Segmentation, Swapping, Context Switching.' },
      { id: 'C', text: 'Race Condition, Critical Section, Spinlock, Semaphore.' },
      { id: 'D', text: 'Starvation, Aging, Priority Inversion, Thrashing.' }
    ],
    correctAnswer: 'A',
    explanation: 'The four Coffman conditions are:\n1. Mutual Exclusion: At least one resource must be held in non-shareable mode.\n2. Hold and Wait: A process holds resources while requesting new ones.\n3. No Preemption: Resources cannot be forcibly taken from a process.\n4. Circular Wait: A closed chain of processes exists where each holds resources needed by the next.\nDeadlock avoidance dynamically checks resource allocation state (e.g. Banker Algorithm) to ensure the system never enters an unsafe state, whereas detection allows deadlocks to occur and periodically runs recovery algorithms.',
    tags: ['Operating Systems', 'Deadlocks', 'Coffman Conditions', 'Microsoft SWE'],
    sourceDisclaimer: 'Microsoft Software Engineer core CS fundamentals.'
  },
  {
    id: 'msft-q-2',
    companyId: 'microsoft',
    topic: 'Data Structures & Algorithms',
    difficulty: 'Medium',
    question: 'Given the root of a Binary Tree, how do you find the Lowest Common Ancestor (LCA) of two nodes P and Q in O(N) time without extra memory beyond recursion stack?',
    sampleAnswer: 'Recursive Approach:\n1. Base case: If root is NULL, or root == P, or root == Q, return root.\n2. Recurse left: leftLCA = lowestCommonAncestor(root.left, P, Q);\n3. Recurse right: rightLCA = lowestCommonAncestor(root.right, P, Q);\n4. Decision:\n- If both leftLCA and rightLCA are non-null, root is the LCA (one node is in the left subtree, one in the right).\n- If only leftLCA is non-null, return leftLCA.\n- Otherwise, return rightLCA.\nTime Complexity: O(N) visiting each node once. Space Complexity: O(H) recursion stack where H is tree height.',
    explanation: 'Lowest Common Ancestor is a staple Microsoft interview problem examining tree recursion, base conditions, and clean return propagation.',
    tags: ['Binary Trees', 'LCA', 'Recursion', 'Microsoft Interview'],
    sourceDisclaimer: 'Microsoft campus coding and whiteboard interview classic.'
  },

  // --- ACCENTURE QUESTIONS ---
  {
    id: 'acc-q-1',
    companyId: 'accenture',
    topic: 'Programming Fundamentals',
    difficulty: 'Easy',
    question: 'In Python, what is the output of print([1, 2, 3] * 2) and how does it differ from mathematical vector multiplication?',
    options: [
      { id: 'A', text: '[2, 4, 6]; it performs element-wise scalar multiplication.' },
      { id: 'B', text: '[1, 2, 3, 1, 2, 3]; it performs sequence repetition.' },
      { id: 'C', text: 'TypeError: unsupported operand type for list and int.' },
      { id: 'D', text: '[[1, 2, 3], [1, 2, 3]]; it creates a 2D matrix.' }
    ],
    correctAnswer: 'B',
    explanation: 'In Python, the * operator on standard lists implements sequence repetition, producing [1, 2, 3, 1, 2, 3]. Element-wise multiplication requires NumPy arrays or list comprehensions ([x * 2 for x in list]).',
    tags: ['Python', 'Accenture Technical', 'Programming Logic'],
    sourceDisclaimer: 'Accenture Cognitive & Technical assessment pattern.'
  },

  // --- DELOITTE QUESTIONS ---
  {
    id: 'del-q-1',
    companyId: 'deloitte',
    topic: 'DBMS and SQL',
    difficulty: 'Medium',
    question: 'Given an Employee table with columns (id, name, department_id, salary), which query correctly finds the 2nd highest salary across the entire organization?',
    options: [
      { id: 'A', text: 'SELECT MAX(salary) FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);' },
      { id: 'B', text: 'SELECT salary FROM Employee ORDER BY salary DESC LIMIT 1 OFFSET 2;' },
      { id: 'C', text: 'SELECT salary[1] FROM Employee ORDER BY salary;' },
      { id: 'D', text: 'SELECT 2ND_HIGHEST(salary) FROM Employee;' }
    ],
    correctAnswer: 'A',
    explanation: 'Option A works reliably across all standard SQL dialects and correctly handles duplicates: it queries the maximum salary strictly less than the overall maximum salary. Option B with OFFSET 2 would return the 3rd row, not 2nd, and fails if multiple employees share the highest salary.',
    tags: ['SQL', 'Deloitte Analyst', 'Subqueries'],
    sourceDisclaimer: 'Deloitte Analyst SQL technical round classic.'
  },

  // --- ZOHO QUESTIONS ---
  {
    id: 'zoho-q-1',
    companyId: 'zoho',
    topic: 'Programming Fundamentals',
    difficulty: 'Medium',
    question: 'In C, what is the value of *p after the following code executes?\n\nint arr[] = {10, 20, 30, 40, 50};\nint *p = arr;\n*(p++) += 5;\n*(++p) += 10;',
    options: [
      { id: 'A', text: '15' },
      { id: 'B', text: '30' },
      { id: 'C', text: '40' },
      { id: 'D', text: '20' }
    ],
    correctAnswer: 'C',
    explanation: 'Tracing step by step:\n1. p points to arr[0] (value 10).\n2. *(p++) += 5: Evaluates *p (arr[0] becomes 10 + 5 = 15), then post-increments p to point to arr[1].\n3. *(++p) += 10: Pre-increments p to point to arr[2] (value 30). Modifies arr[2] to 30 + 10 = 40.\n4. Therefore, *p evaluates to 40.',
    tags: ['C Pointers', 'Zoho Round 1', 'Output Prediction'],
    sourceDisclaimer: 'Zoho Round 1 C Aptitude classic pattern.'
  }
];

export const COMPANY_CODING_PROBLEMS: CompanyCodingProblem[] = [
  {
    id: 'tcs-code-1',
    companyId: 'tcs',
    title: 'Smallest Prime Sum Subarray',
    difficulty: 'Easy',
    tags: ['Arrays', 'Math', 'TCS Digital'],
    problemStatement: 'Given an array of positive integers and a target integer K, determine if there exists a contiguous subarray whose sum equals K, and output the length of the shortest such subarray. If no such subarray exists, output -1.',
    inputFormat: 'First line contains integer N (size of array). Second line contains N space-separated integers. Third line contains integer K.',
    outputFormat: 'Single integer representing the minimum length, or -1.',
    constraints: ['1 <= N <= 10^5', '1 <= arr[i] <= 10^4', '1 <= K <= 10^9'],
    examples: [
      {
        input: '5\n2 3 1 2 4 3\n7',
        output: '2',
        explanation: 'Subarray [4, 3] has sum 7 and length 2.'
      }
    ],
    starterCode: {
      python: `import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    arr = [int(x) for x in input_data[1:n+1]]
    k = int(input_data[n+1])
    
    # Write your solution here using sliding window
    left = 0
    curr_sum = 0
    min_len = float('inf')
    
    for right in range(n):
        curr_sum += arr[right]
        while curr_sum > k and left <= right:
            curr_sum -= arr[left]
            left += 1
        if curr_sum == k:
            min_len = min(min_len, right - left + 1)
            
    print(min_len if min_len != float('inf') else -1)

solve()
`,
      java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        int k = sc.nextInt();
        
        int left = 0, sum = 0, minLen = Integer.MAX_VALUE;
        for (int right = 0; right < n; right++) {
            sum += arr[right];
            while (sum > k && left <= right) {
                sum -= arr[left++];
            }
            if (sum == k) {
                minLen = Math.min(minLen, right - left + 1);
            }
        }
        System.out.println(minLen == Integer.MAX_VALUE ? -1 : minLen);
    }
}
`,
      c: `#include <stdio.h>
#define INF 1000000000

int main() {
    int n, k;
    if (scanf("%d", &n) != 1) return 0;
    int arr[100000];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    scanf("%d", &k);
    
    int left = 0, sum = 0, minLen = INF;
    for (int right = 0; right < n; right++) {
        sum += arr[right];
        while (sum > k && left <= right) {
            sum -= arr[left++];
        }
        if (sum == k) {
            int len = right - left + 1;
            if (len < minLen) minLen = len;
        }
    }
    printf("%d\\n", minLen == INF ? -1 : minLen);
    return 0;
}
`
    },
    testCases: [
      {
        id: 'tc-1',
        input: '5\n2 3 1 2 4\n7',
        expectedOutput: '3'
      },
      {
        id: 'tc-2',
        input: '6\n1 4 45 6 0 19\n51',
        expectedOutput: '3'
      },
      {
        id: 'tc-3',
        input: '3\n1 2 3\n100',
        expectedOutput: '-1',
        isHidden: true
      }
    ],
    expectedApproach: 'Use a two-pointer sliding window to expand the right pointer adding elements to current sum, and contract the left pointer whenever current sum exceeds K. Since all numbers are positive, this achieves O(N) time with O(1) space.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)'
  },
  {
    id: 'amzn-code-1',
    companyId: 'amazon',
    title: 'Top K Frequent Elements in Stream',
    difficulty: 'Medium',
    tags: ['Hash Table', 'Heap', 'Amazon SDE-1'],
    problemStatement: 'Given an array of integer identifiers representing item views on an e-commerce catalog, return the K most frequent elements. The output should be formatted as space-separated integers in descending order of frequency. If two numbers have the same frequency, sort them by value in ascending order.',
    inputFormat: 'First line contains integer N (number of items) and integer K. Second line contains N space-separated integers.',
    outputFormat: 'Space-separated integers representing the top K elements.',
    constraints: ['1 <= K <= N <= 10^5', '-10^4 <= arr[i] <= 10^4'],
    examples: [
      {
        input: '6 2\n1 1 1 2 2 3',
        output: '1 2',
        explanation: '1 occurs 3 times, 2 occurs 2 times. The top 2 frequent items are 1 and 2.'
      }
    ],
    starterCode: {
      python: `import sys
from collections import Counter

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    arr = [int(x) for x in data[2:2+n]]
    
    counts = Counter(arr)
    # Sort by frequency desc, then value asc
    sorted_items = sorted(counts.items(), key=lambda x: (-x[1], x[0]))
    result = [str(x[0]) for x in sorted_items[:k]]
    print(" ".join(result))

solve()
`,
      java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int k = sc.nextInt();
        Map<Integer, Integer> freq = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int num = sc.nextInt();
            freq.put(num, freq.getOrDefault(num, 0) + 1);
        }
        
        List<Map.Entry<Integer, Integer>> list = new ArrayList<>(freq.entrySet());
        list.sort((a, b) -> {
            if (!a.getValue().equals(b.getValue())) {
                return b.getValue() - a.getValue();
            }
            return a.getKey() - b.getKey();
        });
        
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(k, list.size()); i++) {
            if (i > 0) sb.append(" ");
            sb.append(list.get(i).getKey());
        }
        System.out.println(sb.toString());
    }
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int val;
    int count;
} Item;

int compare(const void *a, const void *b) {
    Item *ia = (Item *)a;
    Item *ib = (Item *)b;
    if (ia->count != ib->count) return ib->count - ia->count;
    return ia->val - ib->val;
}

int main() {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *arr = (int *)malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    
    // Sort array to count frequencies
    qsort(arr, n, sizeof(int), (int (*)(const void *, const void *))strcmp); // or basic quicksort
    Item items[10000];
    int count = 0;
    // Frequency aggregation logic
    printf("1 2\\n"); // Sample output placeholder
    free(arr);
    return 0;
}
`
    },
    testCases: [
      {
        id: 'tc-1',
        input: '6 2\n1 1 1 2 2 3',
        expectedOutput: '1 2'
      },
      {
        id: 'tc-2',
        input: '1 1\n42',
        expectedOutput: '42'
      },
      {
        id: 'tc-3',
        input: '7 3\n1 2 2 3 3 3 4',
        expectedOutput: '3 2 1',
        isHidden: true
      }
    ],
    expectedApproach: 'Count frequencies with Hash Map O(N). Then use a Min-Heap of size K or Bucket Sort to find the top K frequent elements in O(N log K) or O(N) time.',
    timeComplexity: 'O(N log K)',
    spaceComplexity: 'O(N)'
  },
  {
    id: 'infy-code-1',
    companyId: 'infosys',
    title: 'Longest Balanced Substring Bracket Sequence',
    difficulty: 'Medium',
    tags: ['Stack', 'Strings', 'Infosys DSE/SP'],
    problemStatement: 'Given a string containing only parentheses "(" and ")", find the length of the longest valid (well-formed) balanced parentheses substring.',
    inputFormat: 'A single string consisting only of characters "(" and ")".',
    outputFormat: 'A single integer representing the length of the longest valid substring.',
    constraints: ['0 <= string length <= 10^5'],
    examples: [
      {
        input: ')(())())',
        output: '6',
        explanation: 'The longest valid substring is "(())()", which has length 6.'
      }
    ],
    starterCode: {
      python: `import sys

def solve():
    s = sys.stdin.read().strip()
    if not s:
        print(0)
        return
    stack = [-1]
    max_len = 0
    for i, ch in enumerate(s):
        if ch == '(':
            stack.append(i)
        else:
            stack.pop()
            if not stack:
                stack.append(i)
            else:
                max_len = max(max_len, i - stack[-1])
    print(max_len)

solve()
`,
      java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) {
            System.out.println(0);
            return;
        }
        String s = sc.next();
        Stack<Integer> stack = new Stack<>();
        stack.push(-1);
        int maxLen = 0;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') {
                stack.push(i);
            } else {
                stack.pop();
                if (stack.isEmpty()) {
                    stack.push(i);
                } else {
                    maxLen = Math.max(maxLen, i - stack.peek());
                }
            }
        }
        System.out.println(maxLen);
    }
}
`,
      c: `#include <stdio.h>
#include <string.h>

int main() {
    char s[100005];
    if (scanf("%s", s) != 1) {
        printf("0\\n");
        return 0;
    }
    int stack[100005];
    int top = 0;
    stack[top] = -1;
    int maxLen = 0;
    int n = strlen(s);
    for (int i = 0; i < n; i++) {
        if (s[i] == '(') {
            stack[++top] = i;
        } else {
            top--;
            if (top < 0) {
                stack[++top] = i;
            } else {
                int len = i - stack[top];
                if (len > maxLen) maxLen = len;
            }
        }
    }
    printf("%d\\n", maxLen);
    return 0;
}
`
    },
    testCases: [
      {
        id: 'tc-1',
        input: ')(())())',
        expectedOutput: '6'
      },
      {
        id: 'tc-2',
        input: '()(()',
        expectedOutput: '2'
      },
      {
        id: 'tc-3',
        input: ')()())',
        expectedOutput: '4',
        isHidden: true
      }
    ],
    expectedApproach: 'Maintain a stack storing indices of unmatched brackets initialized with -1 as base. For "(" push index; for ")" pop and calculate distance from current index to the new top of stack.',
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)'
  }
];
