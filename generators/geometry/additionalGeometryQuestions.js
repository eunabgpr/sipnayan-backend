const additionalTriangleQuestions = {
  Easy: [
    {
      questionText:
        "Two triangles have three pairs of corresponding congruent sides. Which postulate proves them congruent?",
      optionA: "ASA",
      optionB: "SAS",
      optionC: "SSS",
      optionD: "AAS",
      correctOption: "C",
      hint: "Count the pairs of corresponding sides that are congruent.",
      explanation:
        "When all three pairs of corresponding sides are congruent, the SSS Postulate proves the triangles congruent.",
      signature: "pdf-cpctc-sss",
    },
    {
      questionText:
        "Triangle ABC and triangle DEF have angle A congruent to angle D, AB congruent to DE, and angle B congruent to angle E. Which postulate applies?",
      optionA: "SSS",
      optionB: "SAS",
      optionC: "ASA",
      optionD: "HL",
      correctOption: "C",
      hint: "You are given two angles and the side between them.",
      explanation:
        "Two angles and the included side form the Angle-Side-Angle (ASA) Postulate.",
      signature: "pdf-cpctc-asa",
    },
    {
      questionText:
        "The HL Theorem can only be used to prove congruence of which type of triangle?",
      optionA: "Isosceles triangles",
      optionB: "Equilateral triangles",
      optionC: "Right triangles",
      optionD: "Scalene triangles",
      correctOption: "C",
      hint: "HL means Hypotenuse-Leg. Which triangle has a hypotenuse?",
      explanation:
        "HL applies exclusively to right triangles because only right triangles have a hypotenuse.",
      signature: "pdf-cpctc-hl",
    },
    {
      questionText:
        "After proving triangle PQR congruent to triangle STU, which concept justifies angle Q congruent to angle T?",
      optionA: "SSS Postulate",
      optionB: "CPCTC",
      optionC: "Reflexive Property",
      optionD: "Midline Theorem",
      correctOption: "B",
      hint: "The two triangles have already been proven congruent.",
      explanation:
        "CPCTC allows corresponding parts of already congruent triangles to be concluded congruent.",
      signature: "pdf-cpctc-definition",
    },
    {
      questionText:
        "Which property justifies the statement BD congruent to BD in a two-column proof?",
      optionA: "Symmetric Property",
      optionB: "Reflexive Property",
      optionC: "Transitive Property",
      optionD: "CPCTC",
      correctOption: "B",
      hint: "The segment is being compared with itself.",
      explanation:
        "The Reflexive Property states that a segment or angle is congruent to itself.",
      signature: "pdf-cpctc-reflexive",
    },
    {
      questionText:
        "Which statement about triangle congruence proofs is TRUE?",
      optionA: "CPCTC proves triangles congruent in the first place",
      optionB: "CPCTC can only be used after triangle congruence has already been established",
      optionC: "The Reflexive Property cannot be used in a formal proof",
      optionD: "AAS and ASA are exactly the same postulate",
      correctOption: "B",
      hint: "Think about when CPCTC is used in the proof order.",
      explanation:
        "CPCTC is used only after the triangles have already been proven congruent.",
      signature: "pdf-cpctc-order",
    },
  ],
  Medium: [
    {
      questionText:
        "In isosceles triangle XYZ, XY is congruent to XZ and angle X is 56 degrees. What is the measure of angle Y?",
      optionA: "56 degrees",
      optionB: "62 degrees",
      optionC: "68 degrees",
      optionD: "124 degrees",
      correctOption: "B",
      hint: "The two base angles are congruent and the angle sum is 180 degrees.",
      explanation:
        "The two base angles total 180 - 56 = 124 degrees, so angle Y is 124 / 2 = 62 degrees.",
      signature: "pdf-cpctc-isosceles-angle",
    },
    {
      questionText:
        "Point M lies on the perpendicular bisector of segment AB. Which must be true?",
      optionA: "AM = MB",
      optionB: "AM is perpendicular to AB",
      optionC: "M is the midpoint of AB only",
      optionD: "AM > MB",
      correctOption: "A",
      hint: "Recall the Perpendicular Bisector Theorem.",
      explanation:
        "Every point on a segment's perpendicular bisector is equidistant from the segment endpoints.",
      signature: "pdf-cpctc-perpendicular-bisector",
    },
    {
      questionText:
        "In triangle GHI, J and K are midpoints of GH and GI. If JK = 6 cm, what is HI?",
      optionA: "3 cm",
      optionB: "6 cm",
      optionC: "12 cm",
      optionD: "18 cm",
      correctOption: "C",
      hint: "A triangle midsegment is half the length of the third side.",
      explanation:
        "HI = 2 times JK = 2 times 6 = 12 cm by the Midsegment Theorem.",
      signature: "pdf-cpctc-midsegment",
    },
    {
      questionText:
        "Two triangles share a common side, and each has one other pair of congruent sides and a congruent included angle. Which postulate proves congruence?",
      optionA: "SSS",
      optionB: "ASA",
      optionC: "SAS",
      optionD: "AAS",
      correctOption: "C",
      hint: "You have two congruent sides and the included angle.",
      explanation:
        "Two sides and the included angle form the SAS Postulate.",
      signature: "pdf-cpctc-sas-shared-side",
    },
  ],
};

const additionalTrapezoidQuestions = {
  Easy: [
    {
      questionText: "What do we call the parallel sides of a trapezoid?",
      optionA: "Legs",
      optionB: "Bases",
      optionC: "Diagonals",
      optionD: "Medians",
      correctOption: "B",
      hint: "A trapezoid has one pair of parallel sides.",
      explanation: "The two parallel sides of a trapezoid are called the bases.",
      signature: "pdf-trapezoid-bases",
    },
    {
      questionText: "Which is a defining property of a kite?",
      optionA: "All four sides are congruent",
      optionB: "Two distinct pairs of consecutive congruent sides",
      optionC: "Both pairs of opposite sides are parallel",
      optionD: "Diagonals are always congruent",
      correctOption: "B",
      hint: "Think about the side lengths of a kite.",
      explanation: "A kite has two distinct pairs of consecutive congruent sides.",
      signature: "pdf-kite-definition",
    },
    {
      questionText: "Which best describes the diagonals of a kite?",
      optionA: "They are congruent and parallel",
      optionB: "They are perpendicular, and one bisects the other",
      optionC: "They are both bisected by each other",
      optionD: "They never intersect",
      correctOption: "B",
      hint: "Recall the special relationship between kite diagonals.",
      explanation: "Kite diagonals are perpendicular, and one diagonal bisects the other.",
      signature: "pdf-kite-diagonals",
    },
  ],
  Medium: [
    {
      questionText: "The bases of a trapezoid measure 8 cm and 14 cm. What is the length of its median?",
      optionA: "6 cm",
      optionB: "10 cm",
      optionC: "11 cm",
      optionD: "22 cm",
      correctOption: "C",
      hint: "The median is the average of the two bases.",
      explanation: "M = (8 + 14) / 2 = 11 cm.",
      signature: "pdf-trapezoid-median",
    },
    {
      questionText: "In an isosceles trapezoid, if one base angle measures 75 degrees, what is a consecutive angle on the other base?",
      optionA: "75 degrees",
      optionB: "95 degrees",
      optionC: "105 degrees",
      optionD: "115 degrees",
      correctOption: "C",
      hint: "Consecutive angles along a trapezoid leg are supplementary.",
      explanation: "The consecutive angle is 180 - 75 = 105 degrees.",
      signature: "pdf-trapezoid-consecutive-angle",
    },
    {
      questionText: "A student measures several kites and concludes that all kites have perpendicular diagonals. This is an example of:",
      optionA: "Deductive reasoning",
      optionB: "Inductive reasoning",
      optionC: "A theorem",
      optionD: "A postulate",
      correctOption: "B",
      hint: "The student uses specific examples to make a general conclusion.",
      explanation: "Moving from several specific observations to a general conclusion is inductive reasoning.",
      signature: "pdf-kite-inductive",
    },
    {
      questionText: "Using the established property that kite diagonals are perpendicular to conclude that a specific kite's diagonals meet at 90 degrees is:",
      optionA: "Inductive reasoning",
      optionB: "Deductive reasoning",
      optionC: "An assumption",
      optionD: "A conjecture",
      correctOption: "B",
      hint: "A general rule is being applied to a specific example.",
      explanation: "Applying a general rule to a specific case is deductive reasoning.",
      signature: "pdf-kite-deductive",
    },
    {
      questionText: "Isosceles trapezoid DEFG has DE parallel to FG. Which must be true?",
      optionA: "DF is congruent to EG (legs are congruent)",
      optionB: "DE is congruent to FG (bases are congruent)",
      optionC: "All angles are congruent",
      optionD: "The diagonals are perpendicular",
      correctOption: "A",
      hint: "Recall the defining property of an isosceles trapezoid.",
      explanation: "The legs of an isosceles trapezoid are congruent, so DF is congruent to EG.",
      signature: "pdf-trapezoid-isosceles-legs",
    },
  ],
  Hard: [
    {
      questionText: "A kite has diagonals of 10 cm and 16 cm. What is its area?",
      optionA: "26 cm^2",
      optionB: "80 cm^2",
      optionC: "160 cm^2",
      optionD: "13 cm^2",
      correctOption: "B",
      hint: "Use A = (d1 times d2) / 2.",
      explanation: "A = (10 times 16) / 2 = 80 cm^2.",
      signature: "pdf-kite-area",
    },
    {
      questionText: "The median of a trapezoid is 18 cm. If one base is 12 cm, what is the other base?",
      optionA: "6 cm",
      optionB: "15 cm",
      optionC: "24 cm",
      optionD: "30 cm",
      correctOption: "C",
      hint: "Use M = (b1 + b2) / 2.",
      explanation: "18 = (12 + b2) / 2, so 36 = 12 + b2 and b2 = 24 cm.",
      signature: "pdf-trapezoid-missing-base",
    },
  ],
};

function randomQuestion(questions) {
  return questions[Math.floor(Math.random() * questions.length)];
}

function generateAdditionalTriangleQuestion(difficulty) {
  return randomQuestion(additionalTriangleQuestions[difficulty]);
}

function generateAdditionalTrapezoidQuestion(difficulty) {
  return randomQuestion(additionalTrapezoidQuestions[difficulty]);
}

module.exports = {
  generateAdditionalTriangleQuestion,
  generateAdditionalTrapezoidQuestion,
};
