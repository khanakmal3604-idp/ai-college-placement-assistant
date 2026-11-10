import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import type {
  InterviewSetupConfig,
  InterviewQuestion,
  CandidateAnswer,
  AnswerEvaluation,
  InterviewSessionReport,
  ConversationalTurnEvaluation,
  DoubtSolveResponse,
  ConversationalTurnRequest,
  ConversationalTurnResponse
} from '../src/types/voiceInterview';

dotenv.config();

/**
 * Curated Fallback Benchmark Questions by Interview Type
 */
const FALLBACK_QUESTION_BANKS: Record<string, Omit<InterviewQuestion, 'id' | 'questionNumber' | 'source'>[]> = {
  hr: [
    {
      category: 'Introduction & Background',
      questionText: 'Tell me about yourself, your academic journey, and what motivated you to pursue this engineering role.',
      intentWhyAsked: 'Evaluates communication clarity, professional narrative, and genuine motivation.',
      evaluationCriteria: ['Conciseness', 'Relevance of background to target role', 'Clear career narrative'],
      suggestedStructure: 'Past academic background -> Present skills/projects -> Future goal at company'
    },
    {
      category: 'Company Alignment',
      questionText: 'Why do you specifically want to join our organization, and what makes you a strong fit for our engineering culture?',
      intentWhyAsked: 'Assesses whether you researched the company culture and understand its mission.',
      evaluationCriteria: ['Specific company knowledge', 'Cultural fit', 'Long-term intent'],
      suggestedStructure: 'Company mission/products -> Your values alignment -> What value you bring'
    },
    {
      category: 'Strengths & Self-Awareness',
      questionText: 'What do you consider your greatest technical strength, and what is one skill you are actively working to improve?',
      intentWhyAsked: 'Measures self-awareness, honesty, and whether you take proactive steps to grow.',
      evaluationCriteria: ['Authenticity', 'Constructive weakness with action plan', 'Relevant strength with proof'],
      suggestedStructure: 'Specific strength with example -> Genuine weakness -> Concrete improvement steps taken'
    },
    {
      category: 'Conflict & Teamwork',
      questionText: 'Describe a situation where you had a disagreement with a team member during a technical project. How did you resolve it?',
      intentWhyAsked: 'Evaluates emotional intelligence, constructive communication, and collaborative problem solving.',
      evaluationCriteria: ['Focus on resolution rather than blame', 'Professional demeanor', 'Positive project outcome'],
      suggestedStructure: 'Situation -> Task -> Action taken to align -> Positive Result (STAR)'
    },
    {
      category: 'Career Vision',
      questionText: 'Where do you see yourself in the next 3 to 5 years in your engineering journey?',
      intentWhyAsked: 'Checks alignment between candidate aspirations and organizational growth pathways.',
      evaluationCriteria: ['Realistic growth goals', 'Commitment to technical mastery', 'Leadership potential'],
      suggestedStructure: 'Short-term technical depth -> Mid-term ownership/mentorship -> Continuous learning'
    }
  ],
  technical: [
    {
      category: 'Core Computer Science & Architecture',
      questionText: 'Walk me through how a client request travels across the web: from typing a URL in the browser until the webpage renders on screen.',
      intentWhyAsked: 'Tests comprehensive foundational knowledge across DNS, TCP/IP handshakes, TLS, HTTP, reverse proxies, and browser DOM rendering.',
      evaluationCriteria: ['DNS resolution steps', 'TCP three-way handshake and TLS', 'Server processing and HTTP response', 'Critical rendering path (DOM/CSSOM)'],
      suggestedStructure: 'DNS lookup -> Connection establishment -> HTTP exchange -> Client-side rendering'
    },
    {
      category: 'Data Structures & Algorithms',
      questionText: 'How would you choose between a Hash Table and a Balanced Binary Search Tree for storing high-frequency transaction data? Discuss time and space complexity tradeoffs.',
      intentWhyAsked: 'Evaluates algorithmic discernment and knowing when amortized O(1) lookups fail or when order preservation (O(log N)) is required.',
      evaluationCriteria: ['Average vs worst-case complexities', 'Hash collision handling', 'Range queries and sorted iteration', 'Memory overhead'],
      suggestedStructure: 'Complexity comparison -> Key tradeoffs (ordering vs raw speed) -> Edge cases (hash collisions)'
    },
    {
      category: 'System Design & Scalability',
      questionText: 'If our database is experiencing high read latency under peak campus traffic, what progressive caching and scaling strategies would you recommend?',
      intentWhyAsked: 'Tests practical system engineering instincts: caching layers (Redis/Memcached), read replicas, database indexing, and cache invalidation.',
      evaluationCriteria: ['Query optimization and indexing first', 'Caching strategies (Cache-Aside, Write-Through)', 'Read replication', 'Cache invalidation pitfalls'],
      suggestedStructure: 'Database diagnostics (indexing) -> Application caching -> Architectural scaling'
    },
    {
      category: 'Concurrency & Resource Management',
      questionText: 'Explain the core differences between process-level concurrency and thread-level concurrency. How do you prevent race conditions and deadlocks in shared-memory environments?',
      intentWhyAsked: 'Tests OS internals, memory spaces, synchronization primitives (mutexes, semaphores), and deadlock avoidance.',
      evaluationCriteria: ['Memory space isolation vs shared heap', 'Context switching overhead', 'Race condition prevention mechanisms', 'Deadlock four conditions (Coffman)'],
      suggestedStructure: 'Processes vs Threads -> Synchronization mechanisms -> Deadlock conditions and avoidance'
    },
    {
      category: 'Production Reliability & Debugging',
      questionText: 'Imagine a production service you deployed suddenly starts throwing 500 Internal Server Errors for 15% of users. Walk me through your step-by-step incident response and triage process.',
      intentWhyAsked: 'Measures production maturity, log analysis instincts, metric correlation, rollback capability, and blameless post-mortem discipline.',
      evaluationCriteria: ['Immediate mitigation (rollback/restart/canary)', 'Observability inspection (logs, APM, traces)', 'Root cause identification', 'Preventative post-mortem'],
      suggestedStructure: 'Mitigate first -> Investigate logs & metrics -> Identify root cause -> Permanent fix & post-mortem'
    }
  ],
  behavioral: [
    {
      category: 'Overcoming Obstacles',
      questionText: 'Tell me about a challenging project or technical problem where your initial approach failed. How did you pivot and what was the outcome?',
      intentWhyAsked: 'Examines resilience, adaptability, and how you learn from technical failure.',
      evaluationCriteria: ['Specific technical context', 'Analytical pivot process', 'Demonstrated ownership', 'STAR structure'],
      suggestedStructure: 'Situation -> Initial failure -> Analytical pivot -> Successful outcome (STAR)'
    },
    {
      category: 'Working Under Pressure',
      questionText: 'Describe a time when you were faced with strict project deadlines and multiple competing priorities. How did you manage your workload and deliver on time?',
      intentWhyAsked: 'Evaluates priority management, communication with stakeholders, and handling delivery pressure without sacrificing code quality.',
      evaluationCriteria: ['Prioritization methodology', 'Proactive communication with leads/peers', 'Maintaining quality standards'],
      suggestedStructure: 'Situation & deadlines -> Prioritization matrix -> Execution -> Result'
    },
    {
      category: 'Mentorship & Knowledge Sharing',
      questionText: 'Give an example of a time when you explained a complex technical concept to a non-technical stakeholder or junior teammate. How did you ensure they understood?',
      intentWhyAsked: 'Tests empathy, clarity of communication, and ability to translate technical jargon into business value.',
      evaluationCriteria: ['Use of intuitive analogies', 'Active listening and verification', 'Patience and clarity'],
      suggestedStructure: 'Audience context -> Simplified explanation approach -> Verification of comprehension -> Impact'
    },
    {
      category: 'Initiative & Ownership',
      questionText: 'Share an instance where you identified an inefficiency, bug, or missing feature that was outside your direct assignment, and took the initiative to resolve it.',
      intentWhyAsked: 'Checks for intrinsic motivation, product mindset, and proactive ownership of system health.',
      evaluationCriteria: ['Proactive identification', 'Professional execution without disrupting core tasks', 'Measured improvement'],
      suggestedStructure: 'Observation -> Initiative taken -> Execution -> Quantifiable improvement'
    },
    {
      category: 'Feedback & Growth',
      questionText: 'Tell me about the most critical piece of constructive feedback you received on your code or project work. How did you respond to it?',
      intentWhyAsked: 'Assesses coachability, humility, and willingness to adapt to code review feedback.',
      evaluationCriteria: ['Receptiveness to critique', 'Absence of defensiveness', 'Long-term change in habits'],
      suggestedStructure: 'Context of feedback -> Immediate reaction -> Habit change -> Resulting growth'
    }
  ],
  mixed: [
    {
      category: 'Elevator Pitch & Cultural Fit',
      questionText: 'Tell me briefly about yourself, your key technical projects, and why you are excited to interview for this role today.',
      intentWhyAsked: 'Evaluates verbal articulation, genuine interest, and concise presentation of skills.',
      evaluationCriteria: ['Concise summary', 'Highlighting key relevant tech stack', 'Enthusiastic engagement'],
      suggestedStructure: 'Background -> Top 1-2 accomplishments -> Enthusiasm for this role'
    },
    {
      category: 'Algorithmic Problem Solving',
      questionText: 'When designing an in-memory cache with eviction, how would you implement a Least Recently Used (LRU) Cache in O(1) time complexity for both get and put operations?',
      intentWhyAsked: 'Checks mastery of composite data structures: combining a Doubly Linked List with a Hash Map.',
      evaluationCriteria: ['Hash Map for O(1) key lookup', 'Doubly Linked List for O(1) node detachment and head insertion', 'Handling eviction on capacity limit'],
      suggestedStructure: 'Data structure choice -> Step-by-step get() operation -> Step-by-step put() operation with capacity check'
    },
    {
      category: 'Database & Systems',
      questionText: 'What are the core differences between relational SQL databases and NoSQL document stores? When would you choose one over the other in a modern web application?',
      intentWhyAsked: 'Tests architectural tradeoffs: ACID guarantees, schema rigidity, horizontal scaling, and query patterns.',
      evaluationCriteria: ['ACID vs BASE properties', 'Structured vs polymorphic schema', 'Horizontal vs vertical scaling tradeoffs'],
      suggestedStructure: 'Relational characteristics -> Document store characteristics -> Decisive use-case criteria'
    },
    {
      category: 'Behavioral & Leadership',
      questionText: 'Describe a situation where a project deadline was at risk due to unexpected technical roadblocks. How did you handle the situation and communicate with your team?',
      intentWhyAsked: 'Assesses emotional composure, transparent communication, and pragmatic tradeoff management.',
      evaluationCriteria: ['Proactive risk surfacing', 'Scope renegotiation or focused triage', 'Positive team outcome'],
      suggestedStructure: 'Context -> Problem detected early -> Actions taken -> Outcome (STAR)'
    },
    {
      category: 'Code Quality & Production Mindset',
      questionText: 'How do you ensure your code is maintainable, well-tested, and resilient before deploying it to production?',
      intentWhyAsked: 'Measures software engineering hygiene: unit/integration testing, CI/CD pipelines, code reviews, and defensive error handling.',
      evaluationCriteria: ['Test pyramid coverage', 'Code review discipline', 'Graceful error handling and observability'],
      suggestedStructure: 'Testing strategy -> Code review & linting -> Deployment monitoring'
    }
  ],
  managerial: [
    {
      category: 'Project Execution & Estimation',
      questionText: 'How do you approach estimating software engineering project timelines when requirements are ambiguous or evolving?',
      intentWhyAsked: 'Tests project scoping, risk buffer management, iterative breakdown, and stakeholder communication.',
      evaluationCriteria: ['Decomposition into milestones', 'Identifying unknowns early', 'Buffer estimation', 'Iterative updates'],
      suggestedStructure: 'Scoping & breakdown -> Risk identification -> Buffer and iteration management'
    },
    {
      category: 'Team Motivation & Productivity',
      questionText: 'If two engineers on your team have fundamentally conflicting ideas on how to architect a critical feature, how would you facilitate a decision?',
      intentWhyAsked: 'Evaluates consensus building, objective evaluation criteria (RFCs/POCs), and decisive leadership.',
      evaluationCriteria: ['Objective metric-based decision making', 'Proof-of-Concept testing', 'Disagree and commit alignment'],
      suggestedStructure: 'De-escalate emotional bias -> Establish objective criteria / POC -> Decide & align'
    },
    {
      category: 'Technical Debt vs Feature Velocity',
      questionText: 'How do you balance product pressure to deliver rapid features against the technical necessity to pay down architectural debt and maintain test coverage?',
      intentWhyAsked: 'Measures mature technical leadership, business acumen, and continuous refactoring strategies.',
      evaluationCriteria: ['Quantifying tech debt cost to business', 'Allocating dedicated maintenance bandwidth', 'Preventing catastrophic regressions'],
      suggestedStructure: 'Quantify business impact -> Negotiate 15-20% continuous refactoring -> Deliver sustainably'
    },
    {
      category: 'Mentorship & Engineering Culture',
      questionText: 'How do you mentor junior developers to help them advance from writing functional code to designing maintainable, clean architectures?',
      intentWhyAsked: 'Tests leadership mentorship, code review coaching, and scaling team capabilities.',
      evaluationCriteria: ['Constructive review culture', 'Pair programming and design discussions', 'Fostering psychological safety'],
      suggestedStructure: 'Assessment -> Collaborative design reviews -> Gradual autonomy'
    },
    {
      category: 'Organizational Communication',
      questionText: 'How do you translate complex technical constraints and trade-offs into business impact when presenting to executive leadership?',
      intentWhyAsked: 'Assesses executive presence, business alignment, and clear communication.',
      evaluationCriteria: ['Bottom-line business metric focus', 'Avoiding unnecessary technical jargon', 'Clear decision options with ROI'],
      suggestedStructure: 'Business context -> Core tradeoff options -> Recommendation with projected ROI'
    }
  ],
  'company-specific': [
    {
      category: 'System Philosophy & Culture',
      questionText: 'How do you align your engineering decisions with large-scale distributed system principles, high availability SLAs, and customer-first design?',
      intentWhyAsked: 'Measures alignment with tier-1 enterprise standards like Amazon Leadership Principles or Google Engineering Practices.',
      evaluationCriteria: ['Customer obsession / user impact focus', 'High availability architecture', 'Long-term thinking'],
      suggestedStructure: 'Guiding principle -> Concrete architectural example -> Business outcome'
    },
    {
      category: 'Scale & Resilience',
      questionText: 'Tell me about a time when you designed or optimized a system to handle unexpected traffic spikes or data volume growth.',
      intentWhyAsked: 'Evaluates scalability instincts, asynchronous event queues, horizontal scaling, and graceful degradation.',
      evaluationCriteria: ['Asynchronous decoupled architecture', 'Graceful degradation / circuit breakers', 'Capacity planning'],
      suggestedStructure: 'Initial bottleneck -> Architecture enhancement -> Load testing results'
    },
    {
      category: 'Operational Excellence',
      questionText: 'How do you approach observability, monitoring, and automated alerting to catch silent failures before customers notice them?',
      intentWhyAsked: 'Tests production maturity, SLIs/SLOs, telemetry, and automated self-healing.',
      evaluationCriteria: ['Key SLI metrics (latency, error rate, saturation)', 'Actionable alerting', 'Synthetic health checks'],
      suggestedStructure: 'Metrics defined -> Alerting thresholds -> Automated remediation'
    },
    {
      category: 'Innovation vs Pragmatism',
      questionText: 'Describe an engineering scenario where adopting a shiny new technology would have introduced unacceptable operational risk, and how you chose the pragmatic alternative.',
      intentWhyAsked: 'Assesses architectural maturity and resistance to resume-driven development.',
      evaluationCriteria: ['Objective risk analysis', 'Evaluating operational overhead', 'Delivering business value reliably'],
      suggestedStructure: 'Requirement -> Technology tradeoff analysis -> Pragmatic choice rationale'
    },
    {
      category: 'Collaboration Across Dispersed Teams',
      questionText: 'How do you drive cross-functional alignment when building complex services that depend on APIs owned by other engineering teams?',
      intentWhyAsked: 'Evaluates cross-team collaboration, contract-first API design, and dependency management.',
      evaluationCriteria: ['API contracts & OpenAPI specifications', 'Clear SLAs and mock servers', 'Regular cadence syncs'],
      suggestedStructure: 'Contract specification first -> Mocking dependencies -> Continuous integration'
    }
  ]
};

