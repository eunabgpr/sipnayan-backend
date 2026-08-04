const {
  randomInt,
  buildQuestion,
  generateUniqueQuestions,
} = require(
  "./mathLiteracyGeneratorUtils"
);

function average(values) {
  return (
    values.reduce(
      (sum, value) =>
        sum + value,
      0
    ) / values.length
  );
}

function createQuestion(difficulty) {
  const typePool = {
    Easy: [
      "highest",
      "lowest",
      "difference",
    ],
    Medium: [
      "highest",
      "lowest",
      "difference",
      "total",
      "average",
    ],
    Hard: [
      "difference",
      "total",
      "average",
      "percentage",
      "comparison",
    ],
  };

  const types =
    typePool[difficulty];

  const type =
    types[
      randomInt(
        0,
        types.length - 1
      )
    ];

  const labels = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ];

  const values = labels.map(
    () =>
      randomInt(
        difficulty === "Easy"
          ? 10
          : 20,
        difficulty === "Hard"
          ? 100
          : 60
      )
  );

  const pairs = labels
    .map(
      (label, index) =>
        `${label}: ${values[index]}`
    )
    .join(", ");

  switch (type) {
    case "highest": {
      const maxValue =
        Math.max(...values);

      const index =
        values.indexOf(maxValue);

      return buildQuestion({
        questionText:
          `The following values were recorded: ${pairs}. Which day had the highest value?`,
        correctAnswer:
          labels[index],
        wrongAnswers: labels.filter(
          (label) =>
            label !== labels[index]
        ),
        hint:
          "Compare all recorded values and identify the largest.",
        explanation:
          `${labels[index]} had the highest value, ${maxValue}.`,
        signature:
          `data-highest:${values.join(":")}`,
      });
    }

    case "lowest": {
      const minValue =
        Math.min(...values);

      const index =
        values.indexOf(minValue);

      return buildQuestion({
        questionText:
          `The following values were recorded: ${pairs}. Which day had the lowest value?`,
        correctAnswer:
          labels[index],
        wrongAnswers: labels.filter(
          (label) =>
            label !== labels[index]
        ),
        hint:
          "Compare all recorded values and identify the smallest.",
        explanation:
          `${labels[index]} had the lowest value, ${minValue}.`,
        signature:
          `data-lowest:${values.join(":")}`,
      });
    }

    case "difference": {
      const firstIndex =
        randomInt(0, 3);

      const secondIndex =
        randomInt(
          firstIndex + 1,
          4
        );

      const difference =
        Math.abs(
          values[firstIndex] -
          values[secondIndex]
        );

      return buildQuestion({
        questionText:
          `The recorded values are ${pairs}. What is the difference between ${labels[firstIndex]} and ${labels[secondIndex]}?`,
        correctAnswer:
          String(difference),
        wrongAnswers: [
          String(
            values[firstIndex] +
            values[secondIndex]
          ),
          String(
            difference + 5
          ),
          String(
            Math.max(
              0,
              difference - 5
            )
          ),
        ],
        hint:
          "Subtract the smaller value from the larger value.",
        explanation:
          `|${values[firstIndex]} - ${values[secondIndex]}| = ${difference}.`,
        signature:
          `data-difference:${firstIndex}:${secondIndex}:${values.join(":")}`,
      });
    }

    case "total": {
      const total =
        values.reduce(
          (sum, value) =>
            sum + value,
          0
        );

      return buildQuestion({
        questionText:
          `The recorded values are ${pairs}. What is the total for all five days?`,
        correctAnswer:
          String(total),
        wrongAnswers: [
          String(total + 10),
          String(total - 10),
          String(
            Math.max(...values)
          ),
        ],
        hint:
          "Add the five values.",
        explanation:
          `${values.join(" + ")} = ${total}.`,
        signature:
          `data-total:${values.join(":")}`,
      });
    }

    case "average": {
      const roundedValues =
        values.map(
          (value) =>
            Math.floor(value / 5) * 5
        );

      const total =
        roundedValues.reduce(
          (sum, value) =>
            sum + value,
          0
        );

      const mean =
        total /
        roundedValues.length;

      const roundedPairs =
        labels
          .map(
            (label, index) =>
              `${label}: ${roundedValues[index]}`
          )
          .join(", ");

      return buildQuestion({
        questionText:
          `The recorded values are ${roundedPairs}. What is the mean?`,
        correctAnswer:
          String(mean),
        wrongAnswers: [
          String(mean + 5),
          String(
            Math.max(
              0,
              mean - 5
            )
          ),
          String(total),
        ],
        hint:
          "Add all values, then divide by 5.",
        explanation:
          `The total is ${total}. Dividing by 5 gives ${mean}.`,
        signature:
          `data-average:${roundedValues.join(":")}`,
      });
    }

    case "percentage": {
      const total =
        randomInt(4, 10) * 10;

      const part =
        randomInt(1, total / 10) *
        10;

      const percentage =
        part / total * 100;

      return buildQuestion({
        questionText:
          `Out of ${total} respondents, ${part} selected Option A. What percentage selected Option A?`,
        correctAnswer:
          `${percentage}%`,
        wrongAnswers: [
          `${part}%`,
          `${total - part}%`,
          `${100 - percentage}%`,
        ],
        hint:
          "Use part ÷ whole × 100.",
        explanation:
          `${part} ÷ ${total} × 100 = ${percentage}%.`,
        signature:
          `data-percentage:${part}:${total}`,
      });
    }

    case "comparison": {
      const first =
        randomInt(25, 80);

      const second =
        randomInt(25, 80);

      const change =
        second - first;

      const correct =
        change > 0
          ? `It increased by ${change}.`
          : change < 0
            ? `It decreased by ${Math.abs(change)}.`
            : "It did not change.";

      return buildQuestion({
        questionText:
          `A value changed from ${first} to ${second}. Which statement correctly describes the change?`,
        correctAnswer:
          correct,
        wrongAnswers: [
          change > 0
            ? `It decreased by ${change}.`
            : `It increased by ${Math.abs(change)}.`,
          `It changed by ${first + second}.`,
          "It did not change.",
        ],
        hint:
          "Subtract the original value from the new value.",
        explanation:
          `${second} - ${first} = ${change}. ${correct}`,
        signature:
          `data-comparison:${first}:${second}`,
      });
    }

    default:
      throw new Error(
        `Unsupported data question type: ${type}`
      );
  }
}

function generateDataInterpretation(
  difficulty
) {
  return generateUniqueQuestions({
    difficulty,
    createQuestion,
  });
}

module.exports =
  generateDataInterpretation;
