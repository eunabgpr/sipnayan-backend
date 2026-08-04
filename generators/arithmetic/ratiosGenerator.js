const difficultyConfig = require("./difficultyConfig");

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(items) {
  const array = [...items];

  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
}

function createOptions(correctAnswer) {
  const answers = new Set([String(correctAnswer)]);

  while (answers.size < 4) {
    const wrong =
      Number(correctAnswer) +
      randomInt(-5, 5);

    if (wrong > 0) {
      answers.add(String(wrong));
    }
  }

  const choices = shuffle([...answers]);

  const labels = ["A", "B", "C", "D"];

  const options = {};

  let correctOption = "";

  choices.forEach((choice, index) => {
    const label = labels[index];

    options[label] = choice;

    if (choice === String(correctAnswer)) {
      correctOption = label;
    }
  });

  return {
    options,
    correctOption,
  };
}

function gcd(a, b) {
  while (b !== 0) {
    const temp = b;

    b = a % b;

    a = temp;
  }

  return a;
}

function generateSimplifyRatio() {
  const factor = randomInt(2, 6);

  const first = randomInt(2, 12);

  const second = randomInt(2, 12);

  const left = first * factor;

  const right = second * factor;

  const answer = `${first}:${second}`;

  const wrong = [];

  while (wrong.length < 3) {
    const a = randomInt(1, 12);

    const b = randomInt(1, 12);

    const value = `${a}:${b}`;

    if (
      value !== answer &&
      !wrong.includes(value)
    ) {
      wrong.push(value);
    }
  }

  const choices = shuffle([
    answer,
    ...wrong,
  ]);

  const labels = ["A", "B", "C", "D"];

  const options = {};

  let correctOption = "";

  choices.forEach((choice, index) => {
    const label = labels[index];

    options[label] = choice;

    if (choice === answer) {
      correctOption = label;
    }
  });

  return {
    questionText:
      `Simplify the ratio ${left}:${right}.`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Divide both numbers by their greatest common factor.",

    signature:
      `simplify:${left}:${right}`,
  };
}

function generateEquivalentRatio() {
  const first = randomInt(1, 8);

  const second = randomInt(1, 8);

  const multiplier = randomInt(2, 5);

  const answer =
    `${first * multiplier}:${second * multiplier}`;

  const wrong = [];

  while (wrong.length < 3) {
    const fake =
      `${randomInt(2, 20)}:${randomInt(2, 20)}`;

    if (
      fake !== answer &&
      !wrong.includes(fake)
    ) {
      wrong.push(fake);
    }
  }

  const choices = shuffle([
    answer,
    ...wrong,
  ]);

  const labels = ["A", "B", "C", "D"];

  const options = {};

  let correctOption = "";

  choices.forEach((choice, index) => {
    const label = labels[index];

    options[label] = choice;

    if (choice === answer) {
      correctOption = label;
    }
  });

  return {
    questionText:
      `Which ratio is equivalent to ${first}:${second}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Multiply both terms by the same number.",

    signature:
      `equivalent:${first}:${second}`,
  };
}

function generateMissingRatio() {
  const first = randomInt(1, 10);

  const second = randomInt(1, 10);

  const multiplier = randomInt(2, 5);

  const missing =
    first * multiplier;

  const given =
    second * multiplier;

  const answer = missing;

  const {
    options,
    correctOption,
  } = createOptions(answer);

  return {
    questionText:
      `Complete the ratio: ${first}:${second} = x:${given}`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Multiply both terms by the same number.",

    signature:
      `missing:${first}:${second}:${given}`,
  };
}

function generateEasyQuestion() {
  const generators = [
    generateSimplifyRatio,
    generateEquivalentRatio,
    generateMissingRatio,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1
    )
  ]();
}

function generateCompareRatio() {
  const firstA = randomInt(1, 10);
  const firstB = randomInt(1, 10);

  let secondA = randomInt(1, 10);
  let secondB = randomInt(1, 10);

  while (
    firstA * secondB ===
    secondA * firstB
  ) {
    secondA = randomInt(1, 10);
    secondB = randomInt(1, 10);
  }

  const firstValue = firstA / firstB;
  const secondValue = secondA / secondB;

  const answer =
    firstValue > secondValue
      ? `${firstA}:${firstB}`
      : `${secondA}:${secondB}`;

  const wrong = [];

  if (answer !== `${firstA}:${firstB}`) {
    wrong.push(`${firstA}:${firstB}`);
  }

  if (answer !== `${secondA}:${secondB}`) {
    wrong.push(`${secondA}:${secondB}`);
  }

  wrong.push("They are equal");

  while (wrong.length < 3) {
    const fake =
      `${randomInt(1, 10)}:${randomInt(1, 10)}`;

    if (
      fake !== answer &&
      !wrong.includes(fake)
    ) {
      wrong.push(fake);
    }
  }

  const choices = shuffle([
    answer,
    ...wrong,
  ]);

  const labels = ["A", "B", "C", "D"];

  const options = {};

  let correctOption = "";

  choices.forEach((choice, index) => {
    const label = labels[index];

    options[label] = choice;

    if (choice === answer) {
      correctOption = label;
    }
  });

  return {
    questionText:
      `Which ratio is greater: ${firstA}:${firstB} or ${secondA}:${secondB}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Compare the values of the two ratios.",

    signature:
      `compare:${firstA}:${firstB}:${secondA}:${secondB}`,
  };
}

function generateWordProblem() {
  const boys = randomInt(2, 12);
  const girls = randomInt(2, 12);

  const answer = `${boys}:${girls}`;

  const wrong = [];

  while (wrong.length < 3) {
    const fake =
      `${randomInt(1, 12)}:${randomInt(1, 12)}`;

    if (
      fake !== answer &&
      !wrong.includes(fake)
    ) {
      wrong.push(fake);
    }
  }

  const choices = shuffle([
    answer,
    ...wrong,
  ]);

  const labels = ["A", "B", "C", "D"];

  const options = {};

  let correctOption = "";

  choices.forEach((choice, index) => {
    const label = labels[index];

    options[label] = choice;

    if (choice === answer) {
      correctOption = label;
    }
  });

  return {
    questionText:
      `A class has ${boys} boys and ${girls} girls. What is the ratio of boys to girls?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Write the ratio in the order asked.",

    signature:
      `word:${boys}:${girls}`,
  };
}

function generateMediumQuestion() {
  const generators = [
    generateSimplifyRatio,
    generateEquivalentRatio,
    generateMissingRatio,
    generateCompareRatio,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1,
    )
  ]();
}

function generateHardQuestion() {
  const generators = [
    generateSimplifyRatio,
    generateEquivalentRatio,
    generateMissingRatio,
    generateCompareRatio,
    generateWordProblem,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1,
    )
  ]();
}

function generateRatios(difficulty) {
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
    questions.length <
    config.questionCount
  ) {
    let question;

    switch (difficulty) {
      case "Easy":
        question =
          generateEasyQuestion();
        break;

      case "Medium":
        question =
          generateMediumQuestion();
        break;

      case "Hard":
        question =
          generateHardQuestion();
        break;

      default:
        throw new Error(
          "Invalid difficulty."
        );
    }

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

module.exports = generateRatios;