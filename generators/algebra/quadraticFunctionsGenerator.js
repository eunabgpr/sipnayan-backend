function randomInt(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
}

const {
  generateAdditionalQuadraticFunctionQuestion,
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
    maxCoefficient: 3,
    maxShift: 5,
    questionTypes: [
      "vertex",
      "axis",
      "opening",
      "translation",
      "additional",
    ],
  },

  Medium: {
    questionCount: 15,
    maxCoefficient: 5,
    maxShift: 8,
    questionTypes: [
      "vertex",
      "axis",
      "opening",
      "translation",
      "minimumMaximum",
      "evaluate",
      "additional",
    ],
  },

  Hard: {
    questionCount: 20,
    maxCoefficient: 8,
    maxShift: 12,
    questionTypes: [
      "vertex",
      "axis",
      "opening",
      "translation",
      "minimumMaximum",
      "evaluate",
      "standardFormVertex",
      "modeling",
      "additional",
    ],
  },
};

function formatSignedNumber(value) {
  if (value >= 0) {
    return `+ ${value}`;
  }

  return `- ${Math.abs(value)}`;
}

function formatVertexFactor(h) {
  if (h === 0) {
    return "x";
  }

  if (h > 0) {
    return `(x - ${h})`;
  }

  return `(x + ${Math.abs(h)})`;
}

function formatQuadraticFunction(
  a,
  h,
  k
) {
  const factor =
    formatVertexFactor(h);

  let leadingPart;

  if (a === 1) {
    leadingPart = `${factor}²`;
  } else if (a === -1) {
    leadingPart = `-${factor}²`;
  } else {
    leadingPart =
      `${a}${factor}²`;
  }

  if (k === 0) {
    return `f(x) = ${leadingPart}`;
  }

  return (
    `f(x) = ${leadingPart} ` +
    formatSignedNumber(k)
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
      `${correctAnswer} (${fallback})`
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

function generateNonZeroCoefficient(
  maxCoefficient
) {
  let coefficient = 0;

  while (coefficient === 0) {
    coefficient = randomInt(
      -maxCoefficient,
      maxCoefficient
    );
  }

  return coefficient;
}

function generateVertexQuestion(
  config
) {
  const a =
    generateNonZeroCoefficient(
      config.maxCoefficient
    );

  const h = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const k = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const functionText =
    formatQuadraticFunction(
      a,
      h,
      k
    );

  const correctAnswer =
    `(${h}, ${k})`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      `(${-h}, ${k})`,
      `(${h}, ${-k})`,
      `(${-h}, ${-k})`,
    ]
  );

  return {
    questionText:
      `What is the vertex of ${functionText}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "In vertex form f(x) = a(x - h)² + k, the vertex is (h, k).",

    explanation:
      `The function is already in vertex form. Therefore, h = ${h} and k = ${k}, so the vertex is (${h}, ${k}).`,

    signature:
      `quadratic-vertex:${a}:${h}:${k}`,
  };
}

function generateAxisQuestion(
  config
) {
  const a =
    generateNonZeroCoefficient(
      config.maxCoefficient
    );

  const h = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const k = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const functionText =
    formatQuadraticFunction(
      a,
      h,
      k
    );

  const correctAnswer =
    `x = ${h}`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      `x = ${-h}`,
      `y = ${h}`,
      `y = ${k}`,
    ]
  );

  return {
    questionText:
      `What is the axis of symmetry of ${functionText}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "The axis of symmetry of f(x) = a(x - h)² + k is x = h.",

    explanation:
      `The horizontal coordinate of the vertex is ${h}. Therefore, the axis of symmetry is x = ${h}.`,

    signature:
      `quadratic-axis:${a}:${h}:${k}`,
  };
}

