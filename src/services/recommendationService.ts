import {
  AiPreparationPlan,
  CandidateRecommendationInput,
  JobRecommendationInput,
  PrioritySkillGap,
  RoadmapWeek,
  PersonalizedRecommendations,
  LearningPriorities
} from '../types';

/**
 * Generates an end-to-end structured AI Preparation Plan based on candidate skills,
 * missing skills from job matching, target company, role, JD, and projects.
 * 
 * Cleanly separated from the UI for future plug-and-play connection to Gemini APIs.
 */
export function generatePreparationPlan(
  candidate: CandidateRecommendationInput,
  job: JobRecommendationInput,
  isDemo: boolean = true
): AiPreparationPlan {
  const company = job.targetCompany?.trim() || 'Tech Enterprise';
  const role = job.targetRole?.trim() || 'Software Engineer';
  const existingSkills = candidate.skills || [];
  const missing = job.missingSkills || [];

  // 1. Generate Priority Skill Gaps
  const prioritySkillGaps: PrioritySkillGap[] = missing.length > 0
    ? missing.map((gap, idx) => ({
        id: `gap-${idx + 1}`,
        name: gap.name,
        priority: gap.impact,
        whyItMatters: gap.reason || `Crucial requirement for ${role} roles at ${company} to evaluate technical depth and scalable design capabilities.`,
        estimatedLearningTime: gap.learningTime || (gap.impact === 'High' ? '7–10 days' : gap.impact === 'Medium' ? '4–6 days' : '2–3 days'),
        category: gap.name.toLowerCase().includes('sql') || gap.name.toLowerCase().includes('database')
          ? 'Database & Data Storage'
          : gap.name.toLowerCase().includes('docker') || gap.name.toLowerCase().includes('cloud') || gap.name.toLowerCase().includes('kubernetes')
          ? 'Cloud & DevOps'
          : gap.name.toLowerCase().includes('design') || gap.name.toLowerCase().includes('architecture')
          ? 'System Design'
          : 'Core Technical Skill',
        recommendedResources: [
          gap.recommendedResource || 'Official Documentation & Hands-on Projects',
          'Interactive coding exercises & guided tutorials'
        ]
      }))
    : [
        {
          id: 'gap-1',
          name: 'Distributed Systems & Caching (Redis)',
          priority: 'High',
          whyItMatters: `High-scale backend services at ${company} demand sub-millisecond query response and cache invalidation knowledge.`,
          estimatedLearningTime: '5–7 days',
          category: 'Backend Architecture',
          recommendedResources: ['Redis in Action book', 'System Design Primer (GitHub)']
        },
        {
          id: 'gap-2',
          name: 'Containerization & CI/CD (Docker, GitHub Actions)',
          priority: 'Medium',
          whyItMatters: `Engineering teams at ${company} expect candidates to package microservices with containerized testing environments.`,
          estimatedLearningTime: '4–5 days',
          category: 'DevOps & Tooling',
          recommendedResources: ['Docker for Developers (FreeCodeCamp)', 'GitHub Actions Docs']
        },
        {
          id: 'gap-3',
          name: 'Relational Indexing & Query Optimization (PostgreSQL)',
          priority: 'Medium',
          whyItMatters: `Complex data retrieval queries must utilize composite indexes and avoid full-table scans.`,
          estimatedLearningTime: '3–4 days',
          category: 'Database Engineering',
          recommendedResources: ['Use The Index, Luke!', 'PostgreSQL Official Docs']
        }
      ];

  // 2. Build 30-Day Preparation Roadmap (4 Weeks)
  const primaryGapSkill = prioritySkillGaps[0]?.name || 'Core Problem Solving';
  const secondaryGapSkill = prioritySkillGaps[1]?.name || 'System Architecture';
  const tertiaryGapSkill = prioritySkillGaps[2]?.name || 'Cloud & Database Optimization';

  const roadmapWeeks: RoadmapWeek[] = [
    {
      id: 'week-1',
      weekNumber: 1,
      title: 'Core Fundamentals & Primary Skill Bridge',
      period: 'Week 1: Core Fundamentals & Primary Gap',
      focus: `Master foundational concepts for ${primaryGapSkill} and reinforce Data Structures & Algorithms patterns.`,
      mainSkills: [primaryGapSkill, 'Data Structures & Algorithms', 'Time/Space Complexity Analysis'],
      topics: [
        `Syntax, fundamentals, and standard library patterns for ${primaryGapSkill}`,
        'Array manipulation, Two-Pointers, Sliding Window, and Hash Maps',
        'Stack, Queue, and Recursion algorithmic edge cases',
        'Memory management & debugging practices'
      ],
      practiceTasks: [
        {
          id: 'w1-t1',
          title: `Set up a clean repository and build a mini CLI/service demonstrating ${primaryGapSkill}`,
          description: 'Focus on clean architecture, type safety, and unit tests.',
          isCompleted: false,
          estimatedHours: 6,
          type: 'coding'
        },
        {
          id: 'w1-t2',
          title: 'Solve 15 LeetCode Medium problems on Sliding Window and Hash Map patterns',
          description: 'Target optimal O(N) time and O(1)/O(N) space solutions.',
          isCompleted: false,
          estimatedHours: 8,
          type: 'learning'
        },
        {
          id: 'w1-t3',
          title: 'Document time and space complexities for all project data access queries',
          description: 'Ensure you can articulate why each data structure was chosen.',
          isCompleted: false,
          estimatedHours: 3,
          type: 'project'
        }
      ]
    },
    {
      id: 'week-2',
      weekNumber: 2,
      title: 'Tooling, APIs & Secondary Competency',
      period: 'Week 2: Advanced Concepts & Secondary Gap',
      focus: `Integrate ${secondaryGapSkill}, implement RESTful APIs, and practice Tree & Graph algorithms.`,
      mainSkills: [secondaryGapSkill, 'Binary Trees & Graphs (BFS/DFS)', 'RESTful APIs & Database Modeling'],
      topics: [
        `Architecture patterns and concurrency in ${secondaryGapSkill}`,
        'Binary Search Trees, Lowest Common Ancestor, and Level-order Traversals',
        'Graph representations (Adjacency list), topological sort, and cycle detection',
        'Database schema normalization, ACID properties, and indexing'
      ],
      practiceTasks: [
        {
          id: 'w2-t1',
          title: `Build and integrate ${secondaryGapSkill} into an existing portfolio project`,
          description: `Add robust error handling, schema validations, and automated unit tests.`,
          isCompleted: false,
          estimatedHours: 7,
          type: 'project'
        },
        {
          id: 'w2-t2',
          title: 'Solve 12 Graph and Tree traversal problems on LeetCode/HackerRank',
          description: 'Focus on BFS, DFS, and topological sort (Kahn’s algorithm).',
          isCompleted: false,
          estimatedHours: 7,
          type: 'coding'
        },
        {
          id: 'w2-t3',
          title: 'Write 10 complex SQL queries utilizing Window Functions and CTEs',
          description: 'Practice DENSE_RANK(), PARTITION BY, and aggregations.',
          isCompleted: false,
          estimatedHours: 4,
          type: 'learning'
        }
      ]
    },
    {
      id: 'week-3',
      weekNumber: 3,
      title: 'System Architecture & High-Impact Project Polish',
      period: 'Week 3: System Design & Project Refinement',
      focus: `Deep dive into ${tertiaryGapSkill}, low-level design patterns (LLD), and scalable system design.`,
      mainSkills: ['System Design (HLD & LLD)', tertiaryGapSkill, 'Object-Oriented Design Principles (SOLID)'],
      topics: [
        `Horizontal vs Vertical scaling, Load Balancers, and Caching strategies`,
        'Database partitioning (sharding), replication, and CAP Theorem tradeoffs',
        'Object-Oriented Design (Factory, Singleton, Strategy, Observer patterns)',
        'CI/CD workflow automation and Docker containerization'
      ],
      practiceTasks: [
        {
          id: 'w3-t1',
          title: `Containerize your main resume project with Docker and write a multi-stage Dockerfile`,
          description: 'Ensure fast build layers and deploy a live working demo URL.',
          isCompleted: false,
          estimatedHours: 5,
          type: 'project'
        },
        {
          id: 'w3-t2',
          title: `Design a URL Shortener or Rate Limiter on a virtual whiteboard`,
          description: 'Calculate QPS, storage requirements, cache hits, and database schema.',
          isCompleted: false,
          estimatedHours: 6,
          type: 'learning'
        },
        {
          id: 'w3-t3',
          title: 'Conduct a timed 45-minute live-coding mock test with a peer or timer',
          description: 'Practice explaining thought processes out loud while writing clean code.',
          isCompleted: false,
          estimatedHours: 4,
          type: 'interview'
        }
      ]
    },
    {
      id: 'week-4',
      weekNumber: 4,
      title: 'Interview Sprints, Mock Rounds & Final Polish',
      period: 'Week 4: Final Sprint & Weak Area Revision',
      focus: 'Interview preparation, mock rounds, project defense, and behavioral STAR stories.',
      mainSkills: ['Live Technical Communication', 'STAR Method Behavioral Responses', 'Resume Bullet Precision'],
      topics: [
        `Company-specific interview formats and recent interview experiences for ${company}`,
        'Structured behavioral answers (Situation, Task, Action, Result) for engineering challenges',
        'Deep-dive preparation for every single bullet point on your resume',
        'Rapid revision of weak topics, edge cases, and time complexity tradeoffs'
      ],
      practiceTasks: [
        {
          id: 'w4-t1',
          title: `Conduct 2 full-length 60-minute technical mock interviews for ${role}`,
          description: 'Cover 1 DSA problem + 1 System/Project deep-dive per session.',
          isCompleted: false,
          estimatedHours: 4,
          type: 'interview'
        },
        {
          id: 'w4-t2',
          title: 'Prepare 5 STAR stories: Leadership, Conflict, Technical Failure, Innovation, and Deadlines',
          description: 'Have concrete metrics and technical decisions ready for each story.',
          isCompleted: false,
          estimatedHours: 3,
          type: 'interview'
        },
        {
          id: 'w4-t3',
          title: 'Review all resume project bullets with quantified metrics (e.g., latency, users, throughput)',
          description: 'Ensure you can write every query, architecture diagram, and data flow on a whiteboard.',
          isCompleted: false,
          estimatedHours: 3,
          type: 'revision'
        },
        {
          id: 'w4-t4',
          title: 'Final rapid-fire revision of CS Fundamentals: OS (threads/locks), DBMS (indexes), and Networks (TCP/HTTPS)',
          description: 'Solidify quick-answer fundamentals for screening rounds.',
          isCompleted: false,
          estimatedHours: 4,
          type: 'revision'
        }
      ]
    }
  ];

  // 3. Personalized Recommendations
  const personalizedRecommendations: PersonalizedRecommendations = {
    resumeImprovements: [
      {
        id: 'rec-res-1',
        area: 'Quantify Engineering Impact',
        observation: 'Project descriptions describe tasks completed rather than quantified business/engineering impact.',
        recommendation: `Restructure bullet points using the Google XYZ formula: "Accomplished [X] as measured by [Y], by doing [Z]".`,
        exampleBeforeAfter: {
          before: 'Built a web application with React and Node.js for managing student event registrations.',
          after: 'Engineered a full-stack event portal in React/Node.js supporting 1,500+ active student registrations, reducing query latency by 35% with indexed PostgreSQL queries.'
        }
      },
      {
        id: 'rec-res-2',
        area: 'Highlight ATS Keywords for Target Role',
        observation: `Target role (${role}) job descriptions heavily prioritize ${primaryGapSkill} and system design terminology.`,
        recommendation: `Include explicit keywords such as "${primaryGapSkill}", "RESTful API Design", "Unit Testing (Jest/Mocha)", and "Git Branching" in your skills and project summaries.`,
        exampleBeforeAfter: {
          before: 'Worked on backend APIs and database queries.',
          after: `Architected RESTful microservices with ${primaryGapSkill} and PostgreSQL; authored comprehensive integration tests achieving 88% code coverage.`
        }
      }
    ],
    skillsToLearn: [
      {
        skill: primaryGapSkill,
        category: 'High Priority Gap',
        importance: 'Must Have',
        targetProficiency: 'Working Knowledge & Project Implementation',
        actionPlan: `Complete hands-on tutorials, build a functional CRUD microservice, and write tests within 7 days.`
      },
      {
        skill: secondaryGapSkill,
        category: 'Secondary Gap',
        importance: 'Good to Have',
        targetProficiency: 'Conceptual Depth & Practical Experience',
        actionPlan: `Understand concurrency, performance bottlenecks, and caching invalidation strategies.`
      },
      {
        skill: 'System Design & Scalability Basics',
        category: 'Core Competency',
        importance: 'Must Have',
        targetProficiency: 'High-Level Architecture (HLD)',
        actionPlan: `Study Load Balancers, Redis Caching, Database Sharding, and Message Queues (Kafka/RabbitMQ).`
      }
    ],
    projectRecommendations: [
      {
        id: 'proj-rec-1',
        title: `Distributed Task Queue / Microservices Platform`,
        tagline: `High-throughput asynchronous worker architecture showcasing ${primaryGapSkill}`,
        description: `Build an asynchronous task processing engine where clients submit background jobs (e.g., video transcoding or PDF report generation) that are queued and processed with worker pools.`,
        technologies: [primaryGapSkill, 'Redis', 'Docker', 'PostgreSQL', 'TypeScript/Python'],
        relevanceToTargetRole: `Directly demonstrates understanding of distributed workloads, retry mechanisms, and fault tolerance at ${company}.`,
        expectedOutcome: 'A deployed GitHub repository with automated GitHub Actions CI/CD, README architecture diagram, and benchmarks.'
      },
      {
        id: 'proj-rec-2',
        title: `Real-Time Collaborative Analytics Dashboard`,
        tagline: 'Full-stack application featuring WebSockets and analytical SQL',
        description: 'Create a live metric tracking dashboard that ingests events in real-time, stores time-series data, and renders interactive analytical charts.',
        technologies: ['React', 'Node.js/Go', 'PostgreSQL (Timescale)', 'Docker', 'Tailwind CSS'],
        relevanceToTargetRole: `Demonstrates full-stack proficiency, state management, and optimized database query execution.`,
        expectedOutcome: 'Interactive live demo showcasing sub-second update latency and responsive UI.'
      }
    ],
    practiceRecommendations: [
      {
        id: 'prac-1',
        title: 'Algorithmic Problem Solving (LeetCode / NeetCode 150)',
        platform: 'LeetCode / NeetCode',
        targetCount: '45–60 curated Medium problems',
        focusAreas: ['Arrays & Hashing', 'Two Pointers', 'Binary Search', 'Trees & Graphs', 'Dynamic Programming (Basics)'],
        description: 'Prioritize mastering problem patterns over memorization. Time each problem for 25 minutes.'
      },
      {
        id: 'prac-2',
        title: 'Database & SQL Optimization Drills',
        platform: 'LeetCode Database / HackerRank',
        targetCount: '25 Advanced SQL queries',
        focusAreas: ['Window Functions (ROW_NUMBER, DENSE_RANK)', 'Self Joins', 'Subqueries vs CTEs', 'Index Analysis'],
        description: 'Focus on writing clean, efficient queries that minimize execution time on large datasets.'
      }
    ],
    interviewSuggestions: [
      {
        id: 'int-1',
        roundType: 'Round 1: Online Assessment & Core Coding',
        coreAdvice: `Focus on clean code, edge case testing (empty arrays, negative numbers, overflow), and explaining time/space complexities clearly.`,
        suggestedFocus: ['Optimal O(N) space/time solutions', 'Boundary tests', 'Modular helper functions'],
        dosAndDonts: {
          do: 'Write dry-run tests and state complexity before coding.',
          dont: 'Jump immediately into coding without clarifying input constraints.'
        }
      },
      {
        id: 'int-2',
        roundType: 'Round 2: Technical Deep Dive & System Architecture',
        coreAdvice: `Be prepared to explain the architectural tradeoffs of every project on your resume, including what you would redesign given 10x traffic.`,
        suggestedFocus: ['Database choice justification', 'Cache invalidation strategies', 'Handling network/service failures'],
        dosAndDonts: {
          do: 'Structure your answers top-down: Requirements -> High-Level -> Deep-Dive.',
          dont: 'Claim expertise in technologies on your resume that you cannot explain at a line-of-code level.'
        }
      },
      {
        id: 'int-3',
        roundType: 'Round 3: Behavioral & Culture Alignment (HR / Hiring Manager)',
        coreAdvice: `Demonstrate engineering curiosity, ownership, and collaborative conflict resolution using the STAR framework.`,
        suggestedFocus: ['Team conflict resolution', 'Ownership during technical setbacks', 'Curiosity & rapid learning'],
        dosAndDonts: {
          do: 'Use "I" for your individual contributions and "We" for team outcomes.',
          dont: 'Blame teammates or professors when discussing project failures.'
        }
      }
    ]
  };

  // 4. Learning Priorities Cards
  const learningPriorities: LearningPriorities = {
    learnFirst: [
      {
        id: 'lp-1',
        title: `Bridge Primary Skill Gap: ${primaryGapSkill}`,
        tag: 'Highest Impact',
        reason: `Required to pass initial technical screening at ${company}.`,
        timeCommitment: '6–8 Hours this week',
        actionText: `Build a small proof-of-concept service with ${primaryGapSkill} and push to GitHub.`
      },
      {
        id: 'lp-2',
        title: 'Master Core DSA Patterns (Sliding Window & Hash Maps)',
        tag: 'Essential Screening',
        reason: 'Most common pattern in Round 1 live coding assessments.',
        timeCommitment: '5 Hours this week',
        actionText: 'Solve 10 LeetCode Mediums covering Two-Pointers and Sliding Window.'
      }
    ],
    practiceNext: [
      {
        id: 'lp-3',
        title: 'Build Project with Containerization (Docker)',
        tag: 'Project Credibility',
        reason: `Shows hiring managers you write production-ready deployable code.`,
        timeCommitment: '4 Hours in Week 2',
        actionText: 'Create a multi-container docker-compose setup for your backend + database.'
      },
      {
        id: 'lp-4',
        title: 'Analytical SQL Drills (Window Functions & CTEs)',
        tag: 'High Frequency',
        reason: 'Regularly tested in backend & full-stack technical rounds.',
        timeCommitment: '3 Hours in Week 2',
        actionText: 'Practice top 15 SQL query questions on LeetCode / StrataScratch.'
      }
    ],
    improveBeforeInterview: [
      {
        id: 'lp-5',
        title: 'Quantify Resume Bullets (Google XYZ Formula)',
        tag: 'Resume Shortlisting',
        reason: 'Increases ATS readability and interviewer interest by 40%.',
        timeCommitment: '2 Hours before applying',
        actionText: 'Revise project descriptions to emphasize metrics: latency, users, and throughput.'
      },
      {
        id: 'lp-6',
        title: 'Prepare 5 STAR Behavioral Stories',
        tag: 'HR / Final Round',
        reason: 'Deciding factor between two equally qualified technical candidates.',
        timeCommitment: '3 Hours in Week 4',
        actionText: 'Write down structured bullet points for Leadership, Conflict, and Failure stories.'
      }
    ]
  };

  return {
    id: `prep-plan-${Date.now()}`,
    isDemoPreview: isDemo,
    generatedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    targetCompany: company,
    targetRole: role,
    prioritySkillGaps,
    roadmapWeeks,
    personalizedRecommendations,
    learningPriorities
  };
}