/**
 * Topic-specific question sets for common skills (Python, DSA, SQL, DBMS, OS, Networking)
 */
const TOPIC_QUESTION_BANKS: Record<string, Omit<InterviewQuestion, 'id' | 'questionNumber' | 'source'>[]> = {
  python: [
    {
      category: 'Python Internals & Memory',
      questionText: 'Explain how Python manages memory under the hood, including reference counting, the cyclic garbage collector, and how the Global Interpreter Lock (GIL) affects multithreading.',
      intentWhyAsked: 'Evaluates deep understanding of CPython memory management and concurrency limits.',
      evaluationCriteria: ['Reference counting basics', 'Generational garbage collection for cyclic references', 'GIL implications on CPU-bound vs I/O-bound threads'],
      suggestedStructure: 'Reference counting -> Cyclic GC -> GIL impact and multiprocessing workaround'
    },
    {
      category: 'Python OOP & Metaprogramming',
      questionText: 'What are Python decorators and closures? Walk me through how you would implement a decorator that logs execution time and caches function results.',
      intentWhyAsked: 'Tests functional programming concepts, closures, `*args`/`**kwargs`, and `functools.wraps`.',
      evaluationCriteria: ['Function as first-class citizens', 'Inner function wrapper pattern', 'Preserving function metadata via functools.wraps'],
      suggestedStructure: 'Closure concept -> Decorator structure -> Practical caching implementation'
    },
    {
      category: 'Data Structures & Generators',
      questionText: 'What is the key difference between an iterable, an iterator, and a generator in Python? When would you use a generator over a standard list comprehension for data processing?',
      intentWhyAsked: 'Assesses memory efficiency, lazy evaluation (`yield`), and iterator protocol (`__iter__`, `__next__`).',
      evaluationCriteria: ['Lazy evaluation vs eager loading in RAM', 'The yield keyword', 'Infinite streams and large file streaming'],
      suggestedStructure: 'Definitions -> Iterator protocol -> Memory consumption comparison'
    },
    {
      category: 'Python Concurrency',
      questionText: 'Compare Python’s threading, multiprocessing, and asyncio modules. Which would you choose for scraping 1,000 web pages versus computing heavy mathematical matrix operations?',
      intentWhyAsked: 'Tests concurrency paradigm selection: event loops vs processes vs OS threads.',
      evaluationCriteria: ['Asyncio/threading for I/O bound tasks', 'Multiprocessing for CPU bound calculations', 'Bypassing GIL via separate processes'],
      suggestedStructure: 'I/O vs CPU bound distinction -> Module comparison -> Justified selection'
    },
    {
      category: 'Python Best Practices & Testing',
      questionText: 'How do you structure a production-grade Python project with typing (`mypy`), virtual environments, dependency pinning (`poetry` or `requirements.txt`), and automated unit tests with `pytest`?',
      intentWhyAsked: 'Evaluates production engineering maturity and clean packaging practices.',
      evaluationCriteria: ['Static type checking value', 'Deterministic dependency management', 'Fixtures and mock testing in pytest'],
      suggestedStructure: 'Project layout -> Type hints & linting -> Testing suite & CI integration'
    }
  ],
  dsa: [
    {
      category: 'Arrays & Two Pointers',
      questionText: 'How does the Two-Pointer technique work, and how does it optimize searching or subarray problems from O(N^2) to O(N)? Give a concrete problem example.',
      intentWhyAsked: 'Assesses fundamental array manipulation and optimization instincts.',
      evaluationCriteria: ['Sorted array prerequisite or monotonic property', 'Opposite direction vs fast/slow pointers', 'Two Sum / Container With Most Water examples'],
      suggestedStructure: 'Concept explanation -> Walkthrough on a concrete problem -> Complexity reduction proof'
    },
    {
      category: 'Trees & Graphs',
      questionText: 'Compare Breadth-First Search (BFS) and Depth-First Search (DFS) on graphs. How do you detect cycles in directed versus undirected graphs?',
      intentWhyAsked: 'Tests traversal paradigms, queue vs recursion stack, and cycle detection algorithms (visited states, topological sort / Kahn’s algorithm).',
      evaluationCriteria: ['BFS queue vs DFS stack/recursion', 'Undirected cycle detection (parent tracking)', 'Directed cycle detection (three-color state / recursion stack)'],
      suggestedStructure: 'BFS vs DFS traversal mechanics -> Undirected cycle logic -> Directed graph cycle logic'
    },
    {
      category: 'Dynamic Programming',
      questionText: 'What are the two key properties required for a problem to be solved using Dynamic Programming? Walk me through solving the 0/1 Knapsack problem using tabulation.',
      intentWhyAsked: 'Tests DP fundamentals: Overlapping Subproblems and Optimal Substructure.',
      evaluationCriteria: ['Overlapping subproblems definition', 'Optimal substructure definition', 'DP state transition table and 1D space optimization'],
      suggestedStructure: 'Two core properties -> State definition DP[i][w] -> Transition equation & base cases'
    },
    {
      category: 'Hashing & Heaps',
      questionText: 'How does a Min-Heap / Priority Queue work, and how would you use it to find the Top K Frequent Elements in an array in O(N log K) time?',
      intentWhyAsked: 'Evaluates knowledge of binary heap representation, heapify operations, and bounded memory algorithms.',
      evaluationCriteria: ['Binary heap array representation', 'Maintaining heap of size K', 'Frequency map pairing with min-heap'],
      suggestedStructure: 'Heap properties -> Frequency map step -> Size K Min-Heap maintenance -> Complexity breakdown'
    },
    {
      category: 'Algorithmic Tradeoffs',
      questionText: 'Why is QuickSort preferred over MergeSort for arrays in-memory, whereas MergeSort is preferred for Linked Lists and external sorting of massive datasets?',
      intentWhyAsked: 'Measures cache locality, in-place partitioning vs auxiliary memory, and sequential access benefits.',
      evaluationCriteria: ['Cache locality of arrays', 'In-place O(1) space of QuickSort', 'Sequential node pointer manipulation in Linked Lists without random access'],
      suggestedStructure: 'QuickSort array advantages (cache locality) -> MergeSort linked list advantages -> External storage sorting'
    }
  ],
  sql: [
    {
      category: 'SQL Joins & Performance',
      questionText: 'Explain the internal execution differences between INNER JOIN, LEFT OUTER JOIN, and FULL OUTER JOIN. How does the database engine choose between Nested Loop, Hash Join, and Merge Join?',
      intentWhyAsked: 'Tests relational algebra fundamentals and query execution planner mechanics.',
      evaluationCriteria: ['Join semantics and NULL handling', 'Nested loop join for small indexed sets', 'Hash join for large unindexed sets', 'Merge join for sorted sets'],
      suggestedStructure: 'Logical join differences -> Physical join algorithms -> Optimizer selection factors'
    },
    {
      category: 'Indexing & Query Optimization',
      questionText: 'How do B-Tree indexes work in relational databases, and what does it mean when an index is "covering"? How would you diagnose and fix a slow query using EXPLAIN ANALYZE?',
      intentWhyAsked: 'Assesses query optimization, composite index column ordering (leftmost prefix rule), and index-only scans.',
      evaluationCriteria: ['B-Tree balanced tree traversal', 'Covering index definition (Index Only Scan)', 'Interpreting Sequential Scan vs Index Scan in EXPLAIN'],
      suggestedStructure: 'B-tree index structure -> Leftmost prefix rule -> Using EXPLAIN to identify bottlenecks'
    },
    {
      category: 'Transactions & ACID',
      questionText: 'Walk me through the four ACID properties in DBMS. Specifically, what are the differences between Read Committed, Repeatable Read, and Serializable isolation levels, and what anomalies (Dirty Read, Non-repeatable Read, Phantom Read) can occur in each?',
      intentWhyAsked: 'Evaluates transactional integrity, write-ahead logging (WAL), and multi-version concurrency control (MVCC).',
      evaluationCriteria: ['Atomicity, Consistency, Isolation, Durability definitions', 'Isolation level matrix', 'How MVCC prevents blocking readers'],
      suggestedStructure: 'ACID definitions -> Isolation level tiers -> Read anomalies prevention'
    },
    {
      category: 'Window Functions & Aggregation',
      questionText: 'What is a SQL Window Function, and how does it differ from a GROUP BY clause? Give an example using ROW_NUMBER(), RANK(), or DENSE_RANK() to find the second highest salary per department.',
      intentWhyAsked: 'Tests advanced analytical SQL skills without collapsing row granularity.',
      evaluationCriteria: ['Preserving row identities vs grouping aggregation', 'PARTITION BY and ORDER BY within OVER()', 'Difference between RANK and DENSE_RANK on ties'],
      suggestedStructure: 'Window function vs GROUP BY -> Syntax & partitioning -> Department salary ranking example'
    },
    {
      category: 'Schema Design & Normalization',
      questionText: 'What are 1NF, 2NF, and 3NF in database normalization? When is deliberate denormalization justified in high-scale production systems?',
      intentWhyAsked: 'Checks relational modeling fundamentals and understanding read-heavy performance tradeoffs.',
      evaluationCriteria: ['1NF (atomic values), 2NF (full functional dependency), 3NF (transitive dependency removal)', 'Reducing expensive multi-table joins on reads', 'Data redundancy vs update anomaly tradeoffs'],
      suggestedStructure: '1NF -> 2NF -> 3NF progression -> Deliberate denormalization criteria in read-heavy systems'
    }
  ]
};