function generateOpeningQuestion(
  config
) {
  const a =
    generateNonZeroCoefficient(
      config.maxCoefficient
    );

  const h = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const k = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const functionText =
    formatQuadraticFunction(
      a,
      h,
      k
    );

  const correctAnswer =
    a > 0
      ? "The parabola opens upward."
      : "The parabola opens downward.";

  const wrongAnswer =
    a > 0
      ? "The parabola opens downward."
      : "The parabola opens upward.";

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      wrongAnswer,
      "The graph is a straight line.",
      "The graph opens sideways.",
    ]
  );

  return {
    questionText:
      `How does the graph of ${functionText} open?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Check whether the coefficient a is positive or negative.",

    explanation:
      a > 0
        ? `The coefficient a = ${a} is positive, so the parabola opens upward.`
        : `The coefficient a = ${a} is negative, so the parabola opens downward.`,

    signature:
      `quadratic-opening:${a}:${h}:${k}`,
  };
}

function generateTranslationQuestion(
  config
) {
  const h = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const k = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const functionText =
    formatQuadraticFunction(
      1,
      h,
      k
    );

  const horizontal =
    h > 0
      ? `${h} units right`
      : h < 0
        ? `${Math.abs(h)} units left`
        : "no horizontal movement";

  const vertical =
    k > 0
      ? `${k} units up`
      : k < 0
        ? `${Math.abs(k)} units down`
        : "no vertical movement";

  const correctAnswer =
    `${horizontal} and ${vertical}`;

  const wrongHorizontal =
    h > 0
      ? `${h} units left`
      : h < 0
        ? `${Math.abs(h)} units right`
        : "no horizontal movement";

  const wrongVertical =
    k > 0
      ? `${k} units down`
      : k < 0
        ? `${Math.abs(k)} units up`
        : "no vertical movement";

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      `${wrongHorizontal} and ${vertical}`,
      `${horizontal} and ${wrongVertical}`,
      `${wrongHorizontal} and ${wrongVertical}`,
    ]
  );

  return {
    questionText:
      `Compared with f(x) = x², how is ${functionText} translated?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "In (x - h)² + k, h controls horizontal movement and k controls vertical movement.",

    explanation:
      `The value h = ${h} determines the horizontal translation, while k = ${k} determines the vertical translation.`,

    signature:
      `quadratic-translation:${h}:${k}`,
  };
}

function generateMinimumMaximumQuestion(
  config
) {
  const a =
    generateNonZeroCoefficient(
      config.maxCoefficient
    );

  const h = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const k = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const functionText =
    formatQuadraticFunction(
      a,
      h,
      k
    );

  const correctAnswer =
    a > 0
      ? `The minimum value is ${k}.`
      : `The maximum value is ${k}.`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      a > 0
        ? `The maximum value is ${k}.`
        : `The minimum value is ${k}.`,
      `The minimum value is ${h}.`,
      `The maximum value is ${h}.`,
    ]
  );

  return {
    questionText:
      `Which statement is true about ${functionText}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "The y-coordinate of the vertex gives the minimum or maximum value.",

    explanation:
      a > 0
        ? `Because a = ${a} is positive, the parabola opens upward. Its minimum value is the vertex's y-coordinate, ${k}.`
        : `Because a = ${a} is negative, the parabola opens downward. Its maximum value is the vertex's y-coordinate, ${k}.`,

    signature:
      `quadratic-extreme:${a}:${h}:${k}`,
  };
}

