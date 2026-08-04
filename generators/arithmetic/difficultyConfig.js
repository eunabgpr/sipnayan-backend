const difficultyConfig = {
  Easy: {
    questionCount: 10,
    minValue: 1,
    maxValue: 20,
    operations: ["addition", "subtraction"],
  },

  Medium: {
    questionCount: 15,
    minValue: 10,
    maxValue: 100,
    operations: [
      "addition",
      "subtraction",
      "multiplication",
    ],
  },

  Hard: {
    questionCount: 20,
    minValue: 20,
    maxValue: 500,
    operations: [
      "addition",
      "subtraction",
      "multiplication",
      "division",
    ],
  },
};

module.exports = difficultyConfig;