/**
 * High-performance, timeout-protected Gemini caller with graceful model fallback
 * Prioritizes gemini-3.1-flash-lite (lowest latency, active free quota, minimal thinking overhead),
 * and falls back to gemini-3.8-flash.
 */
async function callGeminiSafeJson(
  ai: GoogleGenAI,
  contents: string,
  systemInstruction?: string,
  maxOutputTokens: number = 1000,
  timeoutMs: number = 22000
): Promise<string> {
  const modelCandidates = [
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    { model: 'gemini-3.8-flash', thinkingLevel: ThinkingLevel.LOW }
  ];

  let lastError: any = null;

  for (const candidate of modelCandidates) {
    try {
      const result = await Promise.race([
        ai.models.generateContent({
          model: candidate.model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            temperature: 0.5,
            maxOutputTokens,
            thinkingConfig: {
              thinkingLevel: candidate.thinkingLevel
            }
          }
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout after ${timeoutMs}ms for ${candidate.model}`)), timeoutMs)
        )
      ]);

      const text = result.text?.trim() || '';
      if (text) {
        return text;
      }
    } catch (err: any) {
      lastError = err;
      console.warn(`[Voice Interview] Model ${candidate.model} attempt failed:`, err?.status || err?.message || err);
    }
  }

  throw lastError || new Error('All AI model attempts exhausted');
}

/**
 * Generate Interview Questions using Gemini or Curated Benchmark Bank
 */
export async function generateInterviewQuestionsAI(
  config: InterviewSetupConfig
): Promise<InterviewQuestion[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  const questionCount = 5; // Default exactly 5 questions for conversational mock interview

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const topicInstruction = config.topic ? `Focus specifically on the topic/skill: "${config.topic}".` : '';
      const prompt = `You are an elite, encouraging technical interviewer and placement coach at ${config.targetCompany || 'a leading tech enterprise'}.
Generate a structured, authentic 5-question mock interview for a candidate interviewing for the role of "${config.targetRole}" (${config.experienceLevel || 'fresher'}, Difficulty: ${config.difficulty || 'intermediate'}).
${topicInstruction}

INTERVIEW CONFIGURATION:
- Round Type: ${config.interviewType} (e.g. Technical, HR, Behavioral, or Mixed)
- Focus Topic/Skill: ${config.topic || 'Core CS, System Design, Coding & Problem Solving'}
- Target Role: ${config.targetRole}
- Target Company: ${config.targetCompany}
- Difficulty Level: ${config.difficulty || 'intermediate'}
- Requested Questions: EXACTLY ${questionCount} questions.

QUESTION PROGRESSION STRATEGY:
Question 1: Foundational warm-up / core definition / conceptual question to get comfortable.
Question 2: Practical application / architectural choice / implementation mechanics.
Question 3: Deep-dive problem solving / tradeoff analysis / edge case handling.
Question 4: Real-world engineering scenario / production failure or behavioral STAR scenario.
Question 5: Advanced synthesis / future scalability / continuous learning reflection.

Return ONLY a valid JSON array of EXACTLY 5 objects:
[
  {
    "id": "q-1",
    "questionNumber": 1,
    "category": "Topic Category",
    "questionText": "Spoken question text for the interviewer",
    "intentWhyAsked": "Why hiring managers ask this question",
    "evaluationCriteria": ["Key concept 1", "Key concept 2", "Clarity"],
    "suggestedStructure": "Recommended answer framework"
  }
]`;

      const responseText = await callGeminiSafeJson(ai, prompt, undefined, 1800, 20000);
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();

      const parsed = JSON.parse(cleanJson);
      if (Array.isArray(parsed) && parsed.length >= 3) {
        return parsed.slice(0, questionCount).map((item, idx) => ({
          id: item.id || `q-${idx + 1}`,
          questionNumber: idx + 1,
          category: item.category || 'Interview Question',
          questionText: item.questionText,
          intentWhyAsked: item.intentWhyAsked || 'Assesses role readiness.',
          evaluationCriteria: Array.isArray(item.evaluationCriteria) ? item.evaluationCriteria : ['Clarity', 'Relevance'],
          suggestedStructure: item.suggestedStructure || 'STAR or Problem-Tradeoff framework',
          source: 'gemini_ai'
        }));
      }
    } catch (err: any) {
      console.warn('[Voice Interview] Gemini question generation failed or rate-limited. Falling back to benchmark bank:', err?.message || err);
    }
  }

  // Fallback Generation
  return getFallbackQuestions(config);
}

/**
 * Fallback question set builder
 */
function getFallbackQuestions(config: InterviewSetupConfig): InterviewQuestion[] {
  // Check topic first
  const topicKey = config.topic?.toLowerCase().trim() || '';
  let bank: Omit<InterviewQuestion, 'id' | 'questionNumber' | 'source'>[] | undefined;

  if (topicKey.includes('python')) bank = TOPIC_QUESTION_BANKS.python;
  else if (topicKey.includes('dsa') || topicKey.includes('algorithm') || topicKey.includes('data structure')) bank = TOPIC_QUESTION_BANKS.dsa;
  else if (topicKey.includes('sql') || topicKey.includes('dbms') || topicKey.includes('database')) bank = TOPIC_QUESTION_BANKS.sql;
  else bank = FALLBACK_QUESTION_BANKS[config.interviewType] || FALLBACK_QUESTION_BANKS.technical;

  const count = config.questionCount || 5;
  const questions: InterviewQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const base = bank[i % bank.length];
    questions.push({
      id: `q-${i + 1}`,
      questionNumber: i + 1,
      category: base.category,
      questionText: base.questionText.replace(/company/gi, config.targetCompany || 'the organization').replace(/role/gi, config.targetRole || 'Software Engineer'),
      intentWhyAsked: base.intentWhyAsked.replace(/company/gi, config.targetCompany || 'the team'),
      evaluationCriteria: base.evaluationCriteria,
      suggestedStructure: base.suggestedStructure,
      source: 'fallback_bank'
    });
  }

  return questions;
}

/**
 * Real-time Conversational Turn Evaluation
 * Evaluates candidate answer immediately after speaking/typing
 */
export async function evaluateTurnAI(payload: {
  question: InterviewQuestion;
  candidateAnswer: string;
  config: InterviewSetupConfig;
  questionIndex: number;
  isFollowUp?: boolean;
}): Promise<ConversationalTurnEvaluation> {
  const { question, candidateAnswer, config, questionIndex } = payload;
  const apiKey = process.env.GEMINI_API_KEY;
  const trimmedAnswer = candidateAnswer?.trim() || '';

  // Handle empty or skipped answer immediately
  if (!trimmedAnswer || trimmedAnswer === '[Question Skipped by Candidate]' || trimmedAnswer === '[No Answer Provided / Skipped]') {
    return {
      judgment: 'incorrect',
      conversationalFeedback: "It looks like this question was skipped or not answered. Let's make sure we review the core concept.",
      conciseExplanation: `The ideal answer to "${question.questionText}" starts with a direct definition, then outlines key architectural or situational steps.`,
      improvementTip: "In real interviews, even if you don't know the full answer, talk through your thought process or state what you do know.",
      score: 15,
      suggestedFollowUp: null,
      evaluationSource: 'rule_based_heuristic'
    };
  }

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const prompt = `You are an elite, warm, conversational placement coach and technical interviewer evaluating Question ${questionIndex} of 5.
QUESTION ASKED:
"${question.questionText}"

CRITERIA EXPECTED:
${question.evaluationCriteria?.join(', ') || 'Clarity, accuracy, and depth'}

CANDIDATE'S SPOKEN/TYPED ANSWER:
"${trimmedAnswer}"

TASK:
Evaluate the answer genuinely and provide a natural, human conversational coach reaction.
1. Determine "judgment":
   - "correct": Candidate hit the main principles accurately and clearly.
   - "partially_correct": Candidate has the right idea or touched some parts, but missed important nuances, edge cases, or tradeoffs.
   - "incorrect": Major misunderstandings, factually incorrect, or missed the question entirely.
2. "conversationalFeedback": A brief (1-2 sentences), natural conversational verbal response that will be spoken aloud to the candidate.
   Examples:
   - "Nice! That's correct. You explained the core concept clearly and highlighted the key tradeoff."
   - "You're on the right track, but one important detail regarding memory management was missing."
   - "Not quite. Let me walk you through how this works in practice."
3. "conciseExplanation": 2-3 sentences providing the correct concept or ideal framing.
4. "improvementTip": One actionable tip on how to elevate this response in a real job interview.
5. "score": An honest integer from 0 to 100 based on accuracy, relevance, and completeness (not inflated).
6. "suggestedFollowUp": If candidate answer was interesting or partially correct, an optional short follow-up question (or null).

Return ONLY a valid JSON object (no markdown fences):
{
  "judgment": "correct",
  "conversationalFeedback": "...",
  "conciseExplanation": "...",
  "improvementTip": "...",
  "score": 85,
  "suggestedFollowUp": null
}`;

      const cleanJson = await callGeminiSafeJson(ai, prompt, undefined, 800, 20000);
      const parsed = JSON.parse(cleanJson);

      if (parsed && parsed.judgment) {
        return {
          judgment: parsed.judgment as 'correct' | 'partially_correct' | 'incorrect',
          conversationalFeedback: parsed.conversationalFeedback || "Good effort. Let's analyze how to sharpen this response.",
          conciseExplanation: parsed.conciseExplanation || "Ensure you clearly define the core concept before diving into implementation details.",
          improvementTip: parsed.improvementTip || "Highlight concrete examples and performance tradeoffs.",
          score: Math.min(100, Math.max(0, Number(parsed.score) || 70)),
          suggestedFollowUp: parsed.suggestedFollowUp || null,
          evaluationSource: 'gemini_ai'
        };
      }
    } catch (err: any) {
      console.warn('[Voice Interview] AI turn evaluation error:', err?.message || err);
    }
  }

  // Rule-based heuristic fallback
  return generateHeuristicTurnEvaluation(question, trimmedAnswer);
}

/**
 * Heuristic turn evaluation fallback
 */
function generateHeuristicTurnEvaluation(
  question: InterviewQuestion,
  answer: string
): ConversationalTurnEvaluation {
  const words = answer.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  let judgment: 'correct' | 'partially_correct' | 'incorrect' = 'partially_correct';
  let score = 65;
  let conversationalFeedback = "You're on the right track! You shared a thoughtful response.";
  let conciseExplanation = `For "${question.questionText}", key points include addressing ${question.evaluationCriteria.slice(0, 2).join(' and ')}.`;
  let improvementTip = "Structure your answer with an opening summary followed by 2 specific supporting points.";

  if (wordCount >= 50) {
    judgment = 'correct';
    score = 85;
    conversationalFeedback = "Nice! That's a well-developed answer with good detail.";
    improvementTip = "To make it even stronger, conclude with a brief 1-sentence recap of the measurable outcome.";
  } else if (wordCount >= 20) {
    judgment = 'partially_correct';
    score = 70;
    conversationalFeedback = "Good start! You covered the basics, but consider expanding with a concrete technical or situational example.";
    improvementTip = "Use the STAR format (Situation, Task, Action, Result) or discuss performance tradeoffs.";
  } else {
    judgment = 'partially_correct';
    score = 45;
    conversationalFeedback = "A bit brief! In interviews, aim to provide a more complete explanation with context.";
    improvementTip = "Aim for at least 3-4 sentences explaining what, why, and how.";
  }

  return {
    judgment,
    conversationalFeedback,
    conciseExplanation,
    improvementTip,
    score,
    suggestedFollowUp: null,
    evaluationSource: 'rule_based_heuristic'
  };
}

/**
 * Conversational Doubt Solving Assistant
 * Interactive placement tutor that answers questions, simplifies, quizzes, and provides code examples.
 */
export async function solveDoubtConversationalAI(payload: {
  history: { role: 'user' | 'assistant'; content: string }[];
  userQuery: string;
  topicContext?: string;
}): Promise<DoubtSolveResponse> {
  const { history, userQuery } = payload;
  const topicContext = payload.topicContext || (payload as any)?.topic;
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && userQuery && userQuery.trim().length > 0) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      // Send only relevant recent history (last 4 turns) to avoid prompt bloat and keep latency low
      const conversationContext = (history || [])
        .slice(-4)
        .map((m) => `${m.role === 'user' ? 'Student' : 'Coach'}: ${m.content}`)
        .join('\n\n');

      const systemPrompt = `You are "PlaceMentor AI Coach", an expert, empathetic placement coach and computer science tutor.
You help college engineering and tech students prepare for campus placements, technical interviews, coding rounds, and behavioral questions.

COACHING STYLE:
1. Explain in simple, intuitive language first with friendly clarity. Keep total explanation under 150-180 words.
2. When helpful, use a relatable 1-sentence real-world analogy.
3. If code is relevant, include a short, clean code snippet (Python, Java, C++, or SQL).
4. Provide a "spokenSummary" that is natural, warm, and concise (2 to 3 sentences max) for browser speech synthesis, while putting the complete explanation, formatting, and code snippets in "textResponse".
5. Suggest 3 helpful follow-up quick prompt chips.

Return ONLY a valid JSON object with this structure:
{
  "textResponse": "Markdown formatted answer with headers, bullet points, and code block if relevant.",
  "spokenSummary": "Concise natural 2-3 sentences suitable for speech.",
  "codeSnippet": "Optional clean code snippet to highlight, or empty string.",
  "analogy": "Optional 1-sentence real-world analogy, or empty string.",
  "suggestedFollowUps": ["Explain it more simply", "Give a real-world example", "Ask me a practice question"]
}`;

      const contents = `${conversationContext ? `PREVIOUS CONVERSATION CONTEXT:\n${conversationContext}\n\n` : ''}STUDENT'S CURRENT QUESTION/REQUEST (${topicContext || 'General Placement Preparation'}):
"${userQuery}"`;

      const responseText = await callGeminiSafeJson(ai, contents, systemPrompt, 1000, 20000);
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed && parsed.textResponse) {
        return {
          textResponse: parsed.textResponse,
          spokenSummary: parsed.spokenSummary || parsed.textResponse.slice(0, 160),
          codeSnippet: parsed.codeSnippet || undefined,
          analogy: parsed.analogy || undefined,
          suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps) && parsed.suggestedFollowUps.length > 0
            ? parsed.suggestedFollowUps
            : ['Explain it more simply', 'Give a real-world example', 'Ask me a practice question'],
          source: 'gemini_ai'
        };
      }
    } catch (err: any) {
      console.warn('[Voice Interview] Doubt solving AI error:', err?.message || err);
    }
  }

  // Fallback Tutor Response
  return generateFallbackDoubtResponse(userQuery, topicContext);
}

/**
 * Intelligent Fallback Tutor when Gemini API is unavailable
 */
function generateFallbackDoubtResponse(
  userQuery: string,
  topicContext?: string
): DoubtSolveResponse {
  const query = userQuery.toLowerCase();

  if (query.includes('decorator')) {
    return {
      textResponse: `### Python Decorators Explained Simply
A **decorator** in Python is a function that takes another function as an argument, adds extra behavior (like logging, timing, or authentication), and returns a modified function—**without altering the original code**.

#### Real-World Analogy
Think of a decorator like a **gift wrapper**! The gift inside (the original function) doesn't change, but the wrapping paper adds something extra around it before someone opens it.

\`\`\`python
import time

def log_execution_time(func):
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        duration = time.time() - start
        print(f"[{func.__name__}] took {duration:.4f}s")
        return result
    return wrapper

@log_execution_time
def fetch_user_data(user_id):
    # Simulates network call
    time.sleep(0.5)
    return {"user_id": user_id, "name": "Akmal"}

fetch_user_data(42)
\`\`\`

#### Key Takeaway for Interviews
Decorators rely on Python's support for **first-class functions** and **closures**. Remember to always use \`@functools.wraps(func)\` in production to preserve the original function's name and docstring!`,
      spokenSummary: "A decorator in Python is a wrapper around a function that adds extra behavior—like logging or caching—without changing the original code. Think of it like wrapping paper around a gift!",
      codeSnippet: `@my_decorator\ndef my_function():\n    pass`,
      analogy: "Like adding a security guard at the door of a house without remodeling the building.",
      suggestedFollowUps: [
        'Can you explain it more simply?',
        'What is functools.wraps and why is it needed?',
        'Ask me a question to check my understanding',
        'Show me how to pass arguments to a decorator'
      ],
      source: 'fallback_tutor'
    };
  }

  if (query.includes('acid') || query.includes('transaction')) {
    return {
      textResponse: `### ACID Properties in DBMS
In database management systems, **ACID** guarantees that database transactions are processed reliably:

1. **Atomicity (All or Nothing):** The entire transaction succeeds or gets completely rolled back.
2. **Consistency (Integrity Rules):** Data must always satisfy schema constraints, unique keys, and foreign keys.
3. **Isolation (Concurrent Safety):** Concurrent transactions do not interfere with one another.
4. **Durability (Permanence):** Once committed, updates are permanently saved on disk, even after a power outage.

#### Banking Analogy
When you transfer ₹500 from Account A to Account B:
- If ₹500 is debited from A but a server crash occurs before B receives it, **Atomicity** ensures the money returns to Account A.
- You never end up with money vanishing into thin air!`,
      spokenSummary: "ACID stands for Atomicity, Consistency, Isolation, and Durability. It guarantees that database operations either finish completely or roll back safely, like transferring money between bank accounts.",
      analogy: "Like a bank transfer where both debit and credit must happen together or not at all.",
      suggestedFollowUps: [
        'Explain the different transaction isolation levels',
        'Give a real-world example of Durability with WAL',
        'Ask me a practice question on ACID',
        'What is the difference between SQL and NoSQL for ACID?'
      ],
      source: 'fallback_tutor'
    };
  }

  // Default helpful response
  return {
    textResponse: `### Coach Feedback on: "${userQuery}"

Here is how you should think about and present this concept in placement interviews:

1. **Core Definition:** Always start with a crisp 1-sentence definition avoiding heavy jargon.
2. **Mechanism / How it Works:** Explain what happens under the hood or the step-by-step lifecycle.
3. **Real-World Tradeoffs:** Mention space vs time, latency vs consistency, or memory overhead.
4. **Production Context:** Relate to how high-scale tech firms implement this in production systems.

Feel free to ask me to simplify, provide code, or quiz you on this topic!`,
    spokenSummary: `Great question about ${userQuery.slice(0, 40)}. The key is to start with a clear definition, explain the underlying mechanism, and mention practical performance tradeoffs.`,
    suggestedFollowUps: [
      'Explain this concept in simple terms',
      'Give me a concrete code example',
      'Ask me an interview question on this topic',
      'What are the common placement interview traps for this?'
    ],
    source: 'fallback_tutor'
  };
}

/**
 * Generate Intelligent Follow-Up Question based on candidate's specific answer
 */
export async function generateFollowUpQuestionAI(
  previousQuestion: InterviewQuestion,
  candidateAnswer: string,
  config: InterviewSetupConfig
): Promise<InterviewQuestion | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !candidateAnswer || candidateAnswer.trim().length < 25) {
    return null;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
    const prompt = `You are an expert interviewer for "${config.targetRole}" at "${config.targetCompany}".
The candidate was asked:
"${previousQuestion.questionText}"

The candidate just answered:
"${candidateAnswer}"

Based on the candidate's exact answer, generate ONE thoughtful, conversational follow-up question that digs deeper into an interesting technical claim, architectural choice, tradeoff, or situational detail they specifically mentioned.
If the candidate's answer was too brief, vague, or did not mention any substantive points, return null.

Return JSON object:
{
  "hasFollowUp": true,
  "followUpText": "Your follow-up question here...",
  "intentWhyAsked": "Why you are following up on this specific point",
  "category": "Follow-Up Probe"
}`;

    const clean = await callGeminiSafeJson(ai, prompt, undefined, 500, 15000);
    const parsed = JSON.parse(clean);

    if (parsed && parsed.hasFollowUp && parsed.followUpText) {
      return {
        id: `followup-${Date.now()}`,
        questionNumber: previousQuestion.questionNumber,
        category: parsed.category || 'Follow-Up Question',
        questionText: parsed.followUpText,
        intentWhyAsked: parsed.intentWhyAsked || 'Probing deeper into your previous response.',
        evaluationCriteria: ['Depth of technical reasoning', 'Defense of design choices'],
        suggestedStructure: 'Specific mechanism -> Tradeoffs evaluated -> Lessons learned',
        isFollowUp: true,
        parentQuestionId: previousQuestion.id,
        source: 'gemini_ai'
      };
    }
  } catch (err) {
    console.warn('[Voice Interview] Follow-up generation skipped:', err);
  }

  return null;
}

/**
 * Evaluate Candidate Answers & Generate Full Session Performance Report
 */
export async function evaluateInterviewSessionAI(
  config: InterviewSetupConfig,
  questions: InterviewQuestion[],
  answers: CandidateAnswer[],
  candidateName: string = 'Candidate',
  totalDurationSeconds: number = 0
): Promise<InterviewSessionReport> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const qAndAPairs = questions.map((q, idx) => {
        const matchingAns = answers.find((a) => a.questionId === q.id);
        return `QUESTION ${idx + 1} (${q.category}):
"${q.questionText}"
Evaluation Focus: ${q.evaluationCriteria.join(', ')}
CANDIDATE TRANSCRIPT:
"${matchingAns ? matchingAns.transcript : '[No answer provided]'}"`;
      }).join('\n\n---\n\n');

      const prompt = `You are a Principal Software Engineering Bar Raiser and Tech Hiring Manager evaluating an authentic 5-question interview session for candidate "${candidateName}".
TARGET ROLE: ${config.targetRole}
TARGET COMPANY: ${config.targetCompany}
ROUND TYPE: ${config.interviewType} (Topic: ${config.topic || 'General'})
DIFFICULTY: ${config.difficulty}

TRANSCRIPTS TO EVALUATE:
${qAndAPairs}

EVALUATION INSTRUCTIONS:
1. Objectively evaluate each transcribed response against the exact criteria.
2. Produce honest scores (0-100) based strictly on semantic content and structural clarity.
3. Identify genuine technical strengths and concrete improvement areas.
4. Provide a suggested improved model answer for each question.
5. Return ONLY a valid JSON object matching this structure (no markdown fences, no extra text):
{
  "overallScore": 82,
  "categoryScores": {
    "relevance": 85,
    "completeness": 80,
    "technicalAccuracy": 84,
    "clarity": 82,
    "structure": 78
  },
  "overallStrengths": ["Strength 1", "Strength 2", "Strength 3"],
  "criticalImprovementAreas": ["Area 1", "Area 2"],
  "evaluations": [
    {
      "questionId": "q-1",
      "score": 85,
      "relevanceScore": 88,
      "completenessScore": 82,
      "clarityScore": 85,
      "strengths": ["Strengths for Q1"],
      "improvementAreas": ["Improvement for Q1"],
      "suggestedImprovedAnswer": "Concrete model answer framing for Q1",
      "keyTakeaway": "Key lesson"
    }
  ],
  "recommendedNextSteps": [
    {
      "topic": "Topic Name",
      "action": "Specific practice recommendation",
      "page": "practice-arena"
    }
  ]
}`;

      const responseText = await callGeminiSafeJson(ai, prompt, undefined, 2000, 24000);
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();

      const parsed = JSON.parse(cleanJson);

      if (parsed && typeof parsed.overallScore === 'number') {
        const evaluations: AnswerEvaluation[] = (parsed.evaluations || []).map((e: any) => ({
          questionId: e.questionId,
          score: Math.min(100, Math.max(0, e.score || 70)),
          relevanceScore: Math.min(100, Math.max(0, e.relevanceScore || 70)),
          completenessScore: Math.min(100, Math.max(0, e.completenessScore || 70)),
          clarityScore: Math.min(100, Math.max(0, e.clarityScore || 70)),
          strengths: Array.isArray(e.strengths) ? e.strengths : ['Good communication'],
          improvementAreas: Array.isArray(e.improvementAreas) ? e.improvementAreas : ['Provide more depth'],
          suggestedImprovedAnswer: e.suggestedImprovedAnswer || 'Aim to address technical trade-offs directly.',
          keyTakeaway: e.keyTakeaway || 'Structure answers clearly with concrete examples.',
          evaluationSource: 'gemini_ai'
        }));

        return {
          id: `session-rpt-${Date.now()}`,
          candidateName,
          config,
          startTime: answers[0]?.submittedAt || new Date().toISOString(),
          endTime: new Date().toISOString(),
          totalDurationSeconds,
          overallScore: Math.min(100, Math.max(0, parsed.overallScore)),
          categoryScores: {
            relevance: parsed.categoryScores?.relevance || 75,
            completeness: parsed.categoryScores?.completeness || 75,
            technicalAccuracy: parsed.categoryScores?.technicalAccuracy || 75,
            clarity: parsed.categoryScores?.clarity || 75,
            structure: parsed.categoryScores?.structure || 75
          },
          questions,
          answers,
          evaluations,
          overallStrengths: Array.isArray(parsed.overallStrengths) ? parsed.overallStrengths : ['Demonstrated foundational knowledge'],
          criticalImprovementAreas: Array.isArray(parsed.criticalImprovementAreas) ? parsed.criticalImprovementAreas : ['Practice structured delivery'],
          recommendedNextSteps: Array.isArray(parsed.recommendedNextSteps)
            ? parsed.recommendedNextSteps
            : [
                {
                  topic: 'Practice Arena',
                  action: 'Strengthen problem solving in the Practice Arena',
                  page: 'practice-arena'
                }
              ],
          disclaimer:
            'This evaluation was generated via Gemini AI based strictly on the semantic content and structural clarity of your transcribed answers. Vocal tone, facial expressions, and biometric metrics are neither evaluated nor claimed to be measured.',
          aiEvaluationUsed: true
        };
      }
    } catch (err: any) {
      console.warn('[Voice Interview] AI session evaluation failed or rate-limited. Falling back to heuristic scoring:', err?.message || err);
    }
  }

  // Fallback Rule-Based Heuristic Evaluation
  return generateHeuristicInterviewReport(config, questions, answers, candidateName, totalDurationSeconds);
}