function generateEvaluateQuestion(
  config
) {
  const a =
    generateNonZeroCoefficient(
      config.maxCoefficient
    );

  const h = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const k = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const x = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const functionText =
    formatQuadraticFunction(
      a,
      h,
      k
    );

  const correctAnswer =
    a * Math.pow(x - h, 2) + k;

  const {
    options,
    correctOption,
  } = createStringOptions(
    String(correctAnswer),
    [
      String(
        a * Math.pow(x + h, 2) + k
      ),
      String(
        a * Math.pow(x - h, 2) - k
      ),
      String(
        a * (x - h) + k
      ),
    ]
  );

  return {
    questionText:
      `If ${functionText}, what is f(${x})?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      `Substitute x = ${x} into the function and simplify.`,

    explanation:
      `f(${x}) = ${a}(${x} - ${h})² + ${k} = ${correctAnswer}.`,

    signature:
      `quadratic-evaluate:${a}:${h}:${k}:${x}`,
  };
}

function generateStandardFormVertexQuestion(
  config
) {
  const a =
    generateNonZeroCoefficient(
      Math.min(
        config.maxCoefficient,
        4
      )
    );

  const h = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const k = randomInt(
    -config.maxShift,
    config.maxShift
  );

  const b = -2 * a * h;
  const c =
    a * h * h + k;

  const middleTerm =
    b >= 0
      ? `+ ${b}x`
      : `- ${Math.abs(b)}x`;

  const constantTerm =
    c >= 0
      ? `+ ${c}`
      : `- ${Math.abs(c)}`;

  const functionText =
    `f(x) = ${a}x² ${middleTerm} ${constantTerm}`;

  const correctAnswer =
    `(${h}, ${k})`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      `(${-h}, ${k})`,
      `(${h}, ${-k})`,
      `(${-h}, ${-k})`,
    ]
  );

  return {
    questionText:
      `What is the vertex of ${functionText}?`,

    optionA: options.A,
    optionB: options.B,
    optionC: options.C,
    optionD: options.D,

    correctOption,

    hint:
      "Use x = -b/(2a) to find the x-coordinate of the vertex.",

    explanation:
      `Using x = -b/(2a), the x-coordinate is ${h}. Substituting it into the function gives y = ${k}. Therefore, the vertex is (${h}, ${k}).`,

    signature:
      `quadratic-standard-vertex:${a}:${b}:${c}`,
  };
}

function generateModelingQuestion(
  config
) {
  const initialHeight =
    randomInt(1, 10);

  const peakTime =
    randomInt(2, 6);

  const peakHeight =
    randomInt(
      initialHeight + 10,
      initialHeight + 40
    );

  const correctAnswer =
    `(${peakTime}, ${peakHeight})`;

  const {
    options,
    correctOption,
  } = createStringOptions(
    correctAnswer,
    [
      `(${peakHeight}, ${peakTime})`,
      `(${-peakTime}, ${peakHeight})`,
      `(${peakTime}, ${initialHeight})`,
    ]
  );

  return {
    questionText:
      `A ball's height is modeled by a downward-opening parabola with vertex (${peakTime}, ${peakHeight}). What does the vertex represent?`,

    optionA:
      `The ball reaches a maximum height of ${peakHeight} meters after ${peakTime} seconds.`,

    optionB:
      `The ball reaches a maximum height of ${peakTime} meters after ${peakHeight} seconds.`,

    optionC:
      `The ball starts at ${peakHeight} meters and falls for ${peakTime} seconds.`,

    optionD:
      `The ball reaches a minimum height of ${peakHeight} meters after ${peakTime} seconds.`,

    correctOption: "A",

    hint:
      "For a downward-opening parabola, the vertex represents the maximum point.",

    explanation:
      `The vertex (${peakTime}, ${peakHeight}) means that after ${peakTime} seconds, the ball reaches its maximum height of ${peakHeight} meters.`,

    signature:
      `quadratic-model:${initialHeight}:${peakTime}:${peakHeight}:${correctAnswer}:${options.A}`,
  };
}

function generateByType(
  type,
  config
) {
  switch (type) {
    case "additional":
      return generateAdditionalQuadraticFunctionQuestion(
        config.difficulty || "Easy"
      );

    case "vertex":
      return generateVertexQuestion(
        config
      );

    case "axis":
      return generateAxisQuestion(
        config
      );

    case "opening":
      return generateOpeningQuestion(
        config
      );

    case "translation":
      return generateTranslationQuestion(
        config
      );

    case "minimumMaximum":
      return generateMinimumMaximumQuestion(
        config
      );

    case "evaluate":
      return generateEvaluateQuestion(
        config
      );

    case "standardFormVertex":
      return generateStandardFormVertexQuestion(
        config
      );

    case "modeling":
      return generateModelingQuestion(
        config
      );

    default:
      throw new Error(
        `Unsupported quadratic function question type: ${type}`
      );
  }
}

function generateQuadraticFunctions(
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
      "Unable to generate enough unique quadratic-function questions."
    );
  }

  return questions;
}

module.exports =
  generateQuadraticFunctions;