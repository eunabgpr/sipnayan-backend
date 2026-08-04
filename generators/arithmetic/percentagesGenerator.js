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
      randomInt(-20, 20);

    if (wrong >= 0) {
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

function generatePercentOfNumber() {
  const percent = randomInt(10, 90);

  const number =
    randomInt(2, 20) * 10;

  const answer =
    (percent * number) / 100;

  const {
    options,
    correctOption,
  } = createOptions(answer);

  return {
    questionText:
      `What is ${percent}% of ${number}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Convert the percent into a fraction over 100.",

    signature:
      `percent:${percent}:${number}`,
  };
}

function generateFractionToPercent() {
  const denominator =
    randomInt(2, 10);

  const numerator =
    randomInt(1, denominator);

  const answer =
    Math.round(
      (numerator /
        denominator) *
        100
    );

  const {
    options,
    correctOption,
  } = createOptions(answer);

  return {
    questionText:
      `Convert ${numerator}/${denominator} to a percentage.`,

    optionA: `${options.A}%`,
    optionB: `${options.B}%`,
    optionC: `${options.C}%`,
    optionD: `${options.D}%`,

    correctOption,

    hint:
      "Multiply the fraction by 100.",

    signature:
      `fraction:${numerator}:${denominator}`,
  };
}

function generateDecimalToPercent() {
  const decimal =
    randomInt(1, 99) / 100;

  const answer =
    decimal * 100;

  const {
    options,
    correctOption,
  } = createOptions(answer);

  return {
    questionText:
      `Convert ${decimal.toFixed(
        2
      )} to a percentage.`,

    optionA: `${options.A}%`,
    optionB: `${options.B}%`,
    optionC: `${options.C}%`,
    optionD: `${options.D}%`,

    correctOption,

    hint:
      "Multiply the decimal by 100.",

    signature:
      `decimal:${decimal}`,
  };
}

function generateEasyQuestion() {
  const generators = [
    generatePercentOfNumber,
    generateFractionToPercent,
    generateDecimalToPercent,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1
    )
  ]();
}

function generatePercentageIncrease() {
  const original = randomInt(20, 200);
  const increase = randomInt(5, 50);

  const answer = Math.round(
    original * (1 + increase / 100)
  );

  const { options, correctOption } =
    createOptions(answer);

  return {
    questionText: `A value of ${original} is increased by ${increase}%. What is the new value?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Increase = Original × (1 + percent/100).",

    signature: `increase:${original}:${increase}`,
  };
}

function generatePercentageDecrease() {
  const original = randomInt(20, 200);
  const decrease = randomInt(5, 50);

  const answer = Math.round(
    original * (1 - decrease / 100)
  );

  const { options, correctOption } =
    createOptions(answer);

  return {
    questionText: `A value of ${original} is decreased by ${decrease}%. What is the new value?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Decrease = Original × (1 - percent/100).",

    signature: `decrease:${original}:${decrease}`,
  };
}

function generateDiscount() {
  const price = randomInt(100, 1000);
  const discount = randomInt(10, 50);

  const answer = Math.round(
    price * (1 - discount / 100)
  );

  const { options, correctOption } =
    createOptions(answer);

  return {
    questionText: `An item costs ₱${price}. It is on ${discount}% discount. What is the sale price?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Subtract the discount from the original price.",

    signature: `discount:${price}:${discount}`,
  };
}

function generateWordProblem() {
  const students = randomInt(20, 60);
  const percent = randomInt(10, 90);

  const answer = Math.round(
    students * percent / 100
  );

  const { options, correctOption } =
    createOptions(answer);

  return {
    questionText: `${percent}% of ${students} students joined the club. How many students joined?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Multiply the total by the percentage over 100.",

    signature: `word:${students}:${percent}`,
  };
}

function generateMediumQuestion() {
  const generators = [
    generatePercentOfNumber,
    generateFractionToPercent,
    generateDecimalToPercent,
    generatePercentageIncrease,
    generatePercentageDecrease,
  ];

  return generators[
    randomInt(0, generators.length - 1)
  ]();
}

function generateHardQuestion() {
  const generators = [
    generatePercentOfNumber,
    generateFractionToPercent,
    generateDecimalToPercent,
    generatePercentageIncrease,
    generatePercentageDecrease,
    generateDiscount,
    generateWordProblem,
  ];

  return generators[
    randomInt(0, generators.length - 1)
  ]();
}

function generatePercentages(difficulty) {
  const config = difficultyConfig[difficulty];

  if (!config) {
    throw new Error(
      "Invalid difficulty."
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

module.exports = generatePercentages;