/**
 * Transparent rule-based heuristic evaluation when AI is unavailable
 */
function generateHeuristicInterviewReport(
  config: InterviewSetupConfig,
  questions: InterviewQuestion[],
  answers: CandidateAnswer[],
  candidateName: string,
  totalDurationSeconds: number
): InterviewSessionReport {
  let totalScoreSum = 0;
  const evaluations: AnswerEvaluation[] = questions.map((q) => {
    const a = answers.find((ans) => ans.questionId === q.id);
    const transcript = a ? a.transcript.trim() : '';
    const wordCount = transcript.split(/\s+/).filter(Boolean).length;

    let score = 50;
    if (wordCount >= 80) score = 85;
    else if (wordCount >= 40) score = 75;
    else if (wordCount >= 15) score = 65;
    else if (wordCount === 0) score = 20;

    totalScoreSum += score;

    return {
      questionId: q.id,
      score,
      relevanceScore: Math.min(100, score + 5),
      completenessScore: Math.min(100, score - 5),
      clarityScore: score,
      strengths: [
        wordCount > 30 ? 'Provided a substantive spoken response' : 'Attempted response within time limit',
        'Directly addressed the interview question prompt'
      ],
      improvementAreas: [
        wordCount < 40 ? 'Expand on the architectural or behavioral trade-offs with more detail' : 'Incorporate more structured examples',
        'Use the STAR method (Situation, Task, Action, Result) for comprehensive delivery'
      ],
      suggestedImprovedAnswer: `In answering "${q.questionText}", begin with a 1-sentence high-level overview, detail 2-3 specific technical or situational choices you made, and end with the measurable result.`,
      keyTakeaway: 'Focus on providing specific examples rather than high-level generalizations.',
      evaluationSource: 'rule_based_heuristic'
    };
  });

  const overallScore = questions.length > 0 ? Math.round(totalScoreSum / questions.length) : 60;

  return {
    id: `session-rpt-${Date.now()}`,
    candidateName,
    config,
    startTime: answers[0]?.submittedAt || new Date().toISOString(),
    endTime: new Date().toISOString(),
    totalDurationSeconds,
    overallScore,
    categoryScores: {
      relevance: Math.min(100, overallScore + 3),
      completeness: Math.max(40, overallScore - 4),
      technicalAccuracy: overallScore,
      clarity: Math.min(100, overallScore + 2),
      structure: Math.max(40, overallScore - 5)
    },
    questions,
    answers,
    evaluations,
    overallStrengths: [
      'Successfully completed full 5-question interview progression',
      'Spoken answer length demonstrated familiarity with core topics'
    ],
    criticalImprovementAreas: [
      'Incorporate quantitative metrics and specific outcomes in your responses',
      'Practice framing answers using the STAR method for behavioral rounds'
    ],
    recommendedNextSteps: [
      {
        topic: 'Quantitative & Core Technical Mastery',
        action: 'Practice timed problems in the Coding & Aptitude Arena',
        page: 'practice-arena'
      },
      {
        topic: 'Structured Interview Preparation',
        action: 'Review domain questions and company roadmaps in Preparation Plan',
        page: 'preparation-plan'
      }
    ],
    disclaimer:
      'Notice: This assessment was generated using PlaceMentor’s transparent heuristic benchmark because the live AI evaluator was unavailable. Evaluation is strictly based on length and structure of your transcribed answers.',
    aiEvaluationUsed: false
  };
}

