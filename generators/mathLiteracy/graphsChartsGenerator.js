const {
  randomInt,
  buildQuestion,
  generateUniqueQuestions,
} = require(
  "./mathLiteracyGeneratorUtils"
);

function createQuestion(difficulty) {
  const categories = [
    "Books",
    "Food",
    "Transport",
    "Savings",
  ];

  const values = categories.map(
    () =>
      randomInt(
        difficulty === "Easy"
          ? 2
          : 4,
        difficulty === "Hard"
          ? 20
          : 12
      ) * 5
  );

  const chartText = categories
    .map(
      (category, index) =>
        `${category}: ${values[index]}`
    )
    .join(", ");

  const typePool = {
    Easy: [
      "largest",
      "smallest",
      "readValue",
    ],
    Medium: [
      "largest",
      "smallest",
      "readValue",
      "difference",
      "total",
    ],
    Hard: [
      "difference",
      "total",
      "fraction",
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

  switch (type) {
    case "largest": {
      const max =
        Math.max(...values);

      const index =
        values.indexOf(max);

      return buildQuestion({
        questionText:
          `A bar chart shows: ${chartText}. Which category has the tallest bar?`,
        correctAnswer:
          categories[index],
        wrongAnswers:
          categories.filter(
            (category) =>
              category !==
              categories[index]
          ),
        hint:
          "The tallest bar represents the greatest value.",
        explanation:
          `${categories[index]} has the greatest value, ${max}.`,
        signature:
          `graph-largest:${values.join(":")}`,
      });
    }

    case "smallest": {
      const min =
        Math.min(...values);

      const index =
        values.indexOf(min);

      return buildQuestion({
        questionText:
          `A bar chart shows: ${chartText}. Which category has the shortest bar?`,
        correctAnswer:
          categories[index],
        wrongAnswers:
          categories.filter(
            (category) =>
              category !==
              categories[index]
          ),
        hint:
          "The shortest bar represents the smallest value.",
        explanation:
          `${categories[index]} has the smallest value, ${min}.`,
        signature:
          `graph-smallest:${values.join(":")}`,
      });
    }

    case "readValue": {
      const index =
        randomInt(0, 3);

      return buildQuestion({
        questionText:
          `A bar chart shows: ${chartText}. What value is represented by ${categories[index]}?`,
        correctAnswer:
          String(values[index]),
        wrongAnswers: values
          .filter(
            (_, valueIndex) =>
              valueIndex !== index
          )
          .map(String),
        hint:
          "Read the height associated with the named category.",
        explanation:
          `The bar for ${categories[index]} reaches ${values[index]}.`,
        signature:
          `graph-read:${index}:${values.join(":")}`,
      });
    }

    case "difference": {
      const first =
        randomInt(0, 2);

      const second =
        randomInt(
          first + 1,
          3
        );

      const difference =
        Math.abs(
          values[first] -
          values[second]
        );

      return buildQuestion({
        questionText:
          `A bar chart shows: ${chartText}. What is the difference between ${categories[first]} and ${categories[second]}?`,
        correctAnswer:
          String(difference),
        wrongAnswers: [
          String(
            values[first] +
            values[second]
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
          "Subtract the smaller bar value from the larger one.",
        explanation:
          `|${values[first]} - ${values[second]}| = ${difference}.`,
        signature:
          `graph-difference:${first}:${second}:${values.join(":")}`,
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
          `A bar chart shows: ${chartText}. What is the total of all categories?`,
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
          "Add all four bar values.",
        explanation:
          `${values.join(" + ")} = ${total}.`,
        signature:
          `graph-total:${values.join(":")}`,
      });
    }

    case "fraction": {
      const total =
        values.reduce(
          (sum, value) =>
            sum + value,
          0
        );

      const index =
        randomInt(0, 3);

      return buildQuestion({
        questionText:
          `A chart shows: ${chartText}. Which expression represents the fraction of the total belonging to ${categories[index]}?`,
        correctAnswer:
          `${values[index]}/${total}`,
        wrongAnswers: [
          `${total}/${values[index]}`,
          `${values[index]}/${values.length}`,
          `${values.length}/${total}`,
        ],
        hint:
          "Use category value ÷ total value.",
        explanation:
          `${categories[index]} contributes ${values[index]} out of a total of ${total}, so the fraction is ${values[index]}/${total}.`,
        signature:
          `graph-fraction:${index}:${values.join(":")}`,
      });
    }

    case "percentage": {
      const valuesPct = [
        20,
        30,
        10,
        40,
      ].sort(
        () =>
          Math.random() - 0.5
      );

      const pctText =
        categories
          .map(
            (category, index) =>
              `${category}: ${valuesPct[index]}%`
          )
          .join(", ");

      const index =
        randomInt(0, 3);

      return buildQuestion({
        questionText:
          `A pie chart shows: ${pctText}. What percentage belongs to ${categories[index]}?`,
        correctAnswer:
          `${valuesPct[index]}%`,
        wrongAnswers: valuesPct
          .filter(
            (_, valueIndex) =>
              valueIndex !== index
          )
          .map(
            (value) =>
              `${value}%`
          ),
        hint:
          "Read the percentage label for the named category.",
        explanation:
          `${categories[index]} is labeled ${valuesPct[index]}% on the pie chart.`,
        signature:
          `graph-percentage:${index}:${valuesPct.join(":")}`,
      });
    }

    case "comparison": {
      const first =
        randomInt(0, 2);

      const second =
        randomInt(
          first + 1,
          3
        );

      const larger =
        values[first] >
        values[second]
          ? categories[first]
          : values[second] >
            values[first]
            ? categories[second]
            : "They are equal";

      return buildQuestion({
        questionText:
          `A chart shows: ${chartText}. Which has the greater value: ${categories[first]} or ${categories[second]}?`,
        correctAnswer:
          larger,
        wrongAnswers: [
          larger === categories[first]
            ? categories[second]
            : categories[first],
          "They are equal",
          "There is not enough information",
        ],
        hint:
          "Compare the two displayed values.",
        explanation:
          `${categories[first]} is ${values[first]}, while ${categories[second]} is ${values[second]}. Therefore, ${larger} has the greater value.`,
        signature:
          `graph-comparison:${first}:${second}:${values.join(":")}`,
      });
    }

    default:
      throw new Error(
        `Unsupported graph question type: ${type}`
      );
  }
}

function generateGraphsCharts(
  difficulty
) {
  return generateUniqueQuestions({
    difficulty,
    createQuestion,
  });
}

module.exports =
  generateGraphsCharts;
