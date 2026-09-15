function randomInt(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
}

const {
  generateAdditionalSolvingQuestion,
} = require("./additionalAlgebraQuestions");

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

const DIFFICULTY_CONFIG = {
  Easy: {
    questionCount: 10,
    rootLimit: 8,
    questionTypes: [
      "factoring",
      "squareRoot",
      "additional",
    ],
  },

  Medium: {
    questionCount: 15,
    rootLimit: 12,
    questionTypes: [
      "factoring",
      "squareRoot",
      "quadraticFormula",
      "discriminant",
      "additional",
    ],
  },

  Hard: {
    questionCount: 20,
    rootLimit: 18,
    questionTypes: [
      "factoring",
      "squareRoot",
      "quadraticFormula",
      "discriminant",
      "sumOfRoots",
      "productOfRoots",
      "additional",
    ],
  },
};

function formatCoefficient(
  coefficient,
  variable
) {
  if (coefficient === 0) {
    return "";
  }

  if (coefficient === 1) {
    return variable;
  }

  if (coefficient === -1) {
    return `-${variable}`;
  }

  return `${coefficient}${variable}`;
}

function formatPolynomial(
  a,
  b,
  c
) {
  let expression =
    formatCoefficient(
      a,
      "x²"
    );

  if (b !== 0) {
    expression +=
      b > 0
        ? ` + ${formatCoefficient(
            b,
            "x"
          )}`
        : ` - ${formatCoefficient(
            Math.abs(b),
            "x"
          )}`;
  }

  if (c !== 0) {
    expression +=
      c > 0
        ? ` + ${c}`
        : ` - ${Math.abs(c)}`;
  }

  return expression;
}

function formatRootPair(
  firstRoot,
  secondRoot
) {
  const sortedRoots = [
    firstRoot,
    secondRoot,
  ].sort(
    (first, second) =>
      first - second
  );

  if (
    sortedRoots[0] ===
    sortedRoots[1]
  ) {
    return `x = ${sortedRoots[0]}`;
  }

  return (
    `x = ${sortedRoots[0]} ` +
    `or x = ${sortedRoots[1]}`
  );
}

function createStringOptions(
  correctAnswer,
  wrongAnswers
) {
  const choices = new Set([
    String(correctAnswer),
  ]);

  for (const wrongAnswer of wrongAnswers) {
    if (choices.size >= 4) {
      break;
    }

    choices.add(
      String(wrongAnswer)
    );
  }

  let fallback = 1;

  while (choices.size < 4) {
    choices.add(
      `No real solution ${fallback}`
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

function generateDistinctRoots(
  rootLimit
) {
  let firstRoot = randomInt(
    -rootLimit,
    rootLimit
  );

  let secondRoot = randomInt(
    -rootLimit,
    rootLimit
  );

  while (
    firstRoot === 0 ||
    secondRoot === 0 ||
    firstRoot === secondRoot
  ) {
    firstRoot = randomInt(
      -rootLimit,
      rootLimit
    );

    secondRoot = randomInt(
      -rootLimit,
      rootLimit
    );
  }

  return {
    firstRoot,
    secondRoot,
  };
}

function generateFactoringQuestion(
  config
) {
  const {
    firstRoot,
    secondRoot,
  } = generateDistinctRoots(
    config.rootLimit
  );

  const b =
    -(firstRoot + secondRoot);

  const c =
    firstRoot * secondRoot;

  const equation =
    `${formatPolynomial(
      1,
      b,
      c
    )} = 0`;

  const correctAnswer =
    formatRootPair(
      firstRoot,
      secondRoot
    );

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      formatRootPair(
        -firstRoot,
        -secondRoot
      ),
      formatRootPair(
        firstRoot + 1,
        secondRoot + 1
      ),
      formatRootPair(
        firstRoot,
        -secondRoot
      ),
    ]
  );

  return {
    questionText:
      `Solve ${equation}.`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Find two numbers whose sum is the coefficient of x and whose product is the constant term.",

    explanation:
      `The equation factors using roots ${firstRoot} and ${secondRoot}. Therefore, the solutions are ${correctAnswer}.`,

    signature:
      `quadratic-factoring:${firstRoot}:${secondRoot}`,
  };
}

function generateSquareRootQuestion(
  config
) {
  let root = randomInt(
    2,
    config.rootLimit
  );

  const square = root * root;

  const shift = randomInt(
    -config.rootLimit,
    config.rootLimit
  );

  const correctAnswer =
    formatRootPair(
      shift - root,
      shift + root
    );

  const equation =
    shift === 0
      ? `x² = ${square}`
      : shift > 0
        ? `(x - ${shift})² = ${square}`
        : `(x + ${Math.abs(
            shift
          )})² = ${square}`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      `x = ${shift + root}`,
      `x = ${shift - root}`,
      formatRootPair(
        -shift - root,
        -shift + root
      ),
    ]
  );

  return {
    questionText:
      `Solve ${equation}.`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Take the positive and negative square roots of both sides.",

    explanation:
      `Taking square roots gives x - (${shift}) = ±${root}. Therefore, ${correctAnswer}.`,

    signature:
      `quadratic-square-root:${root}:${shift}`,
  };
}