/**
 * Spoken audio text cleaner - ensures speech synthesis engine reads natural human dialogue
 * Strips markdown symbols, asterisks, hashtags, backticks, bullet symbols, raw URLs, and brackets.
 */
export function cleanSpokenAudioText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/```[\s\S]*?```/g, 'as shown in the code reference.')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^#+\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[{}[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Real-time Conversational Turn AI
 * Handles human-like voice turns across Mock Interview, Doubt Solving, and Conversation Practice modes.
 */
export async function generateConversationalTurnAI(
  payload: ConversationalTurnRequest
): Promise<ConversationalTurnResponse> {
  const { conversationMode, userUtterance, conversationHistory, interruptedPreviousTurn, config } = payload;
  const apiKey = process.env.GEMINI_API_KEY;
  const trimmedUtterance = userUtterance?.trim() || '';

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      // Format conversation history (last 6 turns for low latency and prompt compactness)
      const recentHistory = (conversationHistory || []).slice(-6).map((msg) => ({
        speaker: msg.role === 'user' ? (config?.candidateName || 'Candidate') : 'AI Assistant',
        text: msg.content
      }));

      const historyFormatted = recentHistory.map((m) => `${m.speaker}: ${m.text}`).join('\n\n');

      let systemInstruction = '';
      let modeSpecificGuidance = '';

      if (conversationMode === 'mock-interview') {
        const company = config?.targetCompany || 'leading tech firm';
        const role = config?.targetRole || 'Software Development Engineer';
        const round = config?.interviewType || 'technical';
        const candidate = config?.candidateName || 'Candidate';

        systemInstruction = `You are a real, human interviewer conducting a 1-on-1 ${round} interview for the position of "${role}" at "${company}".
The candidate's name is "${candidate}".

CORE INTERACTION STYLE (HUMAN-LIKE CONVERSATIONAL VOICE):
1. You are NOT a robotic questionnaire reader. You do NOT follow a static question script.
2. Listen attentively to what the candidate actually says:
   - If they gave a strong answer, react with natural, authentic verbal validation ("Great point about...", "That's a sharp observation regarding...") and probe deeper or transition smoothly.
   - If their answer was incomplete or missed a crucial detail, acknowledge the good parts and guide them ("You're on the right track with...", "How would you handle the case when...?").
   - If the candidate expresses nervousness, hesitation, or says "I don't know" or "I'm not sure", respond warmly and supportively ("No worries at all! That's a tricky area. Let's think through it together...", "That's completely fine, let's pivot to...").
   - If "interruptedPreviousTurn" is true, the candidate interrupted you while you were speaking. Seamlessly acknowledge it ("Sure, go ahead!", "No problem, let's talk about that!").
3. SPOKEN REPLY REQUIREMENTS:
   - "spokenReply" MUST be written purely for the EAR. No markdown asterisks, no bullet numbers, no code fences, no headers.
   - Keep spokenReply between 25 and 55 words so the interaction stays dynamic and snappy like ChatGPT Voice Mode.
4. METRICS & PROGRESS:
   - Provide genuine turn metrics (relevance, clarity, confidenceLevel, keyStrengths, improvementTip).
   - Track sessionProgress (estimate turnsCount and questionsCovered).

Return ONLY valid JSON matching this schema:
{
  "spokenReply": "Conversational spoken words for text-to-speech",
  "displayMarkdown": "Visual chat display text (can contain formatting or brief bullet points if helpful)",
  "emotionalTone": "encouraging",
  "suggestedPrompts": ["Short chip 1", "Short chip 2"],
  "turnMetrics": {
    "relevanceScore": 85,
    "clarityScore": 80,
    "confidenceLevel": "High",
    "keyStrengths": ["Directly addressed cache invalidation"],
    "improvementTip": "Mention the performance trade-off between write-through and write-back caching."
  },
  "sessionProgress": {
    "turnsCount": 3,
    "estimatedQuestionsCovered": 2,
    "readyForReport": false
  }
}`;
        modeSpecificGuidance = `INTERVIEW CONTEXT:
- Role: ${role}
- Company: ${company}
- Interview Type: ${round}
- Topic: ${config?.topic || 'Core CS / Coding'}
- Interrupted previous turn: ${interruptedPreviousTurn ? 'YES (Candidate interrupted)' : 'NO'}`;
      } else if (conversationMode === 'doubt-solving') {
        systemInstruction = `You are "PlaceMentor AI Coach", an empathetic, highly skilled Computer Science tutor and placement mentor.
The student is preparing for technical placement rounds and asking concept questions or seeking clarification.

CORE STYLE:
1. Explain intuitively using relatable real-world analogies.
2. "spokenReply" must be warm, conversational, and concise (under 45 words), suitable for voice synthesis.
3. Put full explanations, code snippets, and structured bullet points in "displayMarkdown".
4. Check for understanding naturally ("Does that mental picture make sense, or should we look at a quick example?").
5. If interruptedPreviousTurn is true, acknowledge smoothly.

Return ONLY valid JSON:
{
  "spokenReply": "Spoken text for voice",
  "displayMarkdown": "Markdown formatted explanation with code snippet if relevant",
  "emotionalTone": "explanatory",
  "suggestedPrompts": ["Explain it more simply", "Show me a code example", "Ask me a practice question"],
  "turnMetrics": {
    "relevanceScore": 90,
    "clarityScore": 85,
    "confidenceLevel": "High",
    "keyStrengths": ["Clear inquiry"],
    "improvementTip": "Try connecting this concept to real-world memory access."
  },
  "sessionProgress": {
    "turnsCount": 1,
    "estimatedQuestionsCovered": 1,
    "readyForReport": false
  }
}`;
        modeSpecificGuidance = `DOUBT TOPIC CONTEXT: ${config?.topic || 'Computer Science Concepts'}`;
      } else {
        // conversation-practice
        const scenario = config?.practiceScenario || 'self-introduction';
        systemInstruction = `You are a real-world communication coach and roleplayer for placement scenarios.
SCENARIO: "${scenario}"

PERSONA:
- If scenario is "self-introduction": You are a friendly Senior Hiring Manager at ${config?.targetCompany || 'a top tech company'}.
- If scenario is "recruiter-screening": You are an energetic Talent Acquisition Specialist asking about background, availability, and motivation.
- If scenario is "project-explanation": You are a Business Stakeholder asking the candidate to explain their technical project in plain terms.
- If scenario is "salary-negotiation": You are an HR Partner discussing compensation expectations and benefits.
- If scenario is "group-discussion": You are a collaborative peer in a technical discussion.

CORE BEHAVIOR:
1. Speak realistically and conversationally like a human professional in a call.
2. React to their specific words, tone, and pacing.
3. Provide constructive verbal encouragement and next conversational step in "spokenReply" (under 50 words).
4. Include actionable communication coaching in "turnMetrics.improvementTip".

Return ONLY valid JSON:
{
  "spokenReply": "Spoken reaction and response",
  "displayMarkdown": "Chat display text with scenario coaching",
  "emotionalTone": "encouraging",
  "suggestedPrompts": ["Prompt 1", "Prompt 2"],
  "turnMetrics": {
    "relevanceScore": 85,
    "clarityScore": 80,
    "confidenceLevel": "Moderate",
    "keyStrengths": ["Good energy and clear articulation"],
    "improvementTip": "Anchor your pitch with 1 concrete measurable outcome."
  },
  "sessionProgress": {
    "turnsCount": 2,
    "estimatedQuestionsCovered": 1,
    "readyForReport": false
  }
}`;
        modeSpecificGuidance = `PRACTICE SCENARIO: ${scenario}`;
      }

      const prompt = `${modeSpecificGuidance}

CONVERSATION HISTORY:
${historyFormatted || '[No previous turns. This is the opening exchange.]'}

CANDIDATE JUST SAID:
"${trimmedUtterance || '[Candidate started session or greeted]'}"

Produce your natural response JSON now:`;

      const responseText = await callGeminiSafeJson(ai, prompt, systemInstruction, 900, 18000);
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed && (parsed.spokenReply || parsed.displayMarkdown)) {
        const spokenReply = cleanSpokenAudioText(parsed.spokenReply || parsed.displayMarkdown);
        const displayMarkdown = parsed.displayMarkdown || parsed.spokenReply;

        return {
          spokenReply,
          displayMarkdown,
          emotionalTone: parsed.emotionalTone || 'encouraging',
          suggestedPrompts: Array.isArray(parsed.suggestedPrompts) && parsed.suggestedPrompts.length > 0
            ? parsed.suggestedPrompts
            : ['Tell me more', 'Let us move to the next question', 'Can you give an example?'],
          turnMetrics: parsed.turnMetrics ? {
            relevanceScore: Math.min(100, Math.max(0, Number(parsed.turnMetrics.relevanceScore) || 80)),
            clarityScore: Math.min(100, Math.max(0, Number(parsed.turnMetrics.clarityScore) || 75)),
            confidenceLevel: parsed.turnMetrics.confidenceLevel || 'Moderate',
            keyStrengths: Array.isArray(parsed.turnMetrics.keyStrengths) ? parsed.turnMetrics.keyStrengths : ['Good clear communication'],
            improvementTip: parsed.turnMetrics.improvementTip || 'Incorporate specific metrics and trade-offs into your explanations.'
          } : undefined,
          sessionProgress: parsed.sessionProgress || {
            turnsCount: (conversationHistory?.length || 0) + 1,
            estimatedQuestionsCovered: Math.min(5, Math.floor(((conversationHistory?.length || 0) + 1) / 2)),
            readyForReport: (conversationHistory?.length || 0) >= 8
          },
          source: 'gemini_ai'
        };
      }
    } catch (err: any) {
      console.warn('[Voice Interview] Conversational turn AI error:', err?.message || err);
    }
  }

  // Graceful conversational fallback
  return generateFallbackConversationalTurn(payload);
}

