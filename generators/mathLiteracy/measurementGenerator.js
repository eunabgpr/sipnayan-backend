const {
  randomInt,
  buildQuestion,
  generateUniqueQuestions,
} = require(
  "./mathLiteracyGeneratorUtils"
);

function createQuestion(difficulty) {
  const typePool = {
    Easy: [
      "length",
      "mass",
      "time",
    ],
    Medium: [
      "length",
      "mass",
      "time",
      "area",
      "volume",
    ],
    Hard: [
      "length",
      "mass",
      "time",
      "area",
      "volume",
      "rate",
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
    case "length": {
      const meters =
        randomInt(1, 50);

      const centimeters =
        meters * 100;

      return buildQuestion({
        questionText:
          `How many centimeters are in ${meters} meter${meters === 1 ? "" : "s"}?`,
        correctAnswer:
          `${centimeters} cm`,
        wrongAnswers: [
          `${meters * 10} cm`,
          `${meters * 1000} cm`,
          `${meters / 100} cm`,
        ],
        hint:
          "One meter equals 100 centimeters.",
        explanation:
          `${meters} × 100 = ${centimeters} centimeters.`,
        signature:
          `measurement-length:${meters}`,
      });
    }

    case "mass": {
      const kilograms =
        randomInt(1, 25);

      const grams =
        kilograms * 1000;

      return buildQuestion({
        questionText:
          `Convert ${kilograms} kilogram${kilograms === 1 ? "" : "s"} to grams.`,
        correctAnswer:
          `${grams} g`,
        wrongAnswers: [
          `${kilograms * 100} g`,
          `${kilograms * 10} g`,
          `${kilograms / 1000} g`,
        ],
        hint:
          "One kilogram equals 1,000 grams.",
        explanation:
          `${kilograms} × 1,000 = ${grams} grams.`,
        signature:
          `measurement-mass:${kilograms}`,
      });
    }

    case "time": {
      const hours =
        randomInt(1, 12);

      const minutes =
        randomInt(0, 3) * 15;

      const totalMinutes =
        hours * 60 + minutes;

      return buildQuestion({
        questionText:
          `How many minutes are in ${hours} hour${hours === 1 ? "" : "s"}${minutes > 0 ? ` and ${minutes} minutes` : ""}?`,
        correctAnswer:
          `${totalMinutes} minutes`,
        wrongAnswers: [
          `${hours * 100 + minutes} minutes`,
          `${hours * 60} minutes`,
          `${totalMinutes + 60} minutes`,
        ],
        hint:
          "Multiply the number of hours by 60, then add the extra minutes.",
        explanation:
          `${hours} × 60 + ${minutes} = ${totalMinutes} minutes.`,
        signature:
          `measurement-time:${hours}:${minutes}`,
      });
    }

    case "area": {
      const length =
        randomInt(3, 25);

      const width =
        randomInt(2, 20);

      const area =
        length * width;

      return buildQuestion({
        questionText:
          `A rectangular room is ${length} meters long and ${width} meters wide. What is its area?`,
        correctAnswer:
          `${area} m²`,
        wrongAnswers: [
          `${2 * (length + width)} m²`,
          `${length + width} m²`,
          `${area * 2} m²`,
        ],
        hint:
          "Area of a rectangle = length × width.",
        explanation:
          `${length} × ${width} = ${area} square meters.`,
        signature:
          `measurement-area:${length}:${width}`,
      });
    }

    case "volume": {
      const length =
        randomInt(2, 10);

      const width =
        randomInt(2, 10);

      const height =
        randomInt(2, 10);

      const volume =
        length *
        width *
        height;

      return buildQuestion({
        questionText:
          `A box measures ${length} cm by ${width} cm by ${height} cm. What is its volume?`,
        correctAnswer:
          `${volume} cm³`,
        wrongAnswers: [
          `${length * width} cm³`,
          `${2 * (length + width + height)} cm³`,
          `${volume * 2} cm³`,
        ],
        hint:
          "Volume of a rectangular prism = length × width × height.",
        explanation:
          `${length} × ${width} × ${height} = ${volume} cubic centimeters.`,
        signature:
          `measurement-volume:${length}:${width}:${height}`,
      });
    }

    case "rate": {
      const distance =
        randomInt(4, 15) * 10;

      const time =
        randomInt(2, 5);

      const speed =
        distance / time;

      return buildQuestion({
        questionText:
          `A vehicle travels ${distance} kilometers in ${time} hours. What is its average speed?`,
        correctAnswer:
          `${speed} km/h`,
        wrongAnswers: [
          `${distance * time} km/h`,
          `${distance + time} km/h`,
          `${speed + 10} km/h`,
        ],
        hint:
          "Average speed = distance ÷ time.",
        explanation:
          `${distance} ÷ ${time} = ${speed} kilometers per hour.`,
        signature:
          `measurement-rate:${distance}:${time}`,
      });
    }

    default:
      throw new Error(
        `Unsupported measurement question type: ${type}`
      );
  }
}

function generateMeasurement(
  difficulty
) {
  return generateUniqueQuestions({
    difficulty,
    createQuestion,
  });
}

module.exports =
  generateMeasurement;
