import {
  CandidateInterviewInput,
  JobInterviewInput,
  InterviewQuestionItem,
  InterviewQuestionSet,
  InterviewQuestionCategory,
  InterviewDifficulty
} from '../types';

/**
 * Generates role- and candidate-tailored interview questions across 5 core domains:
 * 1. Python
 * 2. SQL
 * 3. Machine Learning
 * 4. Data Structures & Algorithms (DSA)
 * 5. HR / Behavioral
 *
 * Fully decoupled architecture ready for future Gemini integration.
 */
export function generateInterviewQuestions(
  candidate: CandidateInterviewInput,
  job: JobInterviewInput,
  isDemo: boolean = true
): InterviewQuestionSet {
  const company = job.targetCompany?.trim() || 'Tech Enterprise';
  const role = job.targetRole?.trim() || 'Software Development Engineer';
  const candidateSkills = candidate.skills || [];
  const projects = candidate.projects || [];
  const primaryProject = projects[0]?.title || 'Cloud-based Web Application';

  const questions: InterviewQuestionItem[] = [
    // --- 1. Python Category ---
    {
      id: 'q-py-1',
      category: 'Python',
      difficulty: 'Medium',
      question: `In Python, explain the difference between deepcopy, shallow copy, and assignment. How does Python's memory management and GIL affect concurrent CPU-bound tasks in a ${role} backend?`,
      whyTheyAskThis: `Interviewers at ${company} evaluate whether you understand reference mutation bugs, object mutability, and the concurrency tradeoffs of Python's Global Interpreter Lock (GIL).`,
      sampleAnswer: `1. Assignment (\`b = a\`) copies the reference. Mutating \`b\` mutates \`a\` directly.\n2. Shallow Copy (\`copy.copy(a)\`) creates a new container object, but populates it with references to the child objects contained in the original. If a nested list is modified, both copies reflect the change.\n3. Deep Copy (\`copy.deepcopy(a)\`) recursively creates new copies of all nested compound objects.\n4. Concurrency & GIL: The GIL allows only one native thread to execute Python bytecode at once. For CPU-bound tasks, multithreading does not achieve true parallelism; instead, use \`multiprocessing\` or \`ProcessPoolExecutor\` to spawn separate processes with independent memory spaces. For I/O-bound tasks, \`asyncio\` or \`threading\` is optimal.`,
      keyConcepts: ['GIL (Global Interpreter Lock)', 'Multiprocessing vs Threading', 'Mutable vs Immutable Types', 'Reference Counting'],
      practiceTips: 'Write a quick snippet creating a nested dict, modify a nested value after copy.copy(), and observe the mutation behavior.',
      roleRelevance: `Crucial for writing production backend microservices and ETL scripts at ${company}.`,
      exampleFollowUp: 'How would you share state between multiple worker processes in Python?'
    },
    {
      id: 'q-py-2',
      category: 'Python',
      difficulty: 'Easy',
      question: `What are Python generators and iterators? How does using the \`yield\` keyword reduce memory consumption when processing large log files or streaming data?`,
      whyTheyAskThis: `Tests your ability to write memory-efficient code for data ingestion and high-throughput stream processing.`,
      sampleAnswer: `An iterator is an object implementing \`__iter__()\` and \`__next__()\`. A generator is a function that produces a sequence of values lazily using \`yield\` instead of loading the entire list into RAM with \`return\`.\n\nWhen processing a 10GB log file:\n- Standard \`readlines()\` loads all 10GB into memory, causing an Out-Of-Memory (OOM) crash.\n- A generator iterates line-by-line (\`for line in open(file):\`), keeping only one line in memory at any given time (O(1) memory footprint).`,
      keyConcepts: ['yield', 'Lazy Evaluation', 'Memory Efficiency', '__iter__ and __next__'],
      practiceTips: 'Implement a generator function that filters error lines from a stream of server logs.',
      roleRelevance: 'Essential for stream parsing and memory-constrained microservice environments.',
      exampleFollowUp: 'What is the difference between a generator function and a generator expression?'
    },
    {
      id: 'q-py-3',
      category: 'Python',
      difficulty: 'Hard',
      question: `How do Python decorators work under the hood? Write a decorator that measures function execution time and retries on transient exceptions up to 3 times with exponential backoff.`,
      whyTheyAskThis: `Examines higher-order functions, closures, \`functools.wraps\`, and production-grade resilient API client patterns.`,
      sampleAnswer: `A decorator is a callable that takes a function as an argument and returns a wrapped replacement function using closures.\n\nKey implementation details:\n1. Use \`@functools.wraps(func)\` to preserve docstrings and function name metadata.\n2. In the wrapper, use a loop: \`for attempt in range(max_retries):\` with \`time.sleep(base_delay * (2 ** attempt))\`.\n3. Re-raise the exception if the final attempt fails.`,
      keyConcepts: ['Higher-Order Functions', 'Closures', 'functools.wraps', 'Exponential Backoff'],
      practiceTips: 'Always remember to use *args and **kwargs in your wrapper signature to accept any function parameters.',
      roleRelevance: `Heavily tested in ${company}'s senior and graduate software engineer screening interviews.`,
      exampleFollowUp: 'How do you create a decorator that takes custom arguments like `@retry(max_attempts=5)`?'
    },

    // --- 2. SQL Category ---
    {
      id: 'q-sql-1',
      category: 'SQL',
      difficulty: 'Medium',
      question: `Explain the difference between \`ROW_NUMBER()\`, \`RANK()\`, and \`DENSE_RANK()\` in SQL window functions. Write a query to find the 2nd highest salary in each department.`,
      whyTheyAskThis: `Window functions are among the most frequently asked technical screening topics at tier-1 tech firms like ${company}.`,
      sampleAnswer: `1. \`ROW_NUMBER()\` assigns unique consecutive integers (1, 2, 3, 4) regardless of ties.\n2. \`RANK()\` assigns identical ranks to ties and skips subsequent numbers (1, 2, 2, 4).\n3. \`DENSE_RANK()\` assigns identical ranks to ties without skipping numbers (1, 2, 2, 3).\n\nQuery Example:\n\`\`\`sql\nWITH RankedSalaries AS (\n  SELECT \n    department_id, \n    employee_name, \n    salary,\n    DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) as rank_num\n  FROM employees\n)\nSELECT department_id, employee_name, salary\nFROM RankedSalaries\nWHERE rank_num = 2;\n\`\`\``,
      keyConcepts: ['DENSE_RANK()', 'PARTITION BY', 'Common Table Expressions (CTE)', 'Analytical Queries'],
      practiceTips: 'Always explain why DENSE_RANK is preferred over RANK when ties exist (to avoid missing the 2nd distinct salary).',
      roleRelevance: `Directly applicable to relational database analytics, reporting, and backend data services.`,
      exampleFollowUp: 'What happens if a department has only 1 employee? How would you handle null or missing ranks?'
    },
    {
      id: 'q-sql-2',
      category: 'SQL',
      difficulty: 'Hard',
      question: `How does B-Tree indexing work in relational databases (PostgreSQL/MySQL)? Why might a query with \`WHERE column LIKE '%keyword'\` or \`WHERE UPPER(email) = '...' \` fail to use an index?`,
      whyTheyAskThis: `Assesses your depth in query optimization, storage internals, and knowing when full-table scans occur in production.`,
      sampleAnswer: `B-Trees store indexed keys in a sorted, balanced tree structure allowing O(log N) lookups, range scans, and index seek operations.\n\nWhy index is bypassed:\n1. Leading Wildcards (\`%keyword\`): B-Trees rely on left-to-right prefix matching. A leading wildcard makes the sort order useless, forcing a sequential table scan (O(N)). (Solution: Trigram index / GIN index in Postgres).\n2. Unindexed Functions (\`UPPER(email)\`): Applying a function transforms the value at runtime. Standard B-Trees index the raw column, not the computed result. (Solution: Create an expression/functional index: \`CREATE INDEX idx_lower_email ON users(LOWER(email))\`).`,
      keyConcepts: ['B-Tree Indexing', 'Full Table Scan vs Index Seek', 'Functional Indexes', 'SARGable Queries'],
      practiceTips: 'Use `EXPLAIN ANALYZE` to inspect query execution plans and index usage in PostgreSQL.',
      roleRelevance: `Essential for ${role} positions maintaining low p99 database query latencies.`,
      exampleFollowUp: 'What is a Composite Index, and how does the Leftmost Prefix Rule govern query execution?'
    },
    {
      id: 'q-sql-3',
      category: 'SQL',
      difficulty: 'Easy',
      question: `What are ACID properties in Database Management Systems? Provide a concrete banking transaction example illustrating why Atomicity and Isolation are necessary.`,
      whyTheyAskThis: `Fundamental database theory asked in almost every campus placement screening round.`,
      sampleAnswer: `ACID stands for:\n- **Atomicity**: All operations in a transaction succeed or all roll back (All-or-Nothing). Example: Debiting $100 from Account A and crediting $100 to Account B must be atomic—if the system crashes mid-transfer, Account A is not debited without B receiving funds.\n- **Consistency**: The database moves from one valid state to another, enforcing constraints (foreign keys, balance >= 0).\n- **Isolation**: Concurrent transactions execute without interfering with one another (preventing Dirty Reads, Non-repeatable reads).\n- **Durability**: Once committed, changes survive system crashes and power failures.`,
      keyConcepts: ['ACID', 'Transaction Isolation Levels', 'Write-Ahead Logging (WAL)', 'Rollback'],
      practiceTips: 'Be ready to define the 4 Isolation Levels: Read Uncommitted, Read Committed, Repeatable Read, and Serializable.',
      roleRelevance: 'Core CS fundamental expected of all entry-level and software engineering candidates.',
      exampleFollowUp: 'What is a Phantom Read, and which isolation level prevents it?'
    },

    // --- 3. Machine Learning Category ---
    {
      id: 'q-ml-1',
      category: 'Machine Learning',
      difficulty: 'Medium',
      question: `What is the Bias-Variance tradeoff? How do techniques like L1/L2 regularization, dropout, and ensemble methods help prevent overfitting?`,
      whyTheyAskThis: `Evaluates fundamental statistical machine learning principles and model diagnostic intuition.`,
      sampleAnswer: `1. **Bias**: Error due to overly simplistic assumptions (Underfitting). The model fails to capture underlying patterns.\n2. **Variance**: Error due to sensitivity to small fluctuations/noise in training data (Overfitting). The model memorizes training samples but generalizes poorly.\n\nRemedies:\n- **L1 Regularization (Lasso)**: Adds absolute penalty term (|w|), driving irrelevant weights to exact zero (feature selection).\n- **L2 Regularization (Ridge)**: Adds squared penalty term (w^2), shrinking weights evenly.\n- **Dropout**: Randomly deactivates neurons during forward pass in neural nets, preventing co-adaptation.\n- **Ensembling (Random Forests / XGBoost)**: Averaging multiple uncorrelated high-variance models drastically reduces total variance.`,
      keyConcepts: ['Bias vs Variance', 'L1 (Lasso) vs L2 (Ridge)', 'Dropout', 'Generalization'],
      practiceTips: 'Draw the classic U-shaped Total Error vs Model Complexity curve to anchor your conceptual explanation.',
      roleRelevance: `Fundamental for applied ML, data science, and predictive software roles at ${company}.`,
      exampleFollowUp: 'How do you detect overfitting using cross-validation learning curves?'
    },
    {
      id: 'q-ml-2',
      category: 'Machine Learning',
      difficulty: 'Medium',
      question: `Why is Accuracy an insufficient metric for imbalanced datasets (e.g. Fraud Detection or Medical Diagnostics)? Explain Precision, Recall, F1-Score, and ROC-AUC.`,
      whyTheyAskThis: `Tests real-world metric selection and knowing how false positives vs false negatives impact business objectives.`,
      sampleAnswer: `If 99% of transactions are legitimate and 1% are fraudulent, a naive classifier predicting "Legitimate" for all transactions yields 99% accuracy but fails 100% of fraud cases.\n\nKey Metrics:\n- **Precision** (TP / (TP + FP)): Of all predicted positives, how many were correct? (Critical when False Positives are expensive, e.g. Spam filter).\n- **Recall / Sensitivity** (TP / (TP + FN)): Of all actual positives, how many did we catch? (Critical when False Negatives are fatal, e.g. Cancer detection, Fraud).\n- **F1-Score**: Harmonic mean of Precision and Recall (balances both metrics).\n- **ROC-AUC**: Evaluates classifier ranking ability across all decision thresholds.`,
      keyConcepts: ['Precision vs Recall', 'F1-Score', 'Confusion Matrix', 'Class Imbalance'],
      practiceTips: 'State why Harmonic mean is used for F1 instead of Arithmetic mean (penalizes extreme values heavily).',
      roleRelevance: `Crucial for evaluating production models at scale.`,
      exampleFollowUp: 'How does SMOTE (Synthetic Minority Over-sampling Technique) work?'
    },
    {
      id: 'q-ml-3',
      category: 'Machine Learning',
      difficulty: 'Hard',
      question: `Explain how the Self-Attention mechanism works in Transformer architectures. Why does Attention scale quadratic O(N^2) with sequence length?`,
      whyTheyAskThis: `Modern LLM and NLP question frequently asked in AI engineering and modern ML placement rounds.`,
      sampleAnswer: `Self-Attention calculates relationships between all tokens in an input sequence:\n1. Each token embedding is projected into Query (Q), Key (K), and Value (V) vectors.\n2. Attention weights are computed via scaled dot-product: \`Attention(Q, K, V) = softmax((Q * K^T) / sqrt(d_k)) * V\`.\n3. Quadratic Complexity: Multiplying the Query matrix (N x d) by transposed Key matrix (d x N) produces an N x N attention matrix. For every token, we compute attention scores against all N other tokens, leading to O(N^2) computation and memory cost with respect to context length N.`,
      keyConcepts: ['Transformers', 'Query-Key-Value', 'Scaled Dot-Product', 'O(N^2) Context Window'],
      practiceTips: 'Explain why dividing by sqrt(d_k) is necessary (prevents dot-product growth from pushing softmax into vanishing gradient regions).',
      roleRelevance: `Directly relevant for modern GenAI, LLM integration, and NLP roles at ${company}.`,
      exampleFollowUp: 'How do FlashAttention or linear attention approximations mitigate this quadratic scaling?'
    },

    // --- 4. Data Structures & Algorithms Category ---
    {
      id: 'q-dsa-1',
      category: 'Data Structures & Algorithms',
      difficulty: 'Medium',
      question: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`. How do you optimize from O(N^2) brute force to O(N) time and O(N) space?`,
      whyTheyAskThis: `Classic Two-Sum problem used as an initial screening benchmark to test hash map lookup fundamentals.`,
      sampleAnswer: `Algorithm:\n1. Initialize a hash map \`seen = {}\` mapping value -> index.\n2. Iterate through the array with index \`i\` and value \`num\`.\n3. Compute \`complement = target - num\`.\n4. Check if \`complement\` exists in \`seen\`. If yes, return \`[seen[complement], i]\`.\n5. Otherwise, store \`seen[num] = i\`.\n\nComplexity:\n- Time: O(N) — single pass through the array with average O(1) hash map lookups.\n- Space: O(N) — storing at most N elements in the hash map.`,
      keyConcepts: ['Hash Map', 'Complement Lookup', 'O(N) Time Complexity', 'Tradeoffs'],
      practiceTips: 'Always clarify if the array is sorted (if sorted, Two-Pointer approach achieves O(1) space).',
      roleRelevance: `Foundational coding interview question across all software companies.`,
      exampleFollowUp: 'What if the input contains duplicates or cannot be modified?'
    },
    {
      id: 'q-dsa-2',
      category: 'Data Structures & Algorithms',
      difficulty: 'Hard',
      question: `How would you detect and find the starting node of a cycle in a Singly Linked List using Floyd's Tortoise and Hare algorithm? Prove why the mathematical distance relationship holds.`,
      whyTheyAskThis: `Tests pointer manipulation, two-pointer synchronization, and mathematical proof articulation under interview conditions.`,
      sampleAnswer: `Algorithm:\n1. Detection: Use two pointers: \`slow\` (moves 1 step) and \`fast\` (moves 2 steps). If they meet, a cycle exists.\n2. Finding Cycle Start: Once they collide, reset \`slow\` to the list \`head\` while keeping \`fast\` at the intersection point. Advance both pointers 1 step at a time. The node where they meet is the exact start of the cycle.\n\nMathematical Proof:\n- Let L1 = distance from head to cycle start.\n- Let L2 = distance from cycle start to collision point.\n- Let C = cycle length.\n- Fast pointer traveled: L1 + L2 + n*C\n- Slow pointer traveled: L1 + L2\n- Since Fast travels at 2x speed: 2*(L1 + L2) = L1 + L2 + n*C => L1 = n*C - L2.\n- Hence, moving L1 steps from head and L1 steps from the collision point lands simultaneously at the cycle entry node!`,
      keyConcepts: ['Floyd’s Cycle Finding', 'Two Pointers', 'O(1) Auxiliary Space', 'Linked List Traversal'],
      practiceTips: 'Draw the linked list diagram on the whiteboard with L1, L2, and C clearly marked.',
      roleRelevance: `Classic interview problem at ${company} evaluating mathematical rigor and edge-case handling.`,
      exampleFollowUp: 'How would you find the total length of the cycle once detected?'
    },
    {
      id: 'q-dsa-3',
      category: 'Data Structures & Algorithms',
      difficulty: 'Medium',
      question: `Explain the difference between Breadth-First Search (BFS) and Depth-First Search (DFS) on graphs. When is BFS guaranteed to find the shortest path, and what are the space complexity implications?`,
      whyTheyAskThis: `Graph traversal is tested in over 70% of engineering campus placement coding rounds.`,
      sampleAnswer: `1. **BFS (Breadth-First Search)**:\n- Explores nodes level-by-level using a **Queue (FIFO)**.\n- **Shortest Path**: In unweighted graphs (or graphs with uniform edge weights), BFS is *guaranteed* to find the shortest path from source to target.\n- Space: O(V) to store queue vertices, which can be wide (e.g. O(B^D) in tree with branching factor B).\n\n2. **DFS (Depth-First Search)**:\n- Explores as deep as possible along each branch before backtracking using a **Stack (LIFO)** or recursion.\n- Ideal for topological sorting, cycle detection, and maze backtracking.\n- Space: O(H) where H is maximum recursion tree depth.`,
      keyConcepts: ['BFS vs DFS', 'Queue vs Stack', 'Shortest Path in Unweighted Graph', 'Visited Set'],
      practiceTips: 'Always maintain a `visited` set to prevent infinite loops in cyclic graphs.',
      roleRelevance: `Core question in DSA rounds for ${role}.`,
      exampleFollowUp: 'Which algorithm would you use for finding the shortest path in a graph with non-uniform positive edge weights? (Dijkstra)'
    },

    // --- 5. HR / Behavioral Category ---
    {
      id: 'q-hr-1',
      category: 'HR / Behavioral',
      difficulty: 'Medium',
      question: `Tell me about a time when you encountered a major technical roadblock or bug in a project like "${primaryProject}". How did you identify the root cause and deliver the solution?`,
      whyTheyAskThis: `Hiring managers at ${company} use the STAR method (Situation, Task, Action, Result) to evaluate resilience, debugging methodology, and ownership under pressure.`,
      sampleAnswer: `Structured STAR Framework:\n- **Situation**: While building ${primaryProject}, our system experienced severe latency spikes and intermittent connection timeouts during concurrent user testing.\n- **Task**: As the lead developer, my objective was to identify the root bottleneck and bring response times under 200ms without exceeding our memory budget.\n- **Action**: I configured profiling tools and inspected database query logs. I identified that an unindexed foreign key join was causing full table scans, coupled with redundant API calls in a loop. I implemented Redis caching for static lookups, created composite database indexes, and batch-fetched queries.\n- **Result**: Reduced average latency by 68% (from 850ms to 180ms) and successfully sustained 500+ simulated concurrent users with zero timeout errors.`,
      keyConcepts: ['STAR Method', 'Root Cause Analysis', 'Quantified Metrics', 'Ownership'],
      practiceTips: 'Always structure your answer clearly: Situation (15%), Task (15%), Action (50%), Result (20%). Focus heavily on your specific individual actions.',
      roleRelevance: `Universal behavioral question for all campus and entry-level placement rounds.`,
      exampleFollowUp: 'What would you do differently if you were to architect that system from scratch today?'
    },
    {
      id: 'q-hr-2',
      category: 'HR / Behavioral',
      difficulty: 'Medium',
      question: `Why do you want to join ${company}, and how does this ${role} position align with your short-term and long-term career aspirations?`,
      whyTheyAskThis: `Assesses genuine motivation, company research, cultural alignment, and career intentionality beyond just seeking any job.`,
      sampleAnswer: `Key Answer Structure:\n1. **Company Specifics**: Mention ${company}'s engineering culture, scale, or a specific product/engineering initiative you admire (e.g. high-availability systems, developer tools, or AI integration).\n2. **Role Fit**: Highlight how the tech stack and challenges in this ${role} role build upon your practical foundation in ${candidateSkills.slice(0, 3).join(', ') || 'software development'}.\n3. **Growth Trajectory**: In the short term, focus on becoming a high-velocity, reliable contributor who ships clean, tested production code. Long term, aspire to take ownership of complex architectural modules and mentor junior engineers.`,
      keyConcepts: ['Company Mission Fit', 'Culture Alignment', 'Career Trajectory', 'Value Contribution'],
      practiceTips: 'Never give generic answers like "It is a reputed MNC with good compensation". Cite specific engineering challenges unique to the company.',
      roleRelevance: 'Standard question in HR and Managerial placement rounds.',
      exampleFollowUp: 'Where do you see yourself in 3 years within our engineering organization?'
    },
    {
      id: 'q-hr-3',
      category: 'HR / Behavioral',
      difficulty: 'Easy',
      question: `Describe a situation where you had a disagreement with a team member or peer regarding a technical design choice. How did you resolve it?`,
      whyTheyAskThis: `Evaluates communication skills, emotional intelligence, data-driven decision making, and team collaboration.`,
      sampleAnswer: `Structured Approach:\n- Emphasize that disagreements are natural and healthy for engineering excellence.\n- Explain how you removed personal ego and anchored the discussion around concrete data, benchmarks, and project constraints (e.g. latency, maintenance cost, delivery deadlines).\n- Describe running a quick prototype or A/B benchmark to objectively compare the two approaches.\n- Highlight the mutual agreement and commitment to the final decision ("Disagree and Commit").`,
      keyConcepts: ['Conflict Resolution', 'Data-Driven Consensus', 'Disagree and Commit', 'Active Listening'],
      practiceTips: 'Avoid framing the other person as incompetent. Focus on how differing perspectives produced a stronger technical outcome.',
      roleRelevance: 'Critical for evaluating team dynamics and collaborative mindset.',
      exampleFollowUp: 'What if your manager insists on an approach you believe is technically flawed?'
    }
  ];

  return {
    id: `interview-set-${Date.now()}`,
    targetCompany: company,
    targetRole: role,
    isDemoPreview: isDemo,
    generatedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    questions
  };
}