/**
 * Intelligent Fallback Conversational Turn generator
 */
function generateFallbackConversationalTurn(
  payload: ConversationalTurnRequest
): ConversationalTurnResponse {
  const { conversationMode, userUtterance, conversationHistory, config, interruptedPreviousTurn } = payload;
  const turnsCount = (conversationHistory?.length || 0) + 1;
  const wordCount = (userUtterance || '').split(/\s+/).filter(Boolean).length;
  const candidateName = config?.candidateName || 'there';

  if (conversationMode === 'mock-interview') {
    let spokenReply = '';
    let displayMarkdown = '';

    if (interruptedPreviousTurn) {
      spokenReply = `Sure thing, ${candidateName}! Go right ahead, I'm listening to your thoughts.`;
      displayMarkdown = `**Interviewer**: *[Interruption acknowledged]* Sure thing, ${candidateName}! Go right ahead, I'm listening to your thoughts.`;
    } else if (turnsCount <= 1) {
      spokenReply = `Hello ${candidateName}, welcome! I'm your interviewer for the ${config?.targetRole || 'Software Engineering'} role today. Let's start naturally: could you briefly walk me through your engineering background and your core technical strengths?`;
      displayMarkdown = `### Welcome to your Mock Interview\n\nHello **${candidateName}**, welcome! I'm your interviewer for the **${config?.targetRole || 'Software Engineering'}** role at **${config?.targetCompany || 'our team'}** today.\n\nLet's start naturally: *Could you briefly walk me through your engineering background and your core technical strengths?*`;
    } else if (wordCount > 30) {
      spokenReply = `That's a very solid explanation. You clearly articulated the core intuition and the trade-offs involved. Now, how would you design this to handle sudden spikes in traffic or unexpected system failures?`;
      displayMarkdown = `**Interviewer Feedback**:\nThat's a very solid explanation! You clearly articulated the core intuition and the trade-offs involved.\n\n**Next Probe**:\n> *How would you design this to handle sudden spikes in traffic or unexpected system failures?*`;
    } else {
      spokenReply = `Thanks for sharing that. To take it one step deeper, could you give a concrete real-world example or discuss how you would structure the data model?`;
      displayMarkdown = `**Interviewer Follow-Up**:\nThanks for sharing that. To take it one step deeper:\n\n> *Could you give a concrete real-world example or discuss how you would structure the data model?*`;
    }

    return {
      spokenReply,
      displayMarkdown,
      emotionalTone: 'encouraging',
      suggestedPrompts: [
        'Can you give me a hint?',
        'Let me walk through an example',
        'Next question please'
      ],
      turnMetrics: {
        relevanceScore: wordCount > 25 ? 85 : 70,
        clarityScore: wordCount > 25 ? 80 : 65,
        confidenceLevel: wordCount > 35 ? 'High' : 'Moderate',
        keyStrengths: ['Communicated fundamental concepts directly'],
        improvementTip: 'Structure your explanation by stating the main principle first, followed by concrete examples.'
      },
      sessionProgress: {
        turnsCount,
        estimatedQuestionsCovered: Math.min(5, Math.ceil(turnsCount / 2)),
        readyForReport: turnsCount >= 6
      },
      source: 'fallback_assistant'
    };
  }

  if (conversationMode === 'doubt-solving') {
    return {
      spokenReply: `That's a fantastic doubt. In computer science, think of it like an organized library: indexing allows instant lookups without scanning every single shelf. Would you like to see a quick code snippet or another analogy?`,
      displayMarkdown: `### Concept Explanation\n\nThat's a fantastic doubt! In computer systems, the fundamental principle is trading off space for time efficiency.\n\n- **Analogy**: Like a book index or library catalog, pre-computed pointers let you jump straight to target data.\n- **Key Takeaway**: Lookups drop from $O(N)$ linear scans to $O(\\log N)$ or amortized $O(1)$.`,
      emotionalTone: 'explanatory',
      suggestedPrompts: [
        'Show me a code snippet',
        'Explain it more simply',
        'Ask me a practice question'
      ],
      turnMetrics: {
        relevanceScore: 90,
        clarityScore: 85,
        confidenceLevel: 'High',
        keyStrengths: ['Great curiosity and relevant question'],
        improvementTip: 'Connecting theoretical concepts to hardware memory cache hierarchy helps impress interviewers.'
      },
      sessionProgress: {
        turnsCount,
        estimatedQuestionsCovered: 1,
        readyForReport: false
      },
      source: 'fallback_assistant'
    };
  }

  // conversation-practice
  return {
    spokenReply: `That was a very clear delivery. You maintained confident pacing. To make it even more impactful, remember to emphasize the tangible outcome of your project or experience. What was the end result?`,
    displayMarkdown: `### Roleplay Feedback\n\nThat was a very clear delivery! You maintained confident pacing.\n\n**Communication Tip**:\n- *Anchor with Metrics*: Try closing your introduction or project story with a concrete outcome (e.g. "reduced latency by 40%" or "used by 200+ students").`,
    emotionalTone: 'encouraging',
    suggestedPrompts: [
      'Let me rephrase with metrics',
      'How does my tone sound?',
      'Give me another practice scenario'
    ],
    turnMetrics: {
      relevanceScore: 85,
      clarityScore: 80,
      confidenceLevel: 'Moderate',
      keyStrengths: ['Composed pacing and natural conversational tone'],
      improvementTip: 'Always finish behavioral statements with the tangible result (STAR framework).'
    },
    sessionProgress: {
      turnsCount,
      estimatedQuestionsCovered: 1,
      readyForReport: false
    },
    source: 'fallback_assistant'
  };
}
