/**
 * Seed questions for testing.
 * Run: node scripts/seed-questions.js
 */

const crypto = require('crypto');

function hashAnswer(answer) {
  const normalized = String(answer || '').trim().toLowerCase();
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

const questions = [
  // Level 1
  { difficulty: 1, prompt: 'What is 2 + 2?', choices: ['3', '4', '5'], correct: '4' },
  { difficulty: 1, prompt: 'What is the capital of France?', choices: ['London', 'Paris', 'Berlin'], correct: 'Paris' },
  { difficulty: 1, prompt: 'What color is the sky?', choices: ['Red', 'Blue', 'Green'], correct: 'Blue' },
  { difficulty: 1, prompt: 'How many days in a week?', choices: ['5', '6', '7'], correct: '7' },
  { difficulty: 1, prompt: 'What is 1 + 1?', choices: ['1', '2', '3'], correct: '2' },
  { difficulty: 1, prompt: 'How many legs does a dog have?', choices: ['2', '4', '6'], correct: '4' },
  { difficulty: 1, prompt: 'What is 10 − 3?', choices: ['6', '7', '8'], correct: '7' },
  { difficulty: 1, prompt: 'Which planet do we live on?', choices: ['Mars', 'Earth', 'Venus'], correct: 'Earth' },
  { difficulty: 1, prompt: 'What is the opposite of hot?', choices: ['Warm', 'Cold', 'Mild'], correct: 'Cold' },
  { difficulty: 1, prompt: 'How many months are in a year?', choices: ['10', '11', '12'], correct: '12' },
  // Level 2
  { difficulty: 2, prompt: 'What is 5 × 6?', choices: ['30', '35', '36'], correct: '30' },
  { difficulty: 2, prompt: 'How many continents are there?', choices: ['5', '6', '7'], correct: '7' },
  { difficulty: 2, prompt: 'What is 15 + 27?', choices: ['41', '42', '43'], correct: '42' },
  { difficulty: 2, prompt: 'Which is the largest ocean?', choices: ['Atlantic', 'Indian', 'Pacific'], correct: 'Pacific' },
  { difficulty: 2, prompt: 'What is 8 × 4?', choices: ['30', '32', '36'], correct: '32' },
  { difficulty: 2, prompt: 'How many sides does a hexagon have?', choices: ['5', '6', '7'], correct: '6' },
  { difficulty: 2, prompt: 'What is the capital of Japan?', choices: ['Seoul', 'Beijing', 'Tokyo'], correct: 'Tokyo' },
  { difficulty: 2, prompt: 'What is 100 ÷ 5?', choices: ['18', '20', '25'], correct: '20' },
  { difficulty: 2, prompt: 'Which gas do plants absorb from the air?', choices: ['Oxygen', 'Carbon dioxide', 'Nitrogen'], correct: 'Carbon dioxide' },
  { difficulty: 2, prompt: 'What is 7 × 7?', choices: ['47', '49', '56'], correct: '49' },
  // Level 3
  { difficulty: 3, prompt: 'What is the square root of 81?', choices: ['8', '9', '10'], correct: '9' },
  { difficulty: 3, prompt: 'In which year did World War II end?', choices: ['1943', '1944', '1945'], correct: '1945' },
  { difficulty: 3, prompt: 'What is 12 × 12?', choices: ['124', '144', '164'], correct: '144' },
  { difficulty: 3, prompt: 'What is the chemical symbol for water?', choices: ['H2O', 'CO2', 'O2'], correct: 'H2O' },
  { difficulty: 3, prompt: 'How many degrees in a right angle?', choices: ['80', '90', '100'], correct: '90' },
  { difficulty: 3, prompt: 'What is the capital of Australia?', choices: ['Sydney', 'Melbourne', 'Canberra'], correct: 'Canberra' },
  { difficulty: 3, prompt: 'What is 2³ (2 cubed)?', choices: ['6', '8', '9'], correct: '8' },
  { difficulty: 3, prompt: 'Which planet is known as the Red Planet?', choices: ['Venus', 'Mars', 'Jupiter'], correct: 'Mars' },
  { difficulty: 3, prompt: 'What is 15% of 200?', choices: ['25', '30', '35'], correct: '30' },
  { difficulty: 3, prompt: 'How many bones are in the adult human body (approx)?', choices: ['186', '206', '226'], correct: '206' },
  // Level 4
  { difficulty: 4, prompt: 'What is 12! / 11!?', choices: ['11', '12', '13'], correct: '12' },
  { difficulty: 4, prompt: 'What is the chemical symbol for gold?', choices: ['Ag', 'Au', 'Fe'], correct: 'Au' },
  { difficulty: 4, prompt: 'What is the square root of 144?', choices: ['10', '12', '14'], correct: '12' },
  { difficulty: 4, prompt: 'In which country did the Renaissance begin?', choices: ['France', 'Germany', 'Italy'], correct: 'Italy' },
  { difficulty: 4, prompt: 'What is 2⁴?', choices: ['14', '16', '18'], correct: '16' },
  { difficulty: 4, prompt: 'What is the chemical symbol for silver?', choices: ['Si', 'Ag', 'Au'], correct: 'Ag' },
  { difficulty: 4, prompt: 'How many sides does a dodecagon have?', choices: ['10', '12', '14'], correct: '12' },
  { difficulty: 4, prompt: 'What is the smallest prime number?', choices: ['0', '1', '2'], correct: '2' },
  { difficulty: 4, prompt: 'Which element has atomic number 6?', choices: ['Nitrogen', 'Carbon', 'Oxygen'], correct: 'Carbon' },
  { difficulty: 4, prompt: 'What is 17 × 3?', choices: ['49', '51', '53'], correct: '51' },
  // Level 5
  { difficulty: 5, prompt: 'What is the derivative of x³?', choices: ['2x²', '3x²', '3x'], correct: '3x²' },
  { difficulty: 5, prompt: 'What is the speed of light in m/s (approx)?', choices: ['3e8', '3e6', '3e10'], correct: '3e8' },
  { difficulty: 5, prompt: 'What is ∫ x dx?', choices: ['x²/2', 'x²', '2x'], correct: 'x²/2' },
  { difficulty: 5, prompt: 'What is the chemical formula for table salt?', choices: ['NaCl', 'KCl', 'CaCl2'], correct: 'NaCl' },
  { difficulty: 5, prompt: 'How many faces does a cube have?', choices: ['4', '6', '8'], correct: '6' },
  { difficulty: 5, prompt: 'What is log₁₀(100)?', choices: ['1', '2', '10'], correct: '2' },
  { difficulty: 5, prompt: 'Which scientist proposed the theory of relativity?', choices: ['Newton', 'Einstein', 'Galileo'], correct: 'Einstein' },
  { difficulty: 5, prompt: 'What is the value of π (pi) to 2 decimal places?', choices: ['3.12', '3.14', '3.16'], correct: '3.14' },
  { difficulty: 5, prompt: 'What is sin(90°)?', choices: ['0', '0.5', '1'], correct: '1' },
  { difficulty: 5, prompt: 'What is the atomic number of oxygen?', choices: ['6', '8', '10'], correct: '8' },
];

async function run() {
  const db = require('../src/db');
  const redis = require('../src/redis');
  await db.init();
  await redis.init();

  const questionService = require('../src/services/questionService');
  const { queryOne } = require('../src/db');

  const existing = queryOne(`SELECT COUNT(*) as count FROM questions`);
  if (existing?.count > 0) {
    console.log('Questions already seeded, skipping.');
    process.exit(0);
    return;
  }

  for (const q of questions) {
    questionService.create({
      difficulty: q.difficulty,
      prompt: q.prompt,
      choices: q.choices,
      correctAnswerHash: hashAnswer(q.correct),
      tags: null,
    });
  }
  console.log(`Seeded ${questions.length} questions.`);
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
