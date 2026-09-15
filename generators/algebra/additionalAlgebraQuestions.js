function question(
  questionText,
  optionA,
  optionB,
  optionC,
  optionD,
  correctOption,
  hint,
  explanation,
  signature
) {
  return {
    questionText,
    optionA,
    optionB,
    optionC,
    optionD,
    correctOption,
    hint,
    explanation,
    signature,
  };
}

const functions = {
  Easy: [
    question(
      "Which of the following is the vertex form of a quadratic function?",
      "y = ax^2 + bx + c",
      "y = a(x - h)^2 + k",
      "y = mx + b",
      "y = a/x",
      "B",
      "Look for the form involving (x - h)^2.",
      "The vertex form is y = a(x - h)^2 + k.",
      "pdf-quadratic-vertex-form"
    ),
    question(
      "For y = 2x^2 - 8x + 3, what is the value of h in vertex form?",
      "h = 2",
      "h = -2",
      "h = 4",
      "h = -4",
      "A",
      "Use h = -b / (2a).",
      "With a = 2 and b = -8, h = -(-8) / (2 times 2) = 2.",
      "pdf-quadratic-h-value"
    ),
    question(
      "In y = -4(x + 3)^2 + 5, what is the vertex?",
      "(3, 5)",
      "(-3, 5)",
      "(3, -5)",
      "(-3, -5)",
      "B",
      "Rewrite x + 3 as x - (-3).",
      "The vertex is (-3, 5).",
      "pdf-quadratic-vertex"
    ),
    question(
      "If a < 0 in a quadratic function, the parabola:",
      "Opens upward with a minimum vertex",
      "Opens downward with a maximum vertex",
      "Is a straight line",
      "Has no vertex",
      "B",
      "Check the sign of a.",
      "A negative a makes the parabola open downward, so the vertex is a maximum.",
      "pdf-quadratic-opening"
    ),
    question(
      "What is the axis of symmetry of y = (x - 5)^2 + 2?",
      "x = 2",
      "x = -5",
      "x = 5",
      "y = 2",
      "C",
      "The axis of symmetry is x = h.",
      "Here h = 5, so the axis is x = 5.",
      "pdf-quadratic-axis"
    ),
    question(
      "A ball's height is h(t) = -5t^2 + 40t. At what time does it reach maximum height?",
      "2 seconds",
      "4 seconds",
      "8 seconds",
      "40 seconds",
      "B",
      "Use t = -b / (2a).",
      "t = -40 / (2 times -5) = 4 seconds.",
      "pdf-quadratic-projectile"
    ),
    question(
      "What is the y-intercept of y = x^2 - 3x + 7?",
      "3",
      "-3",
      "7",
      "-7",
      "C",
      "Set x equal to zero.",
      "At x = 0, y = 7, so the y-intercept value is 7.",
      "pdf-quadratic-y-intercept"
    ),
    question(
      "Which transformation moves y = x^2 to y = (x - 4)^2 + 1?",
      "4 units left and 1 unit up",
      "4 units right and 1 unit up",
      "4 units right and 1 unit down",
      "4 units left and 1 unit down",
      "B",
      "The inside shift is horizontal and the outside shift is vertical.",
      "x - 4 shifts right 4 units and +1 shifts up 1 unit.",
      "pdf-quadratic-transformation"
    ),
    question(
      "The x-intercepts of a quadratic function are the points where:",
      "x = 0",
      "y = 0",
      "x = y",
      "The vertex is located",
      "B",
      "The x-axis has y-coordinate zero.",
      "X-intercepts occur where y = 0.",
      "pdf-quadratic-x-intercepts"
    ),
    question(
      "As the value of |a| increases in y = a(x - h)^2 + k, the parabola becomes:",
      "Wider",
      "Narrower",
      "A straight line",
      "Undefined",
      "B",
      "A larger absolute value of a makes the curve steeper.",
      "A larger |a| produces a narrower parabola.",
      "pdf-quadratic-width"
    ),
  ],
};

functions.Medium = functions.Easy;
functions.Hard = functions.Easy;

