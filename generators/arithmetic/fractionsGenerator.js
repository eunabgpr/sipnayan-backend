const difficultyConfig = require("./difficultyConfig");

const {
  randomInt,
  randomFraction,
  equivalentFraction,
  simplifyFraction,
  compareFractions,
  fractionToString,
} = require("./fractionHelpers");

function shuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
}

function createOptions(correctAnswer, wrongAnswers) {
  const choices = [
    correctAnswer,
    ...wrongAnswers,
  ];

  const shuffled = shuffle(choices);

  const labels = ["A", "B", "C", "D"];

  const options = {};

  let correctOption = "";

  shuffled.forEach((choice, index) => {
    const label = labels[index];

    options[label] = choice;

    if (choice === correctAnswer) {
      correctOption = label;
    }
  });

  return {
    options,
    correctOption,
  };
}

function generateEquivalentFraction() {
  const fraction = randomFraction();

  const answer = equivalentFraction(
    fraction.numerator,
    fraction.denominator,
  );

  const correct = fractionToString(
    answer.numerator,
    answer.denominator,
  );

  const wrong = [];

  while (wrong.length < 3) {
    const fake = randomFraction();

    const value = fractionToString(
      fake.numerator,
      fake.denominator,
    );

    if (
      value !== correct &&
      !wrong.includes(value)
    ) {
      wrong.push(value);
    }
  }

  const {
    options,
    correctOption,
  } = createOptions(correct, wrong);

  return {
    questionText:
      `Which fraction is equivalent to ${fractionToString(
        fraction.numerator,
        fraction.denominator,
      )}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Multiply the numerator and denominator by the same number.",

    signature:
      `equivalent:${fraction.numerator}:${fraction.denominator}`,
  };
}

function generateSimplifyFraction() {
  const base = randomFraction();

  const expanded = equivalentFraction(
    base.numerator,
    base.denominator,
  );

  const correct = fractionToString(
    base.numerator,
    base.denominator,
  );

  const wrong = [];

  while (wrong.length < 3) {
    const fake = randomFraction();

    const value = fractionToString(
      fake.numerator,
      fake.denominator,
    );

    if (
      value !== correct &&
      !wrong.includes(value)
    ) {
      wrong.push(value);
    }
  }

  const {
    options,
    correctOption,
  } = createOptions(correct, wrong);

  return {
    questionText:
      `Simplify ${fractionToString(
        expanded.numerator,
        expanded.denominator,
      )}.`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Divide the numerator and denominator by their greatest common factor.",

    signature:
      `simplify:${expanded.numerator}:${expanded.denominator}`,
  };
}

function generateCompareFraction() {
  let first = randomFraction();
  let second = randomFraction();

  while (compareFractions(first, second) === 0) {
    second = randomFraction();
  }

  const firstText = fractionToString(
    first.numerator,
    first.denominator,
  );

  const secondText = fractionToString(
    second.numerator,
    second.denominator,
  );

  const answer =
    compareFractions(first, second) > 0
      ? firstText
      : secondText;

  const wrong = [];

  if (firstText !== answer) wrong.push(firstText);
  if (secondText !== answer) wrong.push(secondText);

  wrong.push("They are equal");

  while (wrong.length < 3) {
    const fake = randomFraction();

    const fakeText = fractionToString(
      fake.numerator,
      fake.denominator,
    );

    if (
      fakeText !== answer &&
      !wrong.includes(fakeText)
    ) {
      wrong.push(fakeText);
    }
  }

  const { options, correctOption } =
    createOptions(answer, wrong);

  return {
    questionText:
      `Which fraction is greater: ${firstText} or ${secondText}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint: "Compare the values of the two fractions.",

    signature: `compare:${firstText}:${secondText}`,
  };
}

function generateAddFractions() {
  const denominator = randomInt(2, 12);

  const numerator1 = randomInt(1, denominator - 1);
  const numerator2 = randomInt(
    1,
    denominator - numerator1,
  );

  const answer = `${numerator1 + numerator2}/${denominator}`;

  const wrong = [];

  while (wrong.length < 3) {
    const fake =
      `${randomInt(1, denominator)}/${denominator}`;

    if (
      fake !== answer &&
      !wrong.includes(fake)
    ) {
      wrong.push(fake);
    }
  }

  const { options, correctOption } =
    createOptions(answer, wrong);

  return {
    questionText:
      `What is ${numerator1}/${denominator} + ${numerator2}/${denominator}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Add the numerators because the denominators are the same.",

    signature:
      `add:${numerator1}:${numerator2}:${denominator}`,
  };
}

function generateSubtractFractions() {
  const denominator = randomInt(2, 12);

  let numerator1 = randomInt(2, denominator);

  let numerator2 = randomInt(
    1,
    numerator1 - 1,
  );

  const answer =
    `${numerator1 - numerator2}/${denominator}`;

  const wrong = [];

  while (wrong.length < 3) {
    const fake =
      `${randomInt(1, denominator)}/${denominator}`;

    if (
      fake !== answer &&
      !wrong.includes(fake)
    ) {
      wrong.push(fake);
    }
  }

  const { options, correctOption } =
    createOptions(answer, wrong);

  return {
    questionText:
      `What is ${numerator1}/${denominator} - ${numerator2}/${denominator}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Subtract the numerators because the denominators are the same.",

    signature:
      `subtract:${numerator1}:${numerator2}:${denominator}`,
  };
}

function generateEasyQuestion() {
 const generators = [
  generateEquivalentFraction,
  generateSimplifyFraction,
  generateCompareFraction,
  generateAddFractions,
  generateSubtractFractions,
];

  return generators[
    randomInt(0, generators.length - 1)
  ]();
}

function generateFractions(difficulty) {
  const config =
    difficultyConfig[difficulty];

  if (!config) {
    throw new Error(
      "Invalid difficulty.",
    );
  }

  const questions = [];
  const used = new Set();

  while (
    questions.length < config.questionCount
  ) {
    const question =
      generateEasyQuestion();

    if (
      used.has(question.signature)
    ) {
      continue;
    }

    used.add(question.signature);

    questions.push(question);
  }

  return questions;
}

module.exports = generateFractions;