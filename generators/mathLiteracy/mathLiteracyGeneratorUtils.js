function randomInt(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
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

    [
      shuffled[index],
      shuffled[randomIndex],
    ] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function getQuestionCount(difficulty) {
  switch (difficulty) {
    case "Easy":
      return 10;
    case "Medium":
      return 15;
    case "Hard":
      return 20;
    default:
      throw new Error(
        "Difficulty must be Easy, Medium, or Hard."
      );
  }
}

function createOptions(
  correctAnswer,
  wrongAnswers
) {
  const correctText = String(
    correctAnswer
  );

  const choices = new Set([
    correctText,
  ]);

  for (const wrongAnswer of wrongAnswers) {
    if (choices.size >= 4) {
      break;
    }

    const wrongText = String(
      wrongAnswer
    );

    if (wrongText !== correctText) {
      choices.add(wrongText);
    }
  }

  let fallback = 1;

  while (choices.size < 4) {
    choices.add(
      `${correctText} (${fallback})`
    );
    fallback += 1;
  }

  const shuffledChoices = shuffle(
    [...choices]
  );

  const labels = [
    "A",
    "B",
    "C",
    "D",
  ];

  const options = {};
  let correctOption = "";

  shuffledChoices.forEach(
    (choice, index) => {
      const label = labels[index];

      options[label] = choice;

      if (choice === correctText) {
        correctOption = label;
      }
    }
  );

  return {
    options,
    correctOption,
  };
}

function buildQuestion({
  questionText,
  correctAnswer,
  wrongAnswers,
  hint,
  explanation,
  signature,
}) {
  const {
    options,
    correctOption,
  } = createOptions(
    correctAnswer,
    wrongAnswers
  );

  return {
    questionText,
    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,
    correctOption,
    hint,
    explanation,
    signature,
  };
}

function generateUniqueQuestions({
  difficulty,
  createQuestion,
}) {
  const questionCount =
    getQuestionCount(difficulty);

  const questions = [];
  const usedSignatures = new Set();

  let attempts = 0;

  while (
    questions.length < questionCount &&
    attempts < 2000
  ) {
    attempts += 1;

    const question =
      createQuestion(difficulty);

    if (
      usedSignatures.has(
        question.signature
      )
    ) {
      continue;
    }

    usedSignatures.add(
      question.signature
    );

    questions.push(question);
  }

  if (
    questions.length !== questionCount
  ) {
    throw new Error(
      "Unable to generate enough unique questions."
    );
  }

  return questions;
}

function formatMoney(value) {
  return `₱${Number(value).toFixed(2)}`;
}

module.exports = {
  randomInt,
  getQuestionCount,
  buildQuestion,
  generateUniqueQuestions,
  formatMoney,
};