function generateQuadraticFormulaQuestion(
  config
) {
  const {
    firstRoot,
    secondRoot,
  } = generateDistinctRoots(
    config.rootLimit
  );

  const a = randomInt(1, 4);

  const b =
    -a *
    (firstRoot + secondRoot);

  const c =
    a *
    firstRoot *
    secondRoot;

  const equation =
    `${formatPolynomial(
      a,
      b,
      c
    )} = 0`;

  const correctAnswer =
    formatRootPair(
      firstRoot,
      secondRoot
    );

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      formatRootPair(
        -firstRoot,
        -secondRoot
      ),
      formatRootPair(
        firstRoot + 1,
        secondRoot - 1
      ),
      formatRootPair(
        -firstRoot,
        secondRoot
      ),
    ]
  );

  return {
    questionText:
      `Use the quadratic formula to solve ${equation}.`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Use x = (-b ± √(b² - 4ac)) / 2a.",

    explanation:
      `Substitute a = ${a}, b = ${b}, and c = ${c} into the quadratic formula. The solutions simplify to ${correctAnswer}.`,

    signature:
      `quadratic-formula:${a}:${b}:${c}`,
  };
}

function generateDiscriminantQuestion(
  config
) {
  const a = randomInt(1, 5);
  const b = randomInt(
    -config.rootLimit,
    config.rootLimit
  );
  const c = randomInt(
    -config.rootLimit,
    config.rootLimit
  );

  const discriminant =
    b * b - 4 * a * c;

  let correctAnswer;

  if (discriminant > 0) {
    correctAnswer =
      "The equation has two distinct real solutions.";
  } else if (discriminant === 0) {
    correctAnswer =
      "The equation has one repeated real solution.";
  } else {
    correctAnswer =
      "The equation has no real solutions.";
  }

  const equation =
    `${formatPolynomial(
      a,
      b,
      c
    )} = 0`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      "The equation has two distinct real solutions.",
      "The equation has one repeated real solution.",
      "The equation has no real solutions.",
      "The equation is linear.",
    ]
  );

  return {
    questionText:
      `Based on the discriminant, how many real solutions does ${equation} have?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Calculate b² - 4ac.",

    explanation:
      `The discriminant is ${b}² - 4(${a})(${c}) = ${discriminant}. Therefore, ${correctAnswer.toLowerCase()}`,

    signature:
      `quadratic-discriminant:${a}:${b}:${c}`,
  };
}

function generateSumOfRootsQuestion(
  config
) {
  const a = randomInt(1, 6);

  const sum = randomInt(
    -config.rootLimit,
    config.rootLimit
  );

  const product = randomInt(
    -config.rootLimit,
    config.rootLimit
  );

  const b = -a * sum;
  const c = a * product;

  const equation =
    `${formatPolynomial(
      a,
      b,
      c
    )} = 0`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    String(sum),
    [
      String(-sum),
      String(product),
      String(-product),
    ]
  );

  return {
    questionText:
      `What is the sum of the roots of ${equation}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "For ax² + bx + c = 0, the sum of the roots is -b/a.",

    explanation:
      `The sum of the roots is -b/a = -(${b})/${a} = ${sum}.`,

    signature:
      `quadratic-sum:${a}:${b}:${c}`,
  };
}

function generateProductOfRootsQuestion(
  config
) {
  const a = randomInt(1, 6);

  const sum = randomInt(
    -config.rootLimit,
    config.rootLimit
  );

  const product = randomInt(
    -config.rootLimit,
    config.rootLimit
  );

  const b = -a * sum;
  const c = a * product;

  const equation =
    `${formatPolynomial(
      a,
      b,
      c
    )} = 0`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    String(product),
    [
      String(-product),
      String(sum),
      String(-sum),
    ]
  );

  return {
    questionText:
      `What is the product of the roots of ${equation}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "For ax² + bx + c = 0, the product of the roots is c/a.",

    explanation:
      `The product of the roots is c/a = ${c}/${a} = ${product}.`,

    signature:
      `quadratic-product:${a}:${b}:${c}`,
  };
}

function generateByType(
  type,
  config
) {
  switch (type) {
    case "additional":
      return generateAdditionalSolvingQuestion(
        config.difficulty || "Easy"
      );

    case "factoring":
      return generateFactoringQuestion(
        config
      );

    case "squareRoot":
      return generateSquareRootQuestion(
        config
      );

    case "quadraticFormula":
      return generateQuadraticFormulaQuestion(
        config
      );

    case "discriminant":
      return generateDiscriminantQuestion(
        config
      );

    case "sumOfRoots":
      return generateSumOfRootsQuestion(
        config
      );

    case "productOfRoots":
      return generateProductOfRootsQuestion(
        config
      );

    default:
      throw new Error(
        `Unsupported quadratic-equation question type: ${type}`
      );
  }
}

function generateSolvingQuadraticEquations(
  difficulty
) {
  const config =
    DIFFICULTY_CONFIG[difficulty];

  if (!config) {
    throw new Error(
      "Difficulty must be Easy, Medium, or Hard."
    );
  }

  config.difficulty = difficulty;

  const questions = [];
  const usedSignatures = new Set();

  let attempts = 0;

  while (
    questions.length <
      config.questionCount &&
    attempts < 1000
  ) {
    attempts += 1;

    const type =
      config.questionTypes[
        randomInt(
          0,
          config.questionTypes.length - 1
        )
      ];

    const question =
      generateByType(
        type,
        config
      );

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
    questions.length !==
    config.questionCount
  ) {
    throw new Error(
      "Unable to generate enough unique quadratic-equation questions."
    );
  }

  return questions;
}

module.exports =
  generateSolvingQuadraticEquations;