const solving = {
  Easy: [
    question("Which is the factored form of x^2 + 8x + 15?", "(x + 3)(x + 5)", "(x + 15)(x + 1)", "(x - 3)(x - 5)", "(x + 4)(x + 4)", "A", "Find factors of 15 that add to 8.", "3 and 5 multiply to 15 and add to 8.", "pdf-solving-easy-factor"),
    question("What are the solutions to x^2 + 8x + 15 = 0?", "x = 3 or x = 5", "x = -3 or x = -5", "x = 3 or x = -5", "x = -3 or x = 5", "B", "Factor first, then use the Zero Product Property.", "(x + 3)(x + 5) = 0 gives x = -3 or x = -5.", "pdf-solving-easy-roots"),
    question("A ball has height h(t) = -5t^2 + 45t. When is its height zero?", "t = 0 only", "t = 9 only", "t = 0 and t = 9", "t = 5 and t = 45", "C", "Set the height equal to zero and factor.", "-5t(t - 9) = 0, so t = 0 or t = 9.", "pdf-solving-easy-projectile"),
    question("Which method is most efficient for solving x^2 - 49 = 0?", "Factoring", "Extracting square roots", "Quadratic formula", "Graphing only", "B", "Isolate the squared expression.", "x^2 = 49 can be solved directly by extracting square roots.", "pdf-solving-easy-square-method"),
    question("What are the solutions to x^2 - 49 = 0?", "x = 7 only", "x = -7 only", "x = 7 or x = -7", "No real solutions", "C", "Remember both signs when taking a square root.", "x^2 = 49 gives x = plus or minus 7.", "pdf-solving-easy-square-roots"),
    question("Which equation is most efficiently solved by extracting square roots?", "x^2 + 6x + 8 = 0", "x^2 - 81 = 0", "2x^2 + 3x - 1 = 0", "x^2 + 4x - 3 = 0", "B", "Look for an equation where x^2 can be isolated.", "x^2 - 81 = 0 becomes x^2 = 81.", "pdf-solving-easy-square-choice"),
    question("In the quadratic formula, what does b^2 - 4ac represent?", "The axis of symmetry", "The discriminant", "The vertex", "The y-intercept", "B", "It appears inside the square root.", "b^2 - 4ac is the discriminant.", "pdf-solving-easy-discriminant"),
    question("Solve 2x^2 + x - 3 = 0 using the quadratic formula.", "x = 1 or x = -3/2", "x = -1 or x = 3/2", "x = 1 or x = 3/2", "x = -1 or x = -3/2", "A", "Substitute a = 2, b = 1, and c = -3.", "The solutions are x = 1 and x = -3/2.", "pdf-solving-easy-formula"),
    question("Which method works for solving any quadratic equation when factoring is difficult?", "Extracting square roots", "Factoring", "The quadratic formula", "Guess and check", "C", "Choose the method that does not require simple factors.", "The quadratic formula works for every quadratic with a nonzero leading coefficient.", "pdf-solving-easy-any-method"),
    question("The zeros of a quadratic function represent:", "The vertex", "The y-intercept", "The x-values where the graph crosses or touches the x-axis", "The axis of symmetry", "C", "Zeros occur when the function output is zero.", "Zeros are the x-values where f(x) = 0.", "pdf-solving-easy-zeros"),
  ],
  Medium: [
    question("Which method is most efficient for solving x^2 - 10x + 21 = 0?", "Extracting square roots", "Factoring", "Quadratic formula", "Graphing only", "B", "Find two numbers with product 21 and sum -10.", "The quadratic factors as (x - 3)(x - 7), so factoring is efficient.", "pdf-solving-medium-factor-method"),
    question("What are the solutions to x^2 - 10x + 21 = 0?", "x = 3 or x = 7", "x = -3 or x = -7", "x = 3 or x = -7", "x = -3 or x = 7", "A", "Factor and apply the Zero Product Property.", "(x - 3)(x - 7) = 0 gives x = 3 or x = 7.", "pdf-solving-medium-factor-roots"),
    question("Solve 2x^2 - 7x + 3 = 0 by factoring.", "x = 3 or x = 1/2", "x = -3 or x = -1/2", "x = 3 or x = -1/2", "x = -3 or x = 1/2", "A", "Use (2x - 1)(x - 3) = 0.", "The roots are x = 1/2 and x = 3.", "pdf-solving-medium-factor-mixed"),
    question("Which equation is most appropriately solved by extracting square roots?", "x^2 + 6x + 9 = 0", "3x^2 - 12 = 0", "x^2 + 5x - 14 = 0", "2x^2 + 7x + 3 = 0", "B", "Look for an equation where x^2 is easily isolated.", "3x^2 - 12 = 0 becomes x^2 = 4.", "pdf-solving-medium-square-method"),
    question("Solve 3x^2 - 75 = 0.", "x = plus or minus 5", "x = plus or minus 25", "x = 5 only", "x = -5 only", "A", "Isolate x^2 and use both square roots.", "x^2 = 25, so x = plus or minus 5.", "pdf-solving-medium-square-roots"),
    question("Solve 2(x - 3)^2 = 50.", "x = 8 or x = -2", "x = 5 or x = 1", "x = 3 or x = -3", "x = 13 or x = -7", "A", "Divide by 2 before taking square roots.", "(x - 3)^2 = 25, so x = 8 or x = -2.", "pdf-solving-medium-square-binomial"),
    question("Which method is most appropriate for solving 3x^2 + 2x - 7 = 0 if it does not factor nicely?", "Factoring", "Extracting square roots", "Quadratic formula", "Difference of squares", "C", "Choose the method that works without simple factors.", "The quadratic formula is reliable when factoring is not convenient.", "pdf-solving-medium-formula-method"),
    question("Solve x^2 - 4x - 5 = 0 using the quadratic formula.", "x = 5 or x = -1", "x = 1 or x = -5", "x = 4 or x = -5", "x = -4 or x = 5", "A", "Use a = 1, b = -4, and c = -5.", "The solutions are x = 5 and x = -1.", "pdf-solving-medium-formula-roots"),
    question("For 2x^2 + 4x + 5 = 0, what is the discriminant?", "24", "-24", "56", "-56", "B", "Use D = b^2 - 4ac.", "D = 4^2 - 4(2)(5) = -24.", "pdf-solving-medium-discriminant"),
    question("What can be concluded about 2x^2 + 4x + 5 = 0 based on its discriminant?", "Two distinct real solutions", "Exactly one real solution", "No real solutions", "Three real solutions", "C", "A negative discriminant means no real roots.", "The discriminant is -24, so there are no real solutions.", "pdf-solving-medium-discriminant-conclusion"),
  ],
  Hard: [
    question("Which method is most efficient for solving 6x^2 - x - 2 = 0?", "Extracting square roots", "Factoring", "Quadratic formula", "Completing the square only", "B", "Check whether the quadratic factors into binomials.", "It factors as (3x + 2)(2x - 1), so factoring is efficient.", "pdf-solving-hard-factor-method"),
    question("Solve 6x^2 - x - 2 = 0 by factoring.", "x = 2/3 or x = -1/2", "x = -2/3 or x = 1/2", "x = 1/3 or x = -2", "x = -1/3 or x = 2", "B", "Use (3x + 2)(2x - 1) = 0.", "The roots are x = -2/3 and x = 1/2.", "pdf-solving-hard-factor-roots"),
    question("A rectangle has area 48 cm^2. Its length is 2 cm more than its width. Which equation finds the dimensions?", "x^2 + 2x - 48 = 0", "x^2 - 2x - 48 = 0", "x^2 + 2x + 48 = 0", "x^2 - 2x + 48 = 0", "A", "Let width be x and length be x + 2.", "x(x + 2) = 48 gives x^2 + 2x - 48 = 0.", "pdf-solving-hard-rectangle-equation"),
    question("Given x^2 + 2x - 48 = 0, what is the width of the rectangle?", "6 cm", "8 cm", "-8 cm", "48 cm", "A", "Factor and reject a negative measurement.", "The roots are -8 and 6; the width is 6 cm.", "pdf-solving-hard-rectangle-width"),
    question("Solve 4(x + 2)^2 = 100.", "x = 3 or x = -7", "x = 7 or x = -3", "x = 3 or x = -3", "x = 2 or x = -2", "A", "Divide by 4 and take both square roots.", "(x + 2)^2 = 25, so x = 3 or x = -7.", "pdf-solving-hard-square"),
    question("A projectile has height h(t) = -5(t - 2)^2 + 20. At what times is its height 15 meters?", "t = 1 or t = 3", "t = 2 or t = 4", "t = 0 or t = 4", "t = -1 or t = 5", "A", "Set h(t) equal to 15 and isolate the square.", "(t - 2)^2 = 1, so t = 1 or t = 3.", "pdf-solving-hard-projectile"),
    question("Solve 3x^2 - 5x - 2 = 0 using the quadratic formula.", "x = 2 or x = -1/3", "x = -2 or x = 1/3", "x = 1 or x = -2", "x = -1 or x = 2", "A", "Use a = 3, b = -5, and c = -2.", "The solutions are x = 2 and x = -1/3.", "pdf-solving-hard-formula"),
    question("The equation 2x^2 - 4x + 7 = 0 has what type of solutions?", "Two distinct real solutions", "One real solution", "No real solutions", "Three real solutions", "C", "Check whether the discriminant is positive, zero, or negative.", "D = 16 - 56 = -40, so there are no real solutions.", "pdf-solving-hard-discriminant-type"),
    question("A ball is thrown from a height of 2 meters with h(t) = -5t^2 + 20t + 2. Approximately when will it hit the ground?", "4.10 seconds", "4.20 seconds", "4.10 minutes", "5.00 seconds", "A", "Set h(t) equal to zero and choose the positive solution.", "The positive quadratic-formula solution is approximately 4.10 seconds.", "pdf-solving-hard-ball-ground"),
    question("For what value of k will x^2 - 6x + k = 0 have exactly one real solution?", "k = 6", "k = 9", "k = 12", "k = 18", "B", "Exactly one real solution means the discriminant is zero.", "36 - 4k = 0, so k = 9.", "pdf-solving-hard-k-discriminant"),
  ],
};

function randomQuestion(bank, difficulty) {
  const questions = bank[difficulty];
  return questions[Math.floor(Math.random() * questions.length)];
}

function generateAdditionalQuadraticFunctionQuestion(difficulty) {
  return randomQuestion(functions, difficulty);
}

function generateAdditionalSolvingQuestion(difficulty) {
  return randomQuestion(solving, difficulty);
}

module.exports = {
  generateAdditionalQuadraticFunctionQuestion,
  generateAdditionalSolvingQuestion,
};
