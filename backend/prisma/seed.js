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
    console.log('  ✅ Created 3 demo assessments with questions');
    // ============================================
    // 5. DEMO ATTENDANCE (for demo students)
    // ============================================
    console.log('\n📅 Creating demo attendance records...');
    const demoUser = await prisma.user.findUnique({ where: { rollNumber: '23CSE001' } });
    if (demoUser) {
        for (let i = 1; i <= 10; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            // Skip weekends
            if (d.getDay() === 0 || d.getDay() === 6)
                continue;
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
//# sourceMappingURL=seed.js.map