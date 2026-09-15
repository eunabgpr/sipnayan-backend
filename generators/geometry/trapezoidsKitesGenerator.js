const difficultyConfig = require(
  "../arithmetic/difficultyConfig"
);
const {
  generateAdditionalTrapezoidQuestion,
} = require(
  "./additionalGeometryQuestions"
);

function randomInt(min, max) {
  return (
    Math.floor(
      Math.random() * (max - min + 1)
    ) + min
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

function createOptions(
  correctAnswer,
  wrongAnswers
) {
  const uniqueChoices = new Set([
    String(correctAnswer),
  ]);

  for (const wrongAnswer of wrongAnswers) {
    if (
      uniqueChoices.size >= 4
    ) {
      break;
    }

    uniqueChoices.add(
      String(wrongAnswer)
    );
  }

  while (uniqueChoices.size < 4) {
    const fake =
      Number(correctAnswer) +
      randomInt(-20, 20);

    if (
      Number.isFinite(fake) &&
      fake >= 0
    ) {
      uniqueChoices.add(
        String(fake)
      );
    }
  }

  const choices = shuffle([
    ...uniqueChoices,
  ]).slice(0, 4);

  const labels = [
    "A",
    "B",
    "C",
    "D",
  ];

  const options = {};
  let correctOption = "";

  choices.forEach(
    (choice, index) => {
      const label =
        labels[index];

      options[label] = choice;

      if (
        choice ===
        String(correctAnswer)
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

function createTextOptions(
  correctAnswer,
  wrongAnswers
) {
  const choices = shuffle([
    correctAnswer,
    ...wrongAnswers,
  ]);

  const labels = [
    "A",
    "B",
    "C",
    "D",
  ];

  const options = {};
  let correctOption = "";

  choices.forEach(
    (choice, index) => {
      const label =
        labels[index];

      options[label] = choice;

      if (
        choice === correctAnswer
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

function generateTrapezoidDefinition() {
  const correct =
    "Exactly one pair of parallel sides";

  const {
    options,
    correctOption,
  } = createTextOptions(
    correct,
    [
      "Two pairs of parallel sides",
      "Four congruent sides",
      "No parallel sides",
    ]
  );

  return {
    questionText:
      "Which statement correctly describes a trapezoid?",

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Focus on the number of parallel side pairs.",

    signature:
      `trapezoid-definition`,

    diagramType:
      "trapezoid",
  };
}

function generateTrapezoidParts() {
  const correct =
    "The parallel sides";

  const {
    options,
    correctOption,
  } = createTextOptions(
    correct,
    [
      "The nonparallel sides",
      "The diagonals",
      "The opposite angles",
    ]
  );

  return {
    questionText:
      "Which sides of a trapezoid are called the bases?",

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "The bases are the sides marked as parallel.",

    signature:
      `trapezoid-parts:bases`,

    diagramType:
      "trapezoid",
  };
}

function generateIsoscelesBaseAngle() {
  const angle = randomInt(
    35,
    85
  );

  const correct = angle;

  const {
    options,
    correctOption,
  } = createOptions(
    correct,
    [
      180 - angle,
      angle + 10,
      90,
    ]
  );

  return {
    questionText:
      `In an isosceles trapezoid, one base angle is ${angle}°. What is the other base angle on the same base?`,

    optionA: `${options.A}°`,
    optionB: `${options.B}°`,
    optionC: `${options.C}°`,
    optionD: `${options.D}°`,

    correctOption,

    hint:
      "Base angles on the same base are congruent.",

    signature:
      `isosceles-same-base:${angle}`,

    diagramType:
      "isosceles_trapezoid",
  };
}

function generateConsecutiveAngle() {
  const angle = randomInt(
    35,
    85
  );

  const correct =
    180 - angle;

  const {
    options,
    correctOption,
  } = createOptions(
    correct,
    [
      angle,
      90,
      correct - 10,
    ]
  );

  return {
    questionText:
      `An isosceles trapezoid has a base angle of ${angle}°. What is the consecutive angle on the other base?`,

    optionA: `${options.A}°`,
    optionB: `${options.B}°`,
    optionC: `${options.C}°`,
    optionD: `${options.D}°`,

    correctOption,

    hint:
      "Consecutive angles between the parallel bases are supplementary.",

    signature:
      `isosceles-consecutive:${angle}`,

    diagramType:
      "isosceles_trapezoid",
  };
}

function generateTrapezoidMedian() {
  const baseOne =
    randomInt(4, 15) * 2;

  const baseTwo =
    randomInt(4, 15) * 2;

  const correct =
    (baseOne + baseTwo) / 2;

  const {
    options,
    correctOption,
  } = createOptions(
    correct,
    [
      baseOne + baseTwo,
      Math.abs(
        baseOne - baseTwo
      ),
      correct + 2,
    ]
  );

  return {
    questionText:
      `A trapezoid has bases ${baseOne} cm and ${baseTwo} cm. What is the length of its median?`,

    optionA: `${options.A} cm`,
    optionB: `${options.B} cm`,
    optionC: `${options.C} cm`,
    optionD: `${options.D} cm`,

    correctOption,

    hint:
      "The median is the average of the two base lengths.",

    signature:
      `trapezoid-median:${baseOne}:${baseTwo}`,

    diagramType:
      "trapezoid_median",
  };
}

function generateKiteDefinition() {
  const correct =
    "Two distinct pairs of consecutive congruent sides";

  const {
    options,
    correctOption,
  } = createTextOptions(
    correct,
    [
      "Two pairs of opposite congruent sides",
      "Exactly one pair of parallel sides",
      "Four right angles",
    ]
  );

  return {
    questionText:
      "Which statement correctly describes a kite?",

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "The congruent sides are adjacent to one another.",

    signature:
      `kite-definition`,

    diagramType:
      "kite",
  };
}

function generateKiteDiagonalProperty() {
  const correct =
    "The diagonals are perpendicular";

  const {
    options,
    correctOption,
  } = createTextOptions(
    correct,
    [
      "The diagonals are always congruent",
      "The diagonals are parallel",
      "Neither diagonal bisects the other",
    ]
  );

  return {
    questionText:
      "Which property is always true for the diagonals of a kite?",

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Think about the angle formed where the diagonals intersect.",

    signature:
      `kite-diagonal:perpendicular`,

    diagramType:
      "kite_diagonals",
  };
}

function generateKiteArea() {
  const diagonalOne =
    randomInt(4, 15) * 2;

  const diagonalTwo =
    randomInt(4, 15);

  const correct =
    (diagonalOne *
      diagonalTwo) /
    2;

  const {
    options,
    correctOption,
  } = createOptions(
    correct,
    [
      diagonalOne *
        diagonalTwo,
      diagonalOne +
        diagonalTwo,
      correct + 5,
    ]
  );

  return {
    questionText:
      `A kite has diagonals measuring ${diagonalOne} cm and ${diagonalTwo} cm. What is its area?`,

    optionA: `${options.A} cm²`,
    optionB: `${options.B} cm²`,
    optionC: `${options.C} cm²`,
    optionD: `${options.D} cm²`,

    correctOption,

    hint:
      "Use one-half times the product of the diagonals.",

    signature:
      `kite-area:${diagonalOne}:${diagonalTwo}`,

    diagramType:
      "kite_diagonals",
  };
}

function generateMissingKiteDiagonal() {
  const diagonalOne =
    randomInt(4, 12) * 2;

  const diagonalTwo =
    randomInt(4, 12);

  const area =
    (diagonalOne *
      diagonalTwo) /
    2;

  const correct =
    diagonalTwo;

  const {
    options,
    correctOption,
  } = createOptions(
    correct,
    [
      diagonalOne,
      diagonalTwo + 2,
      Math.max(
        1,
        diagonalTwo - 2
      ),
    ]
  );

  return {
    questionText:
      `A kite has an area of ${area} cm². One diagonal is ${diagonalOne} cm. What is the length of the other diagonal?`,

    optionA: `${options.A} cm`,
    optionB: `${options.B} cm`,
    optionC: `${options.C} cm`,
    optionD: `${options.D} cm`,

    correctOption,

    hint:
      "Substitute the known area and diagonal into the kite area formula.",

    signature:
      `kite-missing-diagonal:${area}:${diagonalOne}`,

    diagramType:
      "kite_diagonals",
  };
}

function generateEasyQuestion() {
  const generators = [
    () => generateAdditionalTrapezoidQuestion("Easy"),
    generateTrapezoidDefinition,
    generateTrapezoidParts,
    generateIsoscelesBaseAngle,
    generateKiteDefinition,
    generateKiteDiagonalProperty,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1
    )
  ]();
}

function generateMediumQuestion() {
  const generators = [
    () => generateAdditionalTrapezoidQuestion("Medium"),
    generateIsoscelesBaseAngle,
    generateConsecutiveAngle,
    generateTrapezoidMedian,
    generateKiteArea,
    generateKiteDiagonalProperty,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1
    )
  ]();
}

function generateHardQuestion() {
  const generators = [
    () => generateAdditionalTrapezoidQuestion("Hard"),
    generateConsecutiveAngle,
    generateTrapezoidMedian,
    generateKiteArea,
    generateMissingKiteDiagonal,
  ];

  return generators[
    randomInt(
      0,
      generators.length - 1
    )
  ]();
}

function generateTrapezoidsKites(
  difficulty
) {
  const config =
    difficultyConfig[difficulty];

  if (!config) {
    throw new Error(
      "Invalid difficulty."
    );
  }

  const questions = [];
  const used = new Set();

  let attempts = 0;
  const maxAttempts =
    config.questionCount * 100;

  while (
    questions.length <
      config.questionCount &&
    attempts < maxAttempts
  ) {
    attempts += 1;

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
      used.has(
        question.signature
      )
    ) {
      continue;
    }

    used.add(
      question.signature
    );

    questions.push(
      question
    );
  }

  if (
    questions.length <
    config.questionCount
  ) {
    throw new Error(
      "Unable to generate enough unique geometry questions."
    );
  }

  return questions;
}

module.exports =
  generateTrapezoidsKites;