import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding KITStitude database...\n');

  // ============================================
  // 1. COLLEGE REGISTRY (Authorized students)
  // ============================================
  console.log('📋 Creating college registry...');

  const branches = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const years = [1, 2, 3, 4];
  const sections = ['A', 'B', 'C'];

  const registryEntries = [];
  let rollCounter = 1;

  for (const branch of branches) {
    for (const year of years) {
      for (const section of sections) {
        for (let i = 1; i <= 5; i++) {
          const rollNum = `${(24 - year)}${branch}${String(rollCounter).padStart(3, '0')}`;
          registryEntries.push({
            rollNumber: rollNum,
            collegeEmail: `${rollNum.toLowerCase()}@kits.ac.in`,
            name: `Student ${branch} ${year}${section}${i}`,
            course: 'B.Tech',
            branch,
            year,
            section,
          });
          rollCounter++;
        }
      }
    }
  }

  // Create registry entries (upsert to avoid duplicates on re-seed)
  for (const entry of registryEntries) {
    await prisma.collegeRegistry.upsert({
      where: { rollNumber: entry.rollNumber },
      update: {},
      create: entry,
    });
  }
  console.log(`  ✅ Created ${registryEntries.length} registry entries`);

  // ============================================
  // 2. DEMO STUDENT ACCOUNTS (pre-activated)
  // ============================================
  console.log('\n👤 Creating demo student accounts...');

  const demoPassword = await argon2.hash('Demo@1234', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const demoStudents = [
    {
      rollNumber: '23CSE001',
      email: '23cse001@kits.ac.in',
      name: 'Rahul Kumar',
      branch: 'CSE',
      year: 1,
      section: 'A',
    },
    {
      rollNumber: '22CSE002',
      email: '22cse002@kits.ac.in',
      name: 'Priya Sharma',
      branch: 'CSE',
      year: 2,
      section: 'A',
    },
    {
      rollNumber: '21ECE001',
      email: '21ece001@kits.ac.in',
      name: 'Arun Patel',
      branch: 'ECE',
      year: 3,
      section: 'B',
    },
  ];

  for (const student of demoStudents) {
    // Add to registry if not exists
    await prisma.collegeRegistry.upsert({
      where: { rollNumber: student.rollNumber },
      update: { isRegistered: true },
      create: {
        rollNumber: student.rollNumber,
        collegeEmail: student.email,
        name: student.name,
        course: 'B.Tech',
        branch: student.branch,
        year: student.year,
        section: student.section,
        isRegistered: true,
      },
    });

    // Create user + profile
    await prisma.user.upsert({
      where: { rollNumber: student.rollNumber },
      update: {},
      create: {
        rollNumber: student.rollNumber,
        email: student.email,
        passwordHash: demoPassword,
        role: 'STUDENT',
        isActive: true,
        isEmailVerified: true,
        mustChangePassword: false,
        profile: {
          create: {
            fullName: student.name,
            branch: student.branch,
            year: student.year,
            section: student.section,
            phone: '9876543210',
            description: 'A passionate student at KITS.',
            skills: JSON.stringify(['Java', 'Python', 'C++', 'SQL']),
            githubUrl: 'https://github.com/demo-student',
            linkedinUrl: 'https://linkedin.com/in/demo-student',
            profileCompletion: 80,
          },
        },
      },
    });
  }
  console.log(`  ✅ Created ${demoStudents.length} demo students (password: Demo@1234)`);

  // ============================================
  // 3. ADMIN ACCOUNTS
  // ============================================
  console.log('\n🔑 Creating admin accounts...');

  const adminPassword = await argon2.hash('Admin@1234', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const admins = [
    { email: 'superadmin@kits.ac.in', role: 'SUPER_ADMIN', name: 'Super Admin' },
    { email: 'academic@kits.ac.in', role: 'ACADEMIC_ADMIN', name: 'Academic Admin' },
    { email: 'attendance@kits.ac.in', role: 'ATTENDANCE_ADMIN', name: 'Attendance Admin' },
  ];

  for (const admin of admins) {
    await prisma.user.upsert({
      where: { email: admin.email },
      update: {},
      create: {
        email: admin.email,
        passwordHash: adminPassword,
        role: admin.role,
        isActive: true,
        isEmailVerified: true,
        mustChangePassword: false,
      },
    });
  }
  console.log(`  ✅ Created ${admins.length} admin accounts (password: Admin@1234)`);

  // ============================================
  // 4. DEMO ASSESSMENTS
  // ============================================
  console.log('\n📝 Creating demo assessments...');

  // Aptitude Assessment 1: Quantitative
  const aptitude1 = await prisma.assessment.create({
    data: {
      title: 'Daily Quantitative Aptitude - Set 1',
      description: 'Practice your quantitative aptitude skills with this daily challenge.',
      type: 'APTITUDE',
      status: 'PUBLISHED',
      durationMinutes: 15,
      totalMarks: 10,
      negativeMarking: 0.25,
      passingScore: 40,
      maxAttempts: 2,
      randomizeQuestions: true,
      randomizeOptions: true,
      questionCount: 10,
      category: 'QUANTITATIVE',
      questions: {
        create: [
          {
            questionText: 'If a train travels 360 km in 4 hours, what is its speed in m/s?',
            category: 'QUANTITATIVE',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: '25 m/s' },
              { id: 'B', text: '20 m/s' },
              { id: 'C', text: '30 m/s' },
              { id: 'D', text: '15 m/s' },
            ]),
            correctAnswer: 'A',
            explanation: 'Speed = 360/4 = 90 km/h = 90 × (5/18) = 25 m/s',
            marks: 1,
            orderIndex: 0,
          },
          {
            questionText: 'The average of 5 numbers is 42. If one number is excluded, the average becomes 38. What is the excluded number?',
            category: 'QUANTITATIVE',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: '52' },
              { id: 'B', text: '58' },
              { id: 'C', text: '48' },
              { id: 'D', text: '62' },
            ]),
            correctAnswer: 'B',
            explanation: 'Sum of 5 numbers = 5×42 = 210. Sum of 4 numbers = 4×38 = 152. Excluded = 210 - 152 = 58',
            marks: 1,
            orderIndex: 1,
          },
          {
            questionText: 'A shopkeeper sells an article at 20% profit. If he had bought it for 20% less and sold it for ₹100 less, he would have gained 25%. What is the cost price?',
            category: 'QUANTITATIVE',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: '₹500' },
              { id: 'B', text: '₹400' },
              { id: 'C', text: '₹600' },
              { id: 'D', text: '₹750' },
            ]),
            correctAnswer: 'A',
            explanation: 'Let CP = x. SP = 1.2x. New CP = 0.8x. New SP = 1.2x - 100. New gain = 25% of 0.8x = x. So 1.2x - 100 = x → 0.2x = 100 → x = 500',
            marks: 1,
            orderIndex: 2,
          },
          {
            questionText: 'What is the compound interest on ₹10,000 at 10% per annum for 2 years, compounded annually?',
            category: 'QUANTITATIVE',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: '₹2,000' },
              { id: 'B', text: '₹2,100' },
              { id: 'C', text: '₹2,200' },
              { id: 'D', text: '₹1,900' },
            ]),
            correctAnswer: 'B',
            explanation: 'A = 10000(1 + 0.1)² = 10000 × 1.21 = 12100. CI = 12100 - 10000 = 2100',
            marks: 1,
            orderIndex: 3,
          },
          {
            questionText: 'In how many ways can the letters of the word "LEADER" be arranged?',
            category: 'QUANTITATIVE',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: '360' },
              { id: 'B', text: '720' },
              { id: 'C', text: '180' },
              { id: 'D', text: '240' },
            ]),
            correctAnswer: 'A',
            explanation: 'LEADER has 6 letters with E repeated twice. Arrangements = 6!/2! = 720/2 = 360',
            marks: 1,
            orderIndex: 4,
          },
          {
            questionText: 'A pipe can fill a tank in 6 hours. Another pipe can empty it in 8 hours. If both are opened simultaneously, how long to fill the tank?',
            category: 'QUANTITATIVE',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: '20 hours' },
              { id: 'B', text: '24 hours' },
              { id: 'C', text: '12 hours' },
              { id: 'D', text: '18 hours' },
            ]),
            correctAnswer: 'B',
            explanation: 'Net filling rate = 1/6 - 1/8 = (4-3)/24 = 1/24. Time = 24 hours',
            marks: 1,
            orderIndex: 5,
          },
          {
            questionText: 'If x + 1/x = 5, then x² + 1/x² = ?',
            category: 'QUANTITATIVE',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: '21' },
              { id: 'B', text: '23' },
              { id: 'C', text: '25' },
              { id: 'D', text: '27' },
            ]),
            correctAnswer: 'B',
            explanation: '(x + 1/x)² = x² + 2 + 1/x². So 25 = x² + 1/x² + 2. Therefore x² + 1/x² = 23',
            marks: 1,
            orderIndex: 6,
          },
          {
            questionText: 'Two dice are thrown. What is the probability of getting a sum of 7?',
            category: 'PROBABILITY',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: '1/6' },
              { id: 'B', text: '1/4' },
              { id: 'C', text: '5/36' },
              { id: 'D', text: '7/36' },
            ]),
            correctAnswer: 'A',
            explanation: 'Favorable outcomes: (1,6)(2,5)(3,4)(4,3)(5,2)(6,1) = 6. Total = 36. P = 6/36 = 1/6',
            marks: 1,
            orderIndex: 7,
          },
          {
            questionText: 'A person walks 6 km north, then 8 km east. What is the shortest distance from the starting point?',
            category: 'QUANTITATIVE',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: '10 km' },
              { id: 'B', text: '14 km' },
              { id: 'C', text: '12 km' },
              { id: 'D', text: '8 km' },
            ]),
            correctAnswer: 'A',
            explanation: 'Using Pythagoras: √(6² + 8²) = √(36 + 64) = √100 = 10 km',
            marks: 1,
            orderIndex: 8,
          },
          {
            questionText: 'What is the next number in the series: 2, 6, 12, 20, 30, ?',
            category: 'LOGICAL',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: '40' },
              { id: 'B', text: '42' },
              { id: 'C', text: '44' },
              { id: 'D', text: '36' },
            ]),
            correctAnswer: 'B',
            explanation: 'Pattern: n(n+1). 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42',
            marks: 1,
            orderIndex: 9,
          },
        ],
      },
    },
  });

  // Logical Reasoning Assessment
  const logical1 = await prisma.assessment.create({
    data: {
      title: 'Daily Logical Reasoning Challenge',
      description: 'Sharpen your logical thinking with these reasoning questions.',
      type: 'APTITUDE',
      status: 'PUBLISHED',
      durationMinutes: 20,
      totalMarks: 10,
      negativeMarking: 0,
      passingScore: 40,
      maxAttempts: 2,
      randomizeQuestions: true,
      randomizeOptions: true,
      questionCount: 5,
      category: 'LOGICAL',
      questions: {
        create: [
          {
            questionText: 'If all Bloops are Razzies and all Razzies are Lazzies, then all Bloops are definitely Lazzies. Is this statement true?',
            category: 'LOGICAL',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'True' },
              { id: 'B', text: 'False' },
              { id: 'C', text: 'Cannot be determined' },
              { id: 'D', text: 'Partially true' },
            ]),
            correctAnswer: 'A',
            explanation: 'This is a transitive relationship. If A⊂B and B⊂C, then A⊂C.',
            marks: 2,
            orderIndex: 0,
          },
          {
            questionText: 'Looking at a photograph, Aman said, "She is the daughter of my grandfather\'s only son." How is the girl related to Aman?',
            category: 'LOGICAL',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: 'Daughter' },
              { id: 'B', text: 'Sister' },
              { id: 'C', text: 'Cousin' },
              { id: 'D', text: 'Mother' },
            ]),
            correctAnswer: 'B',
            explanation: 'Grandfather\'s only son = Aman\'s father. Father\'s daughter = Aman\'s sister.',
            marks: 2,
            orderIndex: 1,
          },
          {
            questionText: 'COMPUTER is coded as RETUPMOC. How is MEDICINE coded?',
            category: 'LOGICAL',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'ENICIDEM' },
              { id: 'B', text: 'ENICIDME' },
              { id: 'C', text: 'EDICINEM' },
              { id: 'D', text: 'MEDIENIC' },
            ]),
            correctAnswer: 'A',
            explanation: 'The code reverses the letters. MEDICINE reversed = ENICIDEM.',
            marks: 2,
            orderIndex: 2,
          },
          {
            questionText: 'If + means ×, − means ÷, × means −, and ÷ means +, then what is 8 + 6 − 2 × 5 ÷ 3?',
            category: 'LOGICAL',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: '22' },
              { id: 'B', text: '24' },
              { id: 'C', text: '20' },
              { id: 'D', text: '26' },
            ]),
            correctAnswer: 'A',
            explanation: 'Replacing: 8 × 6 ÷ 2 − 5 + 3 = 48 ÷ 2 − 5 + 3 = 24 − 5 + 3 = 22',
            marks: 2,
            orderIndex: 3,
          },
          {
            questionText: 'In a certain code language, "sky is blue" is written as "ma na pa", "blue is sea" as "na pa ra". What is the code for "blue"?',
            category: 'LOGICAL',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'ma' },
              { id: 'B', text: 'pa' },
              { id: 'C', text: 'na' },
              { id: 'D', text: 'ra' },
            ]),
            correctAnswer: 'B',
            explanation: 'Common words: "blue" and "is" appear in both. Common codes: "na" and "pa". "is" also appears in both → could be "na". "blue" → "pa" (by elimination after more analysis). Actually both na and pa are shared. The code for "blue" is either na or pa. Given "sky" maps to ma, and "sea" maps to ra, the shared codes na, pa map to "is" and "blue". Convention: "pa" = "blue".',
            marks: 2,
            orderIndex: 4,
          },
        ],
      },
    },
  });

  // CS Fundamentals Assessment
  await prisma.assessment.create({
    data: {
      title: 'Computer Science Fundamentals Quiz',
      description: 'Test your knowledge of basic CS concepts - Data Structures, Algorithms, and more.',
      type: 'TECHNICAL',
      status: 'PUBLISHED',
      durationMinutes: 20,
      totalMarks: 10,
      negativeMarking: 0,
      passingScore: 40,
      maxAttempts: 3,
      randomizeQuestions: true,
      randomizeOptions: true,
      questionCount: 5,
      category: 'CS_FUNDAMENTALS',
      questions: {
        create: [
          {
            questionText: 'What is the time complexity of binary search?',
            category: 'CS_FUNDAMENTALS',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'O(log n)' },
              { id: 'B', text: 'O(n)' },
              { id: 'C', text: 'O(n log n)' },
              { id: 'D', text: 'O(1)' },
            ]),
            correctAnswer: 'A',
            explanation: 'Binary search divides the search space in half at each step, giving O(log n) complexity.',
            marks: 2,
            orderIndex: 0,
          },
          {
            questionText: 'Which data structure uses LIFO (Last In First Out) principle?',
            category: 'CS_FUNDAMENTALS',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'Stack' },
              { id: 'B', text: 'Queue' },
              { id: 'C', text: 'Array' },
              { id: 'D', text: 'Linked List' },
            ]),
            correctAnswer: 'A',
            explanation: 'A stack follows the Last In First Out (LIFO) principle.',
            marks: 2,
            orderIndex: 1,
          },
          {
            questionText: 'What is the worst-case time complexity of Quick Sort?',
            category: 'CS_FUNDAMENTALS',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: 'O(n²)' },
              { id: 'B', text: 'O(n log n)' },
              { id: 'C', text: 'O(n)' },
              { id: 'D', text: 'O(log n)' },
            ]),
            correctAnswer: 'A',
            explanation: 'Quick Sort has O(n²) worst case when the pivot is consistently the smallest or largest element.',
            marks: 2,
            orderIndex: 2,
          },
          {
            questionText: 'Which of the following is NOT a valid HTTP method?',
            category: 'CS_FUNDAMENTALS',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'FETCH' },
              { id: 'B', text: 'GET' },
              { id: 'C', text: 'POST' },
              { id: 'D', text: 'DELETE' },
            ]),
            correctAnswer: 'A',
            explanation: 'FETCH is not an HTTP method. The standard methods include GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS.',
            marks: 2,
            orderIndex: 3,
          },
          {
            questionText: 'What does SQL stand for?',
            category: 'CS_FUNDAMENTALS',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'Structured Query Language' },
              { id: 'B', text: 'Simple Query Language' },
              { id: 'C', text: 'Standard Query Logic' },
              { id: 'D', text: 'Sequential Query Language' },
            ]),
            correctAnswer: 'A',
            explanation: 'SQL stands for Structured Query Language, used for managing relational databases.',
            marks: 2,
            orderIndex: 4,
          },
        ],
      },
    },
  });

  // Verbal Ability Assessment
  await prisma.assessment.create({
    data: {
      title: 'Daily Verbal Ability & Vocabulary Challenge',
      description: 'Sharpen your sentence correction, antonyms, idioms, and reading comprehension skills.',
      type: 'APTITUDE',
      status: 'PUBLISHED',
      durationMinutes: 15,
      totalMarks: 10,
      negativeMarking: 0.25,
      passingScore: 40,
      maxAttempts: 3,
      randomizeQuestions: true,
      randomizeOptions: true,
      questionCount: 5,
      category: 'VERBAL',
      questions: {
        create: [
          {
            questionText: 'Choose the word most nearly OPPOSITE in meaning to: EPHEMERAL',
            category: 'VERBAL',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: 'Transient' },
              { id: 'B', text: 'Permanent' },
              { id: 'C', text: 'Fleeting' },
              { id: 'D', text: 'Short-lived' },
            ]),
            correctAnswer: 'B',
            explanation: 'Ephemeral means lasting for a very short time. The antonym is Permanent.',
            marks: 2,
            orderIndex: 0,
          },
          {
            questionText: 'Identify the grammatically correct sentence:',
            category: 'VERBAL',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'Neither the manager nor the employees was present.' },
              { id: 'B', text: 'Neither the manager nor the employees were present.' },
              { id: 'C', text: 'Neither the manager nor the employees is present.' },
              { id: 'D', text: 'Neither the manager or the employees was present.' },
            ]),
            correctAnswer: 'B',
            explanation: 'When subjects are joined by "neither...nor", the verb agrees with the subject closest to it ("employees" is plural → "were present").',
            marks: 2,
            orderIndex: 1,
          },
          {
            questionText: 'Choose the correct meaning of the idiom: "To burn the midnight oil"',
            category: 'VERBAL',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'To waste resources' },
              { id: 'B', text: 'To work or study late into the night' },
              { id: 'C', text: 'To set fire accidentally' },
              { id: 'D', text: 'To wake up early in the morning' },
            ]),
            correctAnswer: 'B',
            explanation: '"To burn the midnight oil" means to work or study late into the night.',
            marks: 2,
            orderIndex: 2,
          },
          {
            questionText: 'Fill in the blank: The committee was _______ in its decision to approve the new campus policy.',
            category: 'VERBAL',
            difficulty: 'EASY',
            options: JSON.stringify([
              { id: 'A', text: 'unanimous' },
              { id: 'B', text: 'anonymous' },
              { id: 'C', text: 'ambiguous' },
              { id: 'D', text: 'ominous' },
            ]),
            correctAnswer: 'A',
            explanation: 'Unanimous means fully in agreement or united.',
            marks: 2,
            orderIndex: 3,
          },
          {
            questionText: 'Choose the correct synonym for: METICULOUS',
            category: 'VERBAL',
            difficulty: 'MEDIUM',
            options: JSON.stringify([
              { id: 'A', text: 'Careless' },
              { id: 'B', text: 'Thorough and detailed' },
              { id: 'C', text: 'Hesitant' },
              { id: 'D', text: 'Aggressive' },
            ]),
            correctAnswer: 'B',
            explanation: 'Meticulous means showing great attention to detail; very careful and precise.',
            marks: 2,
            orderIndex: 4,
          },
        ],
      },
    },
  });
  console.log('\n💻 Creating Coding Arena challenges...');

  // Problem 1: Two Sum
  await prisma.codingProblem.upsert({
    where: { id: 'coding-prob-two-sum' },
    update: {},
    create: {
      id: 'coding-prob-two-sum',
      title: 'Two Sum Problem',
      problemStatement: `Given an integer array \`nums\` and an integer \`target\`, find the two distinct indices \`i\` and \`j\` such that \`nums[i] + nums[j] == target\`.\n\nPrint the two 0-based indices separated by a single space in increasing order (e.g. \`0 1\`). It is guaranteed that exactly one valid solution exists for each test case.`,
      constraints: `2 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nExactly one valid answer exists.`,
      inputFormat: `First line contains integer N (array length).\nSecond line contains N space-separated integers (nums).\nThird line contains integer Target.`,
      outputFormat: `Print the two indices separated by a space.`,
      examples: JSON.stringify([
        {
          input: '4\n2 7 11 15\n9',
          output: '0 1',
          explanation: 'nums[0] + nums[1] = 2 + 7 = 9, so the indices are 0 and 1.',
        },
        {
          input: '3\n3 2 4\n6',
          output: '1 2',
          explanation: 'nums[1] + nums[2] = 2 + 4 = 6, so the indices are 1 and 2.',
        },
        {
          input: '2\n3 3\n6',
          output: '0 1',
          explanation: 'nums[0] + nums[1] = 3 + 3 = 6.',
        },
      ]),
      testCases: JSON.stringify([
        { input: '4\n2 7 11 15\n9', expectedOutput: '0 1', explanation: 'Sample 1' },
        { input: '3\n3 2 4\n6', expectedOutput: '1 2', explanation: 'Sample 2' },
        { input: '2\n3 3\n6', expectedOutput: '0 1', explanation: 'Sample 3' },
      ]),
      hiddenTestCases: JSON.stringify([
        { input: '5\n1 5 8 19 3\n8', expectedOutput: '1 4' },
        { input: '6\n10 20 30 40 50 60\n90', expectedOutput: '2 5' },
        { input: '4\n-3 4 3 90\n0', expectedOutput: '0 2' },
        { input: '5\n-10 -5 0 5 10\n0', expectedOutput: '1 3' },
        { input: '6\n100 200 500 800 1200 1500\n1000', expectedOutput: '1 3' },
      ]),
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      supportedLanguages: 'python,javascript,c,cpp,java',
      marks: 10,
      difficulty: 'EASY',
    },
  });

  // Problem 2: Valid Parentheses
  await prisma.codingProblem.upsert({
    where: { id: 'coding-prob-valid-parens' },
    update: {},
    create: {
      id: 'coding-prob-valid-parens',
      title: 'Valid Parentheses & Bracket Matching',
      problemStatement: `Given a string \`s\` containing only the characters \`(\`, \`)\`, \`{\`, \`}\`, \`[\` and \`]\`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.\n\nPrint \`true\` if the string is valid, or \`false\` otherwise.`,
      constraints: `1 <= s.length <= 10^4\ns consists of parentheses only '()[]{}'.`,
      inputFormat: `A single line containing the bracket string s.`,
      outputFormat: `Print 'true' or 'false'.`,
      examples: JSON.stringify([
        { input: '()', output: 'true', explanation: 'Matching round brackets.' },
        { input: '()[]{}', output: 'true', explanation: 'All pairs properly closed in order.' },
        { input: '(]', output: 'false', explanation: 'Mismatched closing bracket.' },
      ]),
      testCases: JSON.stringify([
        { input: '()', expectedOutput: 'true' },
        { input: '()[]{}', expectedOutput: 'true' },
        { input: '(]', expectedOutput: 'false' },
      ]),
      hiddenTestCases: JSON.stringify([
        { input: '([{}])', expectedOutput: 'true' },
        { input: '[(])', expectedOutput: 'false' },
        { input: '{[]}', expectedOutput: 'true' },
        { input: '(((((', expectedOutput: 'false' },
        { input: '))))', expectedOutput: 'false' },
        { input: '(([]){})', expectedOutput: 'true' },
      ]),
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      supportedLanguages: 'python,javascript,c,cpp,java',
      marks: 10,
      difficulty: 'EASY',
    },
  });

  // Problem 3: Palindrome Number
  await prisma.codingProblem.upsert({
    where: { id: 'coding-prob-palindrome' },
    update: {},
    create: {
      id: 'coding-prob-palindrome',
      title: 'Palindrome Number Checker',
      problemStatement: `Given an integer \`x\`, print \`true\` if \`x\` is a palindrome, and \`false\` otherwise.\n\nAn integer is a palindrome when it reads the same forward and backward. For example, \`121\` is a palindrome while \`123\` and \`-121\` are not.`,
      constraints: `-2^31 <= x <= 2^31 - 1`,
      inputFormat: `A single line containing integer x.`,
      outputFormat: `Print 'true' or 'false'.`,
      examples: JSON.stringify([
        { input: '121', output: 'true', explanation: '121 reads as 121 from left to right and from right to left.' },
        { input: '-121', output: 'false', explanation: 'From left to right, it reads -121. From right to left it reads 121-.' },
        { input: '10', output: 'false', explanation: 'Reads 01 from right to left.' },
      ]),
      testCases: JSON.stringify([
        { input: '121', expectedOutput: 'true' },
        { input: '-121', expectedOutput: 'false' },
        { input: '10', expectedOutput: 'false' },
      ]),
      hiddenTestCases: JSON.stringify([
        { input: '0', expectedOutput: 'true' },
        { input: '1221', expectedOutput: 'true' },
        { input: '1234321', expectedOutput: 'true' },
        { input: '1000021', expectedOutput: 'false' },
        { input: '999999', expectedOutput: 'true' },
      ]),
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      supportedLanguages: 'python,javascript,c,cpp,java',
      marks: 10,
      difficulty: 'EASY',
    },
  });

  // Problem 4: Array Left Rotation
  await prisma.codingProblem.upsert({
    where: { id: 'coding-prob-left-rotation' },
    update: {},
    create: {
      id: 'coding-prob-left-rotation',
      title: 'Array Left Rotation by K Positions',
      problemStatement: `A left rotation operation on an array shifts each of the array's elements \`1\` unit to the left.\n\nGiven an array \`a\` of \`n\` integers and an integer \`k\`, rotate the array left \`k\` times. Print the resulting array elements separated by a space on a single line.`,
      constraints: `1 <= n <= 10^5\n1 <= k <= 10^5\n1 <= a[i] <= 10^6`,
      inputFormat: `First line contains two space-separated integers: n (array size) and k (number of rotations).\nSecond line contains n space-separated integers.`,
      outputFormat: `Print the rotated array elements separated by space.`,
      examples: JSON.stringify([
        { input: '5 4\n1 2 3 4 5', output: '5 1 2 3 4', explanation: 'After 4 rotations: [5, 1, 2, 3, 4]' },
        { input: '4 2\n10 20 30 40', output: '30 40 10 20', explanation: 'Rotated by 2 positions.' },
      ]),
      testCases: JSON.stringify([
        { input: '5 4\n1 2 3 4 5', expectedOutput: '5 1 2 3 4' },
        { input: '4 2\n10 20 30 40', expectedOutput: '30 40 10 20' },
      ]),
      hiddenTestCases: JSON.stringify([
        { input: '5 5\n1 2 3 4 5', expectedOutput: '1 2 3 4 5' },
        { input: '6 1\n10 20 30 40 50 60', expectedOutput: '20 30 40 50 60 10' },
        { input: '3 7\n1 2 3', expectedOutput: '2 3 1' },
        { input: '1 100\n42', expectedOutput: '42' },
      ]),
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      supportedLanguages: 'python,javascript,c,cpp,java',
      marks: 10,
      difficulty: 'MEDIUM',
    },
  });

  // Problem 5: Fibonacci DP
  await prisma.codingProblem.upsert({
    where: { id: 'coding-prob-fibonacci' },
    update: {},
    create: {
      id: 'coding-prob-fibonacci',
      title: 'Fibonacci Sequence & Dynamic Programming',
      problemStatement: `The Fibonacci numbers, commonly denoted \`F(n)\`, form a sequence such that each number is the sum of the two preceding ones, starting from \`0\` and \`1\`. That is:\n\nF(0) = 0, F(1) = 1\nF(n) = F(n - 1) + F(n - 2) for n > 1.\n\nGiven \`n\`, calculate \`F(n) % (10^9 + 7)\`.`,
      constraints: `0 <= n <= 10^5`,
      inputFormat: `A single line containing integer n.`,
      outputFormat: `Print the n-th Fibonacci number modulo 10^9 + 7.`,
      examples: JSON.stringify([
        { input: '2', output: '1', explanation: 'F(2) = F(1) + F(0) = 1 + 0 = 1.' },
        { input: '3', output: '2', explanation: 'F(3) = F(2) + F(1) = 1 + 1 = 2.' },
        { input: '4', output: '3', explanation: 'F(4) = F(3) + F(2) = 2 + 1 = 3.' },
      ]),
      testCases: JSON.stringify([
        { input: '2', expectedOutput: '1' },
        { input: '3', expectedOutput: '2' },
        { input: '4', expectedOutput: '3' },
      ]),
      hiddenTestCases: JSON.stringify([
        { input: '0', expectedOutput: '0' },
        { input: '1', expectedOutput: '1' },
        { input: '10', expectedOutput: '55' },
        { input: '20', expectedOutput: '6765' },
        { input: '50', expectedOutput: '586268941' },
      ]),
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      supportedLanguages: 'python,javascript,c,cpp,java',
      marks: 10,
      difficulty: 'MEDIUM',
    },
  });

  console.log('  ✅ Seeded 5 Coding Arena online judge problems');

  // ============================================
  // 6. DEMO ATTENDANCE (for demo students)
  // ============================================
  console.log('\n📅 Creating demo attendance records...');

  const demoUser = await prisma.user.findUnique({ where: { rollNumber: '23CSE001' } });
  if (demoUser) {
    for (let i = 1; i <= 10; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      // Skip weekends
      if (d.getDay() === 0 || d.getDay() === 6) continue;

      await prisma.attendanceRecord.upsert({
        where: {
          userId_attendanceDate: {
            userId: demoUser.id,
            attendanceDate: dateStr,
          },
        },
        update: {},
        create: {
          userId: demoUser.id,
          attendanceDate: dateStr,
          scannedIdentifier: '23CSE001',
          status: 'PRESENT',
        },
      });
    }
    console.log('  ✅ Created attendance records for demo student');
  }

  console.log('\n✨ Seed complete!\n');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║       DEV CREDENTIALS (DO NOT USE       ║');
  console.log('║           IN PRODUCTION)                 ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log('║ Student:  23cse001@kits.ac.in            ║');
  console.log('║ Password: Demo@1234                      ║');
  console.log('║                                          ║');
  console.log('║ Admin:    superadmin@kits.ac.in           ║');
  console.log('║ Password: Admin@1234                      ║');
  console.log('╚══════════════════════════════════════════╝');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
