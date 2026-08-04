const difficultyConfig = require("./difficultyConfig");

function randomInt(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
}

function randomDecimal(min, max, places = 1) {
  const factor = Math.pow(10, places);

  return (
    Math.round(
      (Math.random() * (max - min) + min) *
        factor
    ) / factor
  );
}

function shuffle(items) {
  const shuffled = [...items];

  for (
    let index = shuffled.length - 1;
    index > 0;
    index--
  ) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1)
    );

    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function createOptions(correctAnswer) {
  const answers = new Set([
    correctAnswer.toFixed(1),
  ]);

  while (answers.size < 4) {
    const difference =
      randomDecimal(0.1, 1.5);

    let wrong =
      Math.random() < 0.5
        ? correctAnswer + difference
        : correctAnswer - difference;

    wrong =
      Math.round(wrong * 10) / 10;

    if (wrong >= 0) {
      answers.add(
        wrong.toFixed(1)
      );
    }
  }

  const shuffled = shuffle([
    ...answers,
  ]);

  const labels = [
    "A",
    "B",
    "C",
    "D",
  ];

  const options = {};

  let correctOption = "";

  shuffled.forEach(
    (choice, index) => {
      const label =
        labels[index];

      options[label] = choice;

      if (
        choice ===
        correctAnswer.toFixed(1)
      ) {
        correctOption = label;
      }
    }
  );

  return {
    options,
    correctOption,
  };
}

function generateAddition() {
  const first =
    randomDecimal(1, 20);

  const second =
    randomDecimal(1, 20);

  const answer =
    Math.round(
      (first + second) * 10
    ) / 10;

  const {
    options,
    correctOption,
  } = createOptions(answer);

  return {
    questionText: `What is ${first.toFixed(
      1
    )} + ${second.toFixed(1)}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Align the decimal points before adding.",

    signature: `add:${first}:${second}`,
  };
}

function generateSubtraction() {
  let first =
    randomDecimal(5, 30);

  let second =
    randomDecimal(1, 20);

  if (second > first) {
    [first, second] = [
      second,
      first,
    ];
  }

  const answer =
    Math.round(
      (first - second) * 10
    ) / 10;

  const {
    options,
    correctOption,
  } = createOptions(answer);

  return {
    questionText: `What is ${first.toFixed(
      1
    )} - ${second.toFixed(1)}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Align the decimal points before subtracting.",

    signature: `subtract:${first}:${second}`,
  };
}

function generateComparison() {
  const first =
    randomDecimal(1, 20);

  let second =
    randomDecimal(1, 20);

  while (first === second) {
    second =
      randomDecimal(1, 20);
  }

  const answer =
    first > second
      ? first.toFixed(1)
      : second.toFixed(1);

  const wrong = [
    first.toFixed(1),
    second.toFixed(1),
    "They are equal",
  ].filter(
    (value) =>
      value !== answer
  );

  while (wrong.length < 3) {
    const fake =
      randomDecimal(
        1,
        20
      ).toFixed(1);

    if (
      fake !== answer &&
      !wrong.includes(fake)
    ) {
      wrong.push(fake);
    }
  }

  const choices = [
    answer,
    ...wrong,
  ];

  const shuffled =
    shuffle(choices);

  const labels = [
    "A",
    "B",
    "C",
    "D",
  ];

  const options = {};

  let correctOption = "";

  shuffled.forEach(
    (choice, index) => {
      const label =
        labels[index];

      options[label] = choice;

      if (
        choice === answer
      ) {
        correctOption = label;
      }
    }
  );

  return {
    questionText: `Which decimal is greater: ${first.toFixed(
      1
    )} or ${second.toFixed(1)}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Compare the digits from left to right.",

    signature: `compare:${first}:${second}`,
  };
}

function generateEasyQuestion() {
  const generators = [
    generateAddition,
    generateSubtraction,
    generateComparison,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1
    )
  ]();
}


function generateMultiplication() {
  const first = randomDecimal(1, 12);
  const second = randomDecimal(1, 10);

  const answer =
    Math.round((first * second) * 10) / 10;

  const { options, correctOption } =
    createOptions(answer);

  return {
    questionText: `What is ${first.toFixed(1)} × ${second.toFixed(1)}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Multiply as whole numbers first, then place the decimal point.",

    signature: `multiply:${first}:${second}`,
  };
}

function generateDivision() {
  const divisor = randomDecimal(1, 10);

  const answer = randomDecimal(1, 10);

  const dividend =
    Math.round((divisor * answer) * 10) / 10;

  const { options, correctOption } =
    createOptions(answer);

  return {
    questionText: `What is ${dividend.toFixed(1)} ÷ ${divisor.toFixed(1)}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Think of the multiplication fact that gives the dividend.",

    signature: `divide:${dividend}:${divisor}`,
  };
}

function generateRounding() {
  const number = randomDecimal(1, 99, 2);

  const answer =
    (Math.round(number * 10) / 10).toFixed(1);

  const wrong = [];

  while (wrong.length < 3) {
    const fake =
      randomDecimal(1, 99).toFixed(1);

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
    questionText: `Round ${number.toFixed(2)} to the nearest tenth.`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Look at the hundredths place before rounding.",

    signature: `round:${number}`,
  };
}

function generateMediumQuestion() {
  const generators = [
    generateAddition,
    generateSubtraction,
    generateMultiplication,
    generateDivision,
    generateComparison,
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
    generateAddition,
    generateSubtraction,
    generateMultiplication,
    generateDivision,
    generateComparison,
    generateRounding,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1,
    )
  ]();
}

function generateDecimals(difficulty) {
  const config = difficultyConfig[difficulty];

  if (!config) {
    throw new Error("Invalid difficulty.");
  }

  const questions = [];
  const used = new Set();

  while (questions.length < config.questionCount) {
    let question;

    switch (difficulty) {
      case "Easy":
        question = generateEasyQuestion();
        break;

      case "Medium":
        question = generateMediumQuestion();
        break;

      case "Hard":
        question = generateHardQuestion();
        break;

      default:
        throw new Error("Invalid difficulty.");
    }

    if (used.has(question.signature)) {
      continue;
    }

    used.add(question.signature);
    questions.push(question);
  }

  return questions;
}

module.exports = generateDecimals;