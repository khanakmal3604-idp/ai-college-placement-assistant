import { PracticeQuestion, PracticeSubjectId } from '../types/practice';

export const PRACTICE_SUBJECTS_METADATA: {
  id: PracticeSubjectId;
  name: string;
  shortDesc: string;
  iconName: string;
  topics: string[];
}[] = [
  {
    id: 'quant',
    name: 'Quantitative Aptitude',
    shortDesc: 'Percentages, Profit & Loss, Time & Work, Speed & Distance, Probability, P&C',
    iconName: 'Calculator',
    topics: [
      'Percentages',
      'Ratios and Proportions',
      'Averages',
      'Profit and Loss',
      'Simple and Compound Interest',
      'Time and Work',
      'Pipes and Cisterns',
      'Time, Speed and Distance',
      'Number Systems',
      'HCF and LCM',
      'Mixtures and Alligation',
      'Probability',
      'Permutations and Combinations',
      'Problems on Ages',
      'Progressions',
      'Mensuration',
      'Data Interpretation'
    ]
  },
  {
    id: 'logical',
    name: 'Logical Reasoning',
    shortDesc: 'Series, Coding-Decoding, Blood Relations, Directions, Seating, Syllogisms',
    iconName: 'Brain',
    topics: [
      'Number and Letter Series',
      'Coding-Decoding',
      'Blood Relations',
      'Directions',
      'Ranking and Ordering',
      'Seating Arrangements',
      'Syllogisms',
      'Analogies',
      'Statement and Conclusion',
      'Clocks and Calendars',
      'Puzzles',
      'Venn Diagrams',
      'Logical Deductions'
    ]
  },
  {
    id: 'verbal',
    name: 'Verbal Ability',
    shortDesc: 'Grammar, Vocabulary, Sentence Correction, Para Jumbles, Reading Comprehension',
    iconName: 'BookOpen',
    topics: [
      'Grammar',
      'Vocabulary',
      'Synonyms and Antonyms',
      'Sentence Correction',
      'Error Spotting',
      'Fill in the Blanks',
      'Para Jumbles',
      'Reading Comprehension',
      'Sentence Completion'
    ]
  },
  {
    id: 'programming',
    name: 'Programming (Python, Java, C)',
    shortDesc: 'Syntax, Loops, Functions, Arrays, Recursion, OOPs, Data Structures & Algorithms',
    iconName: 'Code2',
    topics: [
      'Variables, Data Types and Operators',
      'Conditions and Loops',
      'Functions and Recursion',
      'Arrays and Strings',
      'Searching and Sorting',
      'Data Structures',
      'Basic Algorithms',
      'Object-Oriented Programming'
    ]
  },
  {
    id: 'sql',
    name: 'SQL & Database Queries',
    shortDesc: 'Queries, Aggregations, Joins, Subqueries, Window Functions & Grouping',
    iconName: 'Database',
    topics: [
      'Basic SELECT and Filtering',
      'Aggregations and GROUP BY',
      'SQL Joins',
      'Subqueries & Nested Queries',
      'Window Functions and Ranking',
      'Table Constraints and Schema'
    ]
  }
];

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  // =========================================================================
  // QUANTITATIVE APTITUDE
  // =========================================================================
  {
    id: 'q-quant-1',
    subjectId: 'quant',
    subjectTitle: 'Quantitative Aptitude',
    topic: 'Percentages',
    difficulty: 'Easy',
    questionType: 'multiple_choice',
    questionText: 'If the price of a commodity increases by 25%, by what percentage must a household reduce its consumption so that the total expenditure remains unchanged?',
    options: [
      { id: 'opt-a', text: '15%' },
      { id: 'opt-b', text: '20%' },
      { id: 'opt-c', text: '25%' },
      { id: 'opt-d', text: '33.33%' }
    ],
    correctAnswer: 'opt-b',
    relevantFormula: 'Reduction in consumption = [R / (100 + R)] * 100%',
    hint: 'Use the standard percentage change formula: if price increases by R%, consumption reduction is R / (100 + R) * 100.',
    explanation: 'Let initial price = 100, consumption = 100. Expenditure = 10,000. New price = 125. To keep expenditure 10,000, new consumption = 10,000 / 125 = 80. Reduction = 100 - 80 = 20%.',
    stepByStepSolution: [
      'Formula: Reduction % = [r / (100 + r)] * 100',
      'Here r = 25',
      'Reduction % = [25 / (100 + 25)] * 100 = (25 / 125) * 100 = (1/5) * 100 = 20%'
    ],
    tags: ['Percentages', 'Expenditure', 'Campus Aptitude'],
    companyTag: 'TCS NQT / Infosys'
  },
  {
    id: 'q-quant-2',
    subjectId: 'quant',
    subjectTitle: 'Quantitative Aptitude',
    topic: 'Time and Work',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'A can complete a piece of work in 12 days and B can complete the same work in 18 days. If they work together for 4 days and then A leaves, in how many more days will B finish the remaining work?',
    options: [
      { id: 'opt-a', text: '6 days' },
      { id: 'opt-b', text: '8 days' },
      { id: 'opt-c', text: '9 days' },
      { id: 'opt-d', text: '10 days' }
    ],
    correctAnswer: 'opt-b',
    hint: 'Find the total work using the LCM of 12 and 18, then find daily efficiencies of A and B.',
    explanation: 'Total work = LCM(12, 18) = 36 units. Rate of A = 36/12 = 3 units/day. Rate of B = 36/18 = 2 units/day. In 4 days together, work done = 4 * (3 + 2) = 20 units. Remaining work = 36 - 20 = 16 units. Time taken by B = 16 / 2 = 8 days.',
    stepByStepSolution: [
      'Assume Total Work = LCM(12, 18) = 36 units',
      "A's daily work = 36 / 12 = 3 units/day",
      "B's daily work = 36 / 18 = 2 units/day",
      'Combined work in 4 days = 4 * (3 + 2) = 20 units',
      'Remaining work = 36 - 20 = 16 units',
      'Days for B alone = 16 / 2 = 8 days'
    ],
    tags: ['Time & Work', 'LCM Method', 'Wipro Elite'],
    companyTag: 'Cognizant / Wipro'
  },
  {
    id: 'q-quant-3',
    subjectId: 'quant',
    subjectTitle: 'Quantitative Aptitude',
    topic: 'Time, Speed and Distance',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'A train 180 meters long moving at 72 km/h crosses a platform in 20 seconds. What is the length of the platform?',
    options: [
      { id: 'opt-a', text: '200 meters' },
      { id: 'opt-b', text: '220 meters' },
      { id: 'opt-c', text: '240 meters' },
      { id: 'opt-d', text: '260 meters' }
    ],
    correctAnswer: 'opt-b',
    relevantFormula: 'Speed in m/s = Speed in km/h * (5 / 18); Total Distance = Train Length + Platform Length',
    hint: 'First convert speed 72 km/h into meters/second by multiplying with 5/18.',
    explanation: 'Speed in m/s = 72 * (5/18) = 20 m/s. Total distance crossed in 20 seconds = 20 m/s * 20 s = 400 m. Since distance = length of train + length of platform, 180 + Platform = 400 => Platform = 400 - 180 = 220 m.',
    tags: ['Speed & Distance', 'Trains', 'Accenture'],
    companyTag: 'Accenture / Capgemini'
  },
  {
    id: 'q-quant-4',
    subjectId: 'quant',
    subjectTitle: 'Quantitative Aptitude',
    topic: 'Probability',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'Two dice are rolled simultaneously. What is the probability that the sum of the numbers appearing on both dice is a prime number?',
    options: [
      { id: 'opt-a', text: '5/12' },
      { id: 'opt-b', text: '7/18' },
      { id: 'opt-c', text: '1/2' },
      { id: 'opt-d', text: '13/36' }
    ],
    correctAnswer: 'opt-a',
    hint: 'Possible sums range from 2 to 12. List primes in this range: 2, 3, 5, 7, 11.',
    explanation: 'Total outcomes = 6 * 6 = 36. Prime sums possible: 2, 3, 5, 7, 11.\nSum 2: (1,1) -> 1\nSum 3: (1,2), (2,1) -> 2\nSum 5: (1,4), (2,3), (3,2), (4,1) -> 4\nSum 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) -> 6\nSum 11: (5,6), (6,5) -> 2\nTotal favorable outcomes = 1 + 2 + 4 + 6 + 2 = 15.\nProbability = 15 / 36 = 5 / 12.',
    tags: ['Probability', 'Combinatorics', 'AMCAT'],
    companyTag: 'Mindtree / Persistent'
  },
  {
    id: 'q-quant-5',
    subjectId: 'quant',
    subjectTitle: 'Quantitative Aptitude',
    topic: 'Profit and Loss',
    difficulty: 'Easy',
    questionType: 'multiple_choice',
    questionText: 'An article is sold for ₹840 at a gain of 20%. What was the cost price of the article?',
    options: [
      { id: 'opt-a', text: '₹680' },
      { id: 'opt-b', text: '₹700' },
      { id: 'opt-c', text: '₹720' },
      { id: 'opt-d', text: '₹750' }
    ],
    correctAnswer: 'opt-b',
    relevantFormula: 'CP = [SP * 100] / (100 + Profit %)',
    hint: 'Selling price is 120% of Cost price.',
    explanation: 'Selling Price = 1.20 * CP => 840 = 1.20 * CP => CP = 840 / 1.20 = ₹700.',
    tags: ['Profit & Loss', 'Basic Arithmetic']
  },
  {
    id: 'q-quant-6',
    subjectId: 'quant',
    subjectTitle: 'Quantitative Aptitude',
    topic: 'Permutations and Combinations',
    difficulty: 'Hard',
    questionType: 'multiple_choice',
    questionText: 'In how many different ways can the letters of the word "ENGINEERING" be arranged so that the 3 E\'s always come together?',
    options: [
      { id: 'opt-a', text: '30,240' },
      { id: 'opt-b', text: '15,120' },
      { id: 'opt-c', text: '10,080' },
      { id: 'opt-d', text: '20,160' }
    ],
    correctAnswer: 'opt-b',
    hint: 'Treat the 3 E\'s as one single block (EEE). Count total elements and divide by repetitions of N and G.',
    explanation: 'Total letters = 11: E:3, N:3, G:2, I:2, R:1.\nTreat (EEE) as 1 super-letter. Now we have: (EEE), N, N, N, G, G, I, I, R -> Total 9 items.\nRepetitions among these 9 items: 3 N\'s, 2 G\'s, 2 I\'s.\nWays to arrange 9 items = 9! / (3! * 2! * 2!) = 362,880 / (6 * 2 * 2) = 362,880 / 24 = 15,120.\nSince all 3 E\'s are identical, internal arrangement of (EEE) is 3!/3! = 1.\nTotal ways = 15,120.',
    tags: ['Permutations', 'Arrangements', 'Product Companies']
  },

  // =========================================================================
  // LOGICAL REASONING
  // =========================================================================
  {
    id: 'q-log-1',
    subjectId: 'logical',
    subjectTitle: 'Logical Reasoning',
    topic: 'Coding-Decoding',
    difficulty: 'Easy',
    questionType: 'multiple_choice',
    questionText: 'In a certain code language, "SYSTEM" is coded as "SYSMET" and "NEARER" is coded as "AENRER". How will "FRACTION" be coded in that same language?',
    options: [
      { id: 'opt-a', text: 'CARFNOIT' },
      { id: 'opt-b', text: 'CARFTION' },
      { id: 'opt-c', text: 'ARFCNOIT' },
      { id: 'opt-d', text: 'CRAFNOIT' }
    ],
    correctAnswer: 'opt-a',
    hint: 'Divide the word into two equal halves of 4 letters each and reverse each half.',
    explanation: 'SYSTEM has 6 letters: SYS and TEM. SYS reversed is SYS, TEM reversed is MET => SYSMET.\nFRACTION has 8 letters: First half FRAC, second half TION.\nReversing FRAC gives CARF.\nReversing TION gives NOIT.\nCombining both yields CARFNOIT.',
    tags: ['Coding-Decoding', 'Letter Patterns']
  },
  {
    id: 'q-log-2',
    subjectId: 'logical',
    subjectTitle: 'Logical Reasoning',
    topic: 'Blood Relations',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'Pointing to a photograph of a boy, Suresh said, "He is the only son of my mother\'s only daughter." How is Suresh related to that boy?',
    options: [
      { id: 'opt-a', text: 'Brother' },
      { id: 'opt-b', text: 'Father' },
      { id: 'opt-c', text: 'Maternal Uncle' },
      { id: 'opt-d', text: 'Grandfather' }
    ],
    correctAnswer: 'opt-c',
    hint: 'Deconstruct from inside out: "My mother\'s only daughter" is Suresh\'s sister.',
    explanation: 'Suresh\'s mother\'s only daughter = Suresh\'s sister.\nThe boy is the only son of Suresh\'s sister.\nTherefore, Suresh is the maternal uncle (mother\'s brother) of the boy.',
    tags: ['Blood Relations', 'Family Tree']
  },
  {
    id: 'q-log-3',
    subjectId: 'logical',
    subjectTitle: 'Logical Reasoning',
    topic: 'Number and Letter Series',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'Find the missing number in the sequence: 4, 18, 48, 100, 180, ?',
    options: [
      { id: 'opt-a', text: '252' },
      { id: 'opt-b', text: '294' },
      { id: 'opt-c', text: '312' },
      { id: 'opt-d', text: '324' }
    ],
    correctAnswer: 'opt-b',
    hint: 'Notice the relationship with cubes and squares: n^3 - n^2 or n^2 * (n-1).',
    explanation: 'Look at the pattern:\n2^3 - 2^2 = 8 - 4 = 4\n3^3 - 3^2 = 27 - 9 = 18\n4^3 - 4^2 = 64 - 16 = 48\n5^3 - 5^2 = 125 - 25 = 100\n6^3 - 6^2 = 216 - 36 = 180\nNext term is 7^3 - 7^2 = 343 - 49 = 294.',
    tags: ['Series', 'Pattern Recognition']
  },
  {
    id: 'q-log-4',
    subjectId: 'logical',
    subjectTitle: 'Logical Reasoning',
    topic: 'Syllogisms',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'Statements:\n1. All clouds are rain.\n2. No rain is water.\nConclusions:\nI. No cloud is water.\nII. Some rain is cloud.',
    options: [
      { id: 'opt-a', text: 'Only conclusion I follows' },
      { id: 'opt-b', text: 'Only conclusion II follows' },
      { id: 'opt-c', text: 'Neither I nor II follows' },
      { id: 'opt-d', text: 'Both I and II follow' }
    ],
    correctAnswer: 'opt-d',
    hint: 'Draw Venn diagrams: Clouds are entirely inside Rain. Rain has zero intersection with Water.',
    explanation: 'Since Cloud is a subset of Rain and Rain has no overlap with Water, Cloud cannot overlap with Water (Conclusion I is valid). Also, since All clouds are rain, Some rain must be clouds (Conclusion II is valid). Hence both follow.',
    tags: ['Syllogisms', 'Deductive Logic']
  },
  {
    id: 'q-log-5',
    subjectId: 'logical',
    subjectTitle: 'Logical Reasoning',
    topic: 'Directions',
    difficulty: 'Easy',
    questionType: 'multiple_choice',
    questionText: 'A man walks 6 km South, turns left and walks 8 km. How far and in what direction is he from his starting point?',
    options: [
      { id: 'opt-a', text: '10 km South-East' },
      { id: 'opt-b', text: '10 km North-East' },
      { id: 'opt-c', text: '14 km South-East' },
      { id: 'opt-d', text: '8 km South' }
    ],
    correctAnswer: 'opt-a',
    hint: 'Facing South, a left turn points East. Use Pythagoras theorem: sqrt(6^2 + 8^2).',
    explanation: 'From origin (0, 0), moving 6 km South brings him to (0, -6). Turning left points East, so 8 km East brings him to (8, -6). Distance = sqrt(6^2 + 8^2) = sqrt(36 + 64) = sqrt(100) = 10 km in the South-East direction.',
    tags: ['Directions', 'Geometry']
  },

  // =========================================================================
  // VERBAL ABILITY
  // =========================================================================
  {
    id: 'q-verb-1',
    subjectId: 'verbal',
    subjectTitle: 'Verbal Ability',
    topic: 'Sentence Correction',
    difficulty: 'Easy',
    questionType: 'multiple_choice',
    questionText: 'Identify the grammatically correct sentence:',
    options: [
      { id: 'opt-a', text: 'Neither the manager nor the employees was available for the meeting.' },
      { id: 'opt-b', text: 'Neither the manager nor the employees were available for the meeting.' },
      { id: 'opt-c', text: 'Neither the manager or the employees was available for the meeting.' },
      { id: 'opt-d', text: 'Neither of the employees were present.' }
    ],
    correctAnswer: 'opt-b',
    hint: 'When two subjects are joined by "neither... nor", the verb agrees with the closer subject ("employees").',
    explanation: 'Under subject-verb agreement rules with correlative conjunctions (neither... nor), the verb agrees in number with the noun closest to it. Here "employees" is plural, so the plural verb "were" is required.',
    tags: ['Grammar', 'Subject-Verb Agreement']
  },
  {
    id: 'q-verb-2',
    subjectId: 'verbal',
    subjectTitle: 'Verbal Ability',
    topic: 'Synonyms and Antonyms',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'Select the word that is most nearly OPPOSITE in meaning to the capitalized word: "EPHEMERAL"',
    options: [
      { id: 'opt-a', text: 'Transient' },
      { id: 'opt-b', text: 'Perpetual' },
      { id: 'opt-c', text: 'Fleeting' },
      { id: 'opt-d', text: 'Momentary' }
    ],
    correctAnswer: 'opt-b',
    hint: '"Ephemeral" means lasting for a very short time. You need an antonym meaning lasting forever.',
    explanation: 'Ephemeral means lasting a very short time (transient, fleeting). Its opposite is "Perpetual", which means everlasting or continuing indefinitely.',
    tags: ['Vocabulary', 'Antonyms']
  },
  {
    id: 'q-verb-3',
    subjectId: 'verbal',
    subjectTitle: 'Verbal Ability',
    topic: 'Error Spotting',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'Identify the part of the sentence containing an error: "[A] The committee had discussed / [B] about the proposal / [C] for two hours / [D] before reaching consensus."',
    options: [
      { id: 'opt-a', text: 'Part [A]' },
      { id: 'opt-b', text: 'Part [B]' },
      { id: 'opt-c', text: 'Part [C]' },
      { id: 'opt-d', text: 'Part [D]' }
    ],
    correctAnswer: 'opt-b',
    hint: 'The transitive verb "discuss" does not take the preposition "about".',
    explanation: '"Discuss" is a transitive verb that directly takes an object. Saying "discussed about the proposal" is redundant; it should simply be "discussed the proposal". Therefore, Part [B] contains the error.',
    tags: ['Error Spotting', 'Prepositions']
  },

  // =========================================================================
  // PROGRAMMING (PYTHON, JAVA, C)
  // =========================================================================
  {
    id: 'q-prog-1',
    subjectId: 'programming',
    subjectTitle: 'Programming (Python, Java, C)',
    topic: 'Arrays and Strings',
    difficulty: 'Easy',
    questionType: 'coding',
    language: 'python',
    questionText: 'Write a function `is_palindrome(s: str) -> bool` that takes an alphanumeric string, ignores case, and returns True if it reads the same backwards and forwards, or False otherwise.',
    codeSnippet: `def is_palindrome(s: str) -> bool:
    # Filter to lowercase alphanumeric characters
    cleaned = ''.join(ch.lower() for ch in s if ch.isalnum())
    return cleaned == cleaned[::-1]

# Example test
print(is_palindrome("A man, a plan, a canal: Panama")) # True
print(is_palindrome("race a car")) # False
`,
    sampleInput: '"A man, a plan, a canal: Panama"',
    sampleOutput: 'True',
    constraints: ['1 <= len(s) <= 2 * 10^5', 's consists only of printable ASCII characters'],
    correctAnswer: 'cleaned == cleaned[::-1]',
    hint: 'Filter non-alphanumeric characters with .isalnum(), convert to lower case, then check if s == s[::-1].',
    explanation: 'We sanitize the string by keeping only alphanumeric characters converted to lower case. Then compare the string with its reversed slice `[::-1]`. Two-pointer O(N) time and O(1) space is also optimal.',
    testCases: [
      { id: 'tc-1', input: '"A man, a plan, a canal: Panama"', expectedOutput: 'True' },
      { id: 'tc-2', input: '"race a car"', expectedOutput: 'False' },
      { id: 'tc-3', input: '" "', expectedOutput: 'True' }
    ],
    tags: ['Strings', 'Two Pointers', 'Python', 'LeetCode Easy']
  },
  {
    id: 'q-prog-2',
    subjectId: 'programming',
    subjectTitle: 'Programming (Python, Java, C)',
    topic: 'Arrays and Strings',
    difficulty: 'Easy',
    questionType: 'multiple_choice',
    questionText: 'What is the time complexity of searching for an element in an unsorted array of size N, and in a sorted array using Binary Search, respectively?',
    options: [
      { id: 'opt-a', text: 'O(1) and O(log N)' },
      { id: 'opt-b', text: 'O(N) and O(log N)' },
      { id: 'opt-c', text: 'O(log N) and O(N)' },
      { id: 'opt-d', text: 'O(N) and O(N)' }
    ],
    correctAnswer: 'opt-b',
    hint: 'Linear scan requires inspecting each element in worst case. Binary search divides search space by half.',
    explanation: 'An unsorted array requires checking each element sequentially in O(N) time. A sorted array allows Binary Search which cuts the search range in half each step, taking O(log N) time.',
    tags: ['Big-O', 'Algorithms', 'Searching']
  },
  {
    id: 'q-prog-3',
    subjectId: 'programming',
    subjectTitle: 'Programming (Python, Java, C)',
    topic: 'Conditions and Loops',
    difficulty: 'Easy',
    questionType: 'multiple_choice',
    questionText: 'In C and Java, what is the value of `x` after executing:\n```c\nint x = 5;\nint y = ++x + x++;\n```',
    options: [
      { id: 'opt-a', text: 'x = 6, y = 11' },
      { id: 'opt-b', text: 'x = 7, y = 12' },
      { id: 'opt-c', text: 'x = 7, y = 11' },
      { id: 'opt-d', text: 'x = 6, y = 12' }
    ],
    correctAnswer: 'opt-b',
    hint: 'Prefix ++x increments x to 6 immediately. Postfix x++ evaluates using 6 then increments to 7.',
    explanation: '1. `++x` increments x from 5 to 6 and evaluates to 6.\n2. `x++` evaluates to current value 6, then schedules increment to 7.\n3. `y = 6 + 6 = 12`.\n4. Final value of x becomes 7.',
    tags: ['C Syntax', 'Operators', 'Evaluation Order']
  },
  {
    id: 'q-prog-4',
    subjectId: 'programming',
    subjectTitle: 'Programming (Python, Java, C)',
    topic: 'Functions and Recursion',
    difficulty: 'Medium',
    questionType: 'coding',
    language: 'java',
    questionText: 'Implement a function `int fib(int n)` in Java/Python to find the n-th Fibonacci number where fib(0)=0 and fib(1)=1 in O(n) time and O(1) auxiliary space.',
    codeSnippet: `public class Solution {
    public static int fib(int n) {
        if (n <= 1) return n;
        int prev2 = 0, prev1 = 1;
        for (int i = 2; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`,
    sampleInput: 'n = 6',
    sampleOutput: '8',
    correctAnswer: 'prev1 + prev2',
    hint: 'Use two variables to track the previous two values instead of keeping an entire array or recursive stack.',
    explanation: 'Iterative Fibonacci with two state variables avoids O(2^n) recursion and O(n) space. Time complexity is O(n) with O(1) space.',
    testCases: [
      { id: 'tc-1', input: 'n = 2', expectedOutput: '1' },
      { id: 'tc-2', input: 'n = 6', expectedOutput: '8' },
      { id: 'tc-3', input: 'n = 10', expectedOutput: '55' }
    ],
    tags: ['Dynamic Programming', 'Java', 'Recursion']
  },
  {
    id: 'q-prog-5',
    subjectId: 'programming',
    subjectTitle: 'Programming (Python, Java, C)',
    topic: 'Object-Oriented Programming',
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: 'Which OOP concept is demonstrated by a parent class reference pointing to a child class object and invoking an overridden method at runtime?',
    options: [
      { id: 'opt-a', text: 'Compile-time Polymorphism' },
      { id: 'opt-b', text: 'Dynamic Method Dispatch (Runtime Polymorphism)' },
      { id: 'opt-c', text: 'Encapsulation' },
      { id: 'opt-d', text: 'Multiple Inheritance' }
    ],
    correctAnswer: 'opt-b',
    hint: 'Method resolution occurs dynamically during program execution based on the actual object instantiated.',
    explanation: 'Dynamic Method Dispatch is the mechanism by which a call to an overridden method is resolved at runtime rather than compile-time, allowing polymorphic behavior in Java, C++, and Python.',
    tags: ['OOPs', 'Polymorphism', 'Core Java']
  },
  {
    id: 'q-prog-6',
    subjectId: 'programming',
    subjectTitle: 'Programming (Python, Java, C)',
    topic: 'Data Structures',
    difficulty: 'Hard',
    questionType: 'multiple_choice',
    questionText: 'What is the worst-case time complexity of insertion, deletion, and lookup in a Balanced Binary Search Tree (such as an AVL tree or Red-Black Tree)?',
    options: [
      { id: 'opt-a', text: 'O(1)' },
      { id: 'opt-b', text: 'O(log N)' },
      { id: 'opt-c', text: 'O(N)' },
      { id: 'opt-d', text: 'O(N log N)' }
    ],
    correctAnswer: 'opt-b',
    hint: 'Self-balancing trees guarantee the tree height never exceeds c * log2(N).',
    explanation: 'Unlike an unbalance BST which can degenerate into a linked list with O(N) operations, self-balancing BSTs (AVL, Red-Black) maintain height of O(log N) through rotations, guaranteeing O(log N) worst-case time for lookup, insert, and delete.',
    tags: ['Trees', 'AVL Tree', 'Data Structures']
  },

  // =========================================================================
  // SQL PRACTICE
  // =========================================================================
  {
    id: 'q-sql-1',
    subjectId: 'sql',
    subjectTitle: 'SQL & Database Queries',
    topic: 'SQL Joins',
    difficulty: 'Easy',
    questionType: 'multiple_choice',
    questionText: 'Which SQL JOIN returns all rows from the left table, and the matched rows from the right table, filling in NULL where there is no match?',
    options: [
      { id: 'opt-a', text: 'INNER JOIN' },
      { id: 'opt-b', text: 'LEFT JOIN (LEFT OUTER JOIN)' },
      { id: 'opt-c', text: 'RIGHT JOIN' },
      { id: 'opt-d', text: 'FULL OUTER JOIN' }
    ],
    correctAnswer: 'opt-b',
    hint: 'Think of a Venn diagram: all records from Table A are kept regardless of whether Table B has matching foreign keys.',
    explanation: 'A LEFT JOIN (or LEFT OUTER JOIN) returns all records from the left table (table1), and the matched records from the right table (table2). The result is NULL from the right side if there is no match.',
    tags: ['SQL', 'Joins', 'Relational DB']
  },
  {
    id: 'q-sql-2',
    subjectId: 'sql',
    subjectTitle: 'SQL & Database Queries',
    topic: 'Aggregations and GROUP BY',
    difficulty: 'Medium',
    questionType: 'sql_query',
    questionText: 'Given an `employees` table (id, name, department_id, salary), write an SQL query to find the second highest salary among all employees.',
    codeSnippet: `-- Find 2nd highest salary
SELECT MAX(salary) AS SecondHighestSalary
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
    sqlSchema: {
      tableName: 'employees',
      columns: [
        { name: 'id', type: 'INT PRIMARY KEY' },
        { name: 'name', type: 'VARCHAR(50)' },
        { name: 'department_id', type: 'INT' },
        { name: 'salary', type: 'DECIMAL(10,2)' }
      ],
      rows: [
        { id: 1, name: 'Alice', department_id: 10, salary: 90000 },
        { id: 2, name: 'Bob', department_id: 20, salary: 85000 },
        { id: 3, name: 'Charlie', department_id: 10, salary: 120000 },
        { id: 4, name: 'David', department_id: 30, salary: 95000 }
      ]
    },
    expectedSqlOutput: [{ SecondHighestSalary: 95000 }],
    correctAnswer: 'MAX(salary)',
    hint: 'Use a subquery to filter out the highest salary first, then take the MAX of the remaining values, or use DENSE_RANK().',
    explanation: 'The inner query `(SELECT MAX(salary) FROM employees)` retrieves 120000. The outer query finds the maximum salary strictly less than 120000, which yields 95000.',
    tags: ['SQL', 'Subqueries', 'Aggregations', 'Interview Classic']
  },
  {
    id: 'q-sql-3',
    subjectId: 'sql',
    subjectTitle: 'SQL & Database Queries',
    topic: 'Window Functions and Ranking',
    difficulty: 'Hard',
    questionType: 'multiple_choice',
    questionText: 'What is the main difference between the window functions `RANK()` and `DENSE_RANK()` in SQL when handling tied values?',
    options: [
      { id: 'opt-a', text: 'RANK() assigns unique consecutive numbers; DENSE_RANK() allows duplicates.' },
      { id: 'opt-b', text: 'RANK() skips subsequent rank numbers after ties (e.g., 1, 2, 2, 4); DENSE_RANK() does not skip rank numbers (e.g., 1, 2, 2, 3).' },
      { id: 'opt-c', text: 'DENSE_RANK() only works on numeric columns; RANK() works on strings.' },
      { id: 'opt-d', text: 'There is no difference in modern ANSI SQL.' }
    ],
    correctAnswer: 'opt-b',
    hint: '"Dense" means without gaps. Gaps occur in standard ranking when ties occur.',
    explanation: 'Both assign identical rank to identical values. However, `RANK()` leaves gaps after ties (e.g. 1, 2, 2, 4), while `DENSE_RANK()` leaves no gaps in the ranking sequence (e.g. 1, 2, 2, 3).',
    tags: ['Window Functions', 'Analytics', 'SQL Advanced']
  }
];

export const SAMPLE_MOCK_TESTS = [
  {
    id: 'test-nqt-speed',
    title: 'TCS NQT & IT Foundation Speed Test',
    description: '15-minute quick test covering Quantitative, Logical Reasoning, and Core Programming concepts.',
    durationMinutes: 15,
    questionCount: 8,
    difficulty: 'Medium' as const,
    companyTag: 'TCS / Infosys'
  },
  {
    id: 'test-product-coding',
    title: 'Product Company Coding & DSA Screening',
    description: '20-minute diagnostic test testing Arrays, Strings, Algorithms, and SQL queries.',
    durationMinutes: 20,
    questionCount: 8,
    difficulty: 'Hard' as const,
    companyTag: 'Amazon / Microsoft / Startups'
  },
  {
    id: 'test-quant-mastery',
    title: 'Aptitude & Logical Sprint',
    description: '10-minute sprint focusing strictly on High-Frequency Quant & Logical questions.',
    durationMinutes: 10,
    questionCount: 6,
    difficulty: 'Easy' as const,
    companyTag: 'Wipro / Capgemini'
  }
];
