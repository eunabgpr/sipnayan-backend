const difficultyConfig = require("./difficultyConfig");

function randomInt(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1),
  ) + min;
}

function shuffle(items) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1),
    );

    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function createOptions(correctAnswer) {
  const choices = new Set([correctAnswer]);

  while (choices.size < 4) {
    const difference = randomInt(1, 10);

    const wrongAnswer =
      Math.random() < 0.5
        ? correctAnswer + difference
        : correctAnswer - difference;

    if (wrongAnswer >= 0) {
      choices.add(wrongAnswer);
    }
  }

  const shuffledChoices = shuffle([...choices]);
  const labels = ["A", "B", "C", "D"];

  const options = {};
  let correctOption = "";

  shuffledChoices.forEach((choice, index) => {
    const label = labels[index];

    options[label] = String(choice);

    if (choice === correctAnswer) {
      correctOption = label;
    }
  });

  return {
    options,
    correctOption,
  };
}

function generateAddition(config) {
  const firstNumber = randomInt(
    config.minValue,
    config.maxValue,
  );

  const secondNumber = randomInt(
    config.minValue,
    config.maxValue,
  );

  return {
    questionText:
      `What is ${firstNumber} + ${secondNumber}?`,
    correctAnswer: firstNumber + secondNumber,
    hint:
      "Add the ones digits first, then add the tens digits.",
    signature:
      `addition:${firstNumber}:${secondNumber}`,
  };
}

function generateSubtraction(config) {
  let firstNumber = randomInt(
    config.minValue,
    config.maxValue,
  );

  let secondNumber = randomInt(
    config.minValue,
    config.maxValue,
  );

  if (secondNumber > firstNumber) {
    [firstNumber, secondNumber] = [
      secondNumber,
      firstNumber,
    ];
  }

  return {
    questionText:
      `What is ${firstNumber} - ${secondNumber}?`,
    correctAnswer: firstNumber - secondNumber,
    hint:
      "Subtract from right to left. Borrow when needed.",
    signature:
      `subtraction:${firstNumber}:${secondNumber}`,
  };
}

function generateMultiplication(config) {
  const maxMultiplier =
    config.maxValue > 100 ? 20 : 12;

  const firstNumber = randomInt(2, maxMultiplier);
  const secondNumber = randomInt(2, maxMultiplier);

  return {
    questionText:
      `What is ${firstNumber} × ${secondNumber}?`,
    correctAnswer: firstNumber * secondNumber,
    hint:
      "Use multiplication facts or repeated addition.",
    signature:
      `multiplication:${firstNumber}:${secondNumber}`,
  };
}

function generateDivision(config) {
  const divisor = randomInt(2, 20);
  const answer = randomInt(2, 20);
  const dividend = divisor * answer;

  return {
    questionText:
      `What is ${dividend} ÷ ${divisor}?`,
    correctAnswer: answer,
    hint:
      "Think of the multiplication fact that gives the dividend.",
    signature:
      `division:${dividend}:${divisor}`,
  };
}

function generateByOperation(operation, config) {
  switch (operation) {
    case "addition":
      return generateAddition(config);

    case "subtraction":
      return generateSubtraction(config);

    case "multiplication":
      return generateMultiplication(config);

    case "division":
      return generateDivision(config);

    default:
      throw new Error(
        `Unsupported operation: ${operation}`,
      );
  }
}

function generateBasicOperations(difficulty) {
  const config = difficultyConfig[difficulty];

  if (!config) {
    throw new Error(
      "Difficulty must be Easy, Medium, or Hard.",
    );
  }

  const questions = [];
  const usedSignatures = new Set();

  while (
    questions.length < config.questionCount
  ) {
    const operation =
      config.operations[
        randomInt(0, config.operations.length - 1)
      ];

    const generated = generateByOperation(
      operation,
      config,
    );

    if (
      usedSignatures.has(generated.signature)
    ) {
      continue;
    }

    usedSignatures.add(generated.signature);

    const {
      options,
      correctOption,
    } = createOptions(
      generated.correctAnswer,
    );

    questions.push({
      questionText: generated.questionText,
      optionA: options.A,
      optionB: options.B,
      optionC: options.C,
      optionD: options.D,
      correctOption,
      hint: generated.hint,
      signature: generated.signature,
    });
  }

  return questions;
}

module.exports = generateBasicOperations;