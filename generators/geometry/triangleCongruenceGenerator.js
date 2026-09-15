const difficultyConfig = require(
    "../arithmetic/difficultyConfig"
);
const {
    generateAdditionalTriangleQuestion,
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

function createTextOptions(
    correctAnswer,
    wrongAnswers
) {
    const choices = shuffle([
        correctAnswer,
        ...wrongAnswers,
    ]);

    const labels = ["A", "B", "C", "D"];

    const options = {};
    let correctOption = "";

    choices.forEach((choice, index) => {
        const label = labels[index];

        options[label] = choice;

        if (choice === correctAnswer) {
            correctOption = label;
        }
    });

    return {
        options,
        correctOption,
    };
}

function createNumberOptions(
    correctAnswer,
    wrongAnswers
) {
    const choices = new Set([
        String(correctAnswer),
    ]);

    for (const wrongAnswer of wrongAnswers) {
        choices.add(String(wrongAnswer));
    }

    while (choices.size < 4) {
        const fake =
            Number(correctAnswer) +
            randomInt(-20, 20);

        if (fake >= 0) {
            choices.add(String(fake));
        }
    }

    const shuffled = shuffle(
        [...choices].slice(0, 4)
    );

    const labels = ["A", "B", "C", "D"];

    const options = {};
    let correctOption = "";

    shuffled.forEach((choice, index) => {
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

function generateSSSQuestion() {
    const correct = "SSS";

    const {
        options,
        correctOption,
    } = createTextOptions(
        correct,
        ["SAS", "ASA", "AAS"]
    );

    return {
        questionText:
            "Two triangles have three pairs of corresponding congruent sides. Which congruence postulate proves the triangles congruent?",

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "All three pairs of sides are given.",

        signature:
            "congruence:sss",

        diagramType:
            "triangle_sss",
    };
}

function generateSASQuestion() {
    const correct = "SAS";

    const {
        options,
        correctOption,
    } = createTextOptions(
        correct,
        ["SSS", "ASA", "HL"]
    );

    return {
        questionText:
            "Two pairs of corresponding sides and the included angle are congruent. Which postulate applies?",

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "The angle is between the two known sides.",

        signature:
            "congruence:sas",

        diagramType:
            "triangle_sas",
    };
}

function generateASAQuestion() {
    const correct = "ASA";

    const {
        options,
        correctOption,
    } = createTextOptions(
        correct,
        ["AAS", "SAS", "SSS"]
    );

    return {
        questionText:
            "Two pairs of corresponding angles and the included side are congruent. Which postulate applies?",

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "The known side lies between the two known angles.",

        signature:
            "congruence:asa",

        diagramType:
            "triangle_asa",
    };
}

function generateAASQuestion() {
    const correct = "AAS";

    const {
        options,
        correctOption,
    } = createTextOptions(
        correct,
        ["ASA", "SAS", "HL"]
    );

    return {
        questionText:
            "Two pairs of corresponding angles and a non-included side are congruent. Which theorem applies?",

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "The known side is not between the two angles.",

        signature:
            "congruence:aas",

        diagramType:
            "triangle_aas",
    };
}

function generateHLQuestion() {
    const correct = "HL";

    const {
        options,
        correctOption,
    } = createTextOptions(
        correct,
        ["SSS", "SAS", "ASA"]
    );

    return {
        questionText:
            "Two right triangles have congruent hypotenuses and one pair of congruent legs. Which theorem proves them congruent?",

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "This theorem applies only to right triangles.",

        signature:
            "congruence:hl",

        diagramType:
            "triangle_hl",
    };
}

function generateCPCTCDefinition() {
    const correct =
        "Corresponding Parts of Congruent Triangles are Congruent";

    const {
        options,
        correctOption,
    } = createTextOptions(
        correct,
        [
            "Corresponding Points Create Two Congruent Triangles",
            "Congruent Parts Create Two Congruent Triangles",
            "Corresponding Parts of Similar Triangles are Congruent",
        ]
    );

    return {
        questionText:
            "What does CPCTC stand for?",

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "It is used after proving two triangles congruent.",

        signature:
            "cpctc:definition",

        diagramType:
            "triangle_cpctc",
    };
}

function generateCPCTCUsage() {
    const correct =
        "After the triangles have already been proven congruent";

    const {
        options,
        correctOption,
    } = createTextOptions(
        correct,
        [
            "Before any congruence postulate is used",
            "Only when the triangles are similar",
            "Only when all six parts are given",
        ]
    );

    return {
        questionText:
            "When should CPCTC be used in a proof?",

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "First prove the triangles congruent.",

        signature:
            "cpctc:usage",

        diagramType:
            "triangle_cpctc",
    };
}

function generateIsoscelesTriangleAngle() {
    const baseAngle = randomInt(35, 70);
    const correct = 180 - baseAngle * 2;

    const {
        options,
        correctOption,
    } = createNumberOptions(
        correct,
        [
            baseAngle,
            180 - baseAngle,
            correct + 10,
        ]
    );

    return {
        questionText:
            `An isosceles triangle has two base angles measuring ${baseAngle}° each. What is the measure of the vertex angle?`,

        optionA: `${options.A}°`,
        optionB: `${options.B}°`,
        optionC: `${options.C}°`,
        optionD: `${options.D}°`,

        correctOption,

        hint:
            "The angles of a triangle add up to 180°.",

        signature:
            `isosceles-angle:${baseAngle}`,

        diagramType:
            "isosceles_triangle",
    };
}

function generatePerpendicularBisector() {
    const x = randomInt(2, 8);
    const left = 4 * x + 1;
    const right = 6 * x - 5;

    const correct = x;

    const {
        options,
        correctOption,
    } = createNumberOptions(
        correct,
        [
            x + 1,
            Math.max(1, x - 1),
            x + 2,
        ]
    );

    return {
        questionText:
            `Point M lies on the perpendicular bisector of segment AB. If AM = 4x + 1 and BM = 6x - 5, what is x?`,

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "Points on a perpendicular bisector are equidistant from the endpoints.",

        signature:
            `perpendicular-bisector:${left}:${right}`,

        diagramType:
            "perpendicular_bisector",
    };
}

function generateMidlineQuestion() {
    const midline = randomInt(4, 12);
    const correct = midline * 2;

    const {
        options,
        correctOption,
    } = createNumberOptions(
        correct,
        [
            midline,
            midline + 2,
            correct + 2,
        ]
    );

    return {
        questionText:
            `The midline of a triangle measures ${midline} cm. What is the length of the third side parallel to it?`,

        optionA: `${options.A} cm`,
        optionB: `${options.B} cm`,
        optionC: `${options.C} cm`,
        optionD: `${options.D} cm`,

        correctOption,

        hint:
            "A triangle's midline is half the length of the third side.",

        signature:
            `triangle-midline:${midline}`,

        diagramType:
            "triangle_midline",
    };
}

function generateProofReason() {
    const correct = "Reflexive Property";

    const {
        options,
        correctOption,
    } = createTextOptions(
        correct,
        [
            "Symmetric Property",
            "Transitive Property",
            "CPCTC",
        ]
    );

    return {
        questionText:
            "In a two-column proof, what reason should be used to state that segment AC is congruent to itself?",

        optionA: options.A,
        optionB: options.B,
        optionC: options.C,
        optionD: options.D,

        correctOption,

        hint:
            "Every segment is congruent to itself.",

        signature:
            "proof:reflexive",

        diagramType:
            "triangle_proof",
    };
}

function generateTriangleLabels() {
    const pairs = [
        ["ABC", "DEF"],
        ["PQR", "XYZ"],
        ["LMN", "RST"],
        ["JKL", "MNO"],
        ["GHI", "UVW"],
        ["BCE", "FJK"],
        ["ACD", "EGH"],
        ["QRS", "TUV"],
        ["KLM", "NPQ"],
        ["ABD", "EFG"],
    ];

    return pairs[
        randomInt(0, pairs.length - 1)
    ];
}

function generateEasyQuestion() {
  const generators = [
        () => generateAdditionalTriangleQuestion("Easy"),
    generateSSSQuestion,
    generateSASQuestion,
    generateASAQuestion,
    generateAASQuestion,
    generateHLQuestion,
    generateCPCTCDefinition,
  ];

  const generator =
    generators[
      randomInt(0, generators.length - 1)
    ];

  const question = generator();

  const [firstTriangle, secondTriangle] =
    generateTriangleLabels();

  question.questionText =
    `For triangles ${firstTriangle} and ${secondTriangle}: ` +
    question.questionText;

  question.signature =
    `${question.signature}:${firstTriangle}:${secondTriangle}`;

  question.diagramLabels = {
    first: firstTriangle.split(""),
    second: secondTriangle.split(""),
  };

  return question;
}

function generateMediumQuestion() {
    const generators = [
        () => generateAdditionalTriangleQuestion("Medium"),
        generateSSSQuestion,
        generateSASQuestion,
        generateASAQuestion,
        generateAASQuestion,
        generateHLQuestion,
        generateCPCTCUsage,
        generateIsoscelesTriangleAngle,
        generateMidlineQuestion,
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
        () => generateAdditionalTriangleQuestion("Hard"),
        generateCPCTCUsage,
        generateIsoscelesTriangleAngle,
        generatePerpendicularBisector,
        generateMidlineQuestion,
        generateProofReason,
    ];

    return generators[
        randomInt(
            0,
            generators.length - 1
        )
    ]();
}

function generateTriangleCongruence(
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
            "Unable to generate enough unique triangle-congruence questions."
        );
    }

    return questions;
}

module.exports =
    generateTriangleCongruence;