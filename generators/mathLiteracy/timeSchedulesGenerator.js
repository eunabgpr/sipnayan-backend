const {
  randomInt,
  buildQuestion,
  generateUniqueQuestions,
} = require(
  "./mathLiteracyGeneratorUtils"
);

function toMinutes(
  hour,
  minute
) {
  return hour * 60 + minute;
}

function formatTime(totalMinutes) {
  const normalized =
    ((totalMinutes % 1440) + 1440) %
    1440;

  let hour24 =
    Math.floor(normalized / 60);

  const minute =
    normalized % 60;

  const period =
    hour24 >= 12
      ? "PM"
      : "AM";

  let hour12 =
    hour24 % 12;

  if (hour12 === 0) {
    hour12 = 12;
  }

  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

function formatDuration(minutes) {
  const hours =
    Math.floor(minutes / 60);

  const remaining =
    minutes % 60;

  if (hours === 0) {
    return `${remaining} minutes`;
  }

  if (remaining === 0) {
    return `${hours} hour${hours === 1 ? "" : "s"}`;
  }

  return `${hours} hour${hours === 1 ? "" : "s"} and ${remaining} minutes`;
}

function createQuestion(difficulty) {
  const typePool = {
    Easy: [
      "endTime",
      "duration",
    ],
    Medium: [
      "endTime",
      "duration",
      "scheduleGap",
      "arrival",
    ],
    Hard: [
      "endTime",
      "duration",
      "scheduleGap",
      "arrival",
      "multiActivity",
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
    case "endTime": {
      const startHour =
        randomInt(6, 18);

      const startMinute = [
        0,
        15,
        30,
        45,
      ][randomInt(0, 3)];

      const duration = [
        30,
        45,
        60,
        75,
        90,
        120,
      ][randomInt(0, 5)];

      const start =
        toMinutes(
          startHour,
          startMinute
        );

      const end =
        start + duration;

      return buildQuestion({
        questionText:
          `A class starts at ${formatTime(start)} and lasts ${formatDuration(duration)}. What time does it end?`,
        correctAnswer:
          formatTime(end),
        wrongAnswers: [
          formatTime(
            end + 30
          ),
          formatTime(
            end - 30
          ),
          formatTime(
            start + 60
          ),
        ],
        hint:
          "Add the duration to the starting time.",
        explanation:
          `${formatTime(start)} plus ${formatDuration(duration)} is ${formatTime(end)}.`,
        signature:
          `time-end:${start}:${duration}`,
      });
    }

    case "duration": {
      const startHour =
        randomInt(6, 16);

      const startMinute = [
        0,
        15,
        30,
        45,
      ][randomInt(0, 3)];

      const duration = [
        45,
        60,
        75,
        90,
        105,
        120,
        150,
      ][randomInt(0, 6)];

      const start =
        toMinutes(
          startHour,
          startMinute
        );

      const end =
        start + duration;

      return buildQuestion({
        questionText:
          `An event starts at ${formatTime(start)} and ends at ${formatTime(end)}. How long does it last?`,
        correctAnswer:
          formatDuration(duration),
        wrongAnswers: [
          formatDuration(
            Math.max(
              15,
              duration - 30
            )
          ),
          formatDuration(
            duration + 30
          ),
          formatDuration(
            duration + 60
          ),
        ],
        hint:
          "Subtract the starting time from the ending time.",
        explanation:
          `${formatTime(end)} - ${formatTime(start)} = ${formatDuration(duration)}.`,
        signature:
          `time-duration:${start}:${end}`,
      });
    }

    case "scheduleGap": {
      const firstEnd =
        toMinutes(
          randomInt(8, 14),
          [
            0,
            15,
            30,
            45,
          ][randomInt(0, 3)]
        );

      const gap = [
        15,
        30,
        45,
        60,
        75,
      ][randomInt(0, 4)];

      const secondStart =
        firstEnd + gap;

      return buildQuestion({
        questionText:
          `One activity ends at ${formatTime(firstEnd)}, and the next begins at ${formatTime(secondStart)}. How much free time is there between them?`,
        correctAnswer:
          formatDuration(gap),
        wrongAnswers: [
          formatDuration(
            gap + 15
          ),
          formatDuration(
            Math.max(0, gap - 15)
          ),
          formatDuration(
            gap + 60
          ),
        ],
        hint:
          "Subtract the earlier time from the later time.",
        explanation:
          `The interval from ${formatTime(firstEnd)} to ${formatTime(secondStart)} is ${formatDuration(gap)}.`,
        signature:
          `time-gap:${firstEnd}:${secondStart}`,
      });
    }

    case "arrival": {
      const departure =
        toMinutes(
          randomInt(5, 15),
          [
            0,
            15,
            30,
            45,
          ][randomInt(0, 3)]
        );

      const travel = [
        35,
        45,
        60,
        75,
        90,
        120,
      ][randomInt(0, 5)];

      const arrival =
        departure + travel;

      return buildQuestion({
        questionText:
          `A bus leaves at ${formatTime(departure)} and the trip takes ${formatDuration(travel)}. What time will it arrive?`,
        correctAnswer:
          formatTime(arrival),
        wrongAnswers: [
          formatTime(
            arrival + 30
          ),
          formatTime(
            arrival - 30
          ),
          formatTime(
            departure + 60
          ),
        ],
        hint:
          "Add the travel time to the departure time.",
        explanation:
          `${formatTime(departure)} plus ${formatDuration(travel)} is ${formatTime(arrival)}.`,
        signature:
          `time-arrival:${departure}:${travel}`,
      });
    }

    case "multiActivity": {
      const start =
        toMinutes(
          randomInt(7, 11),
          0
        );

      const first =
        randomInt(2, 5) * 30;

      const breakTime = [
        15,
        30,
        45,
      ][randomInt(0, 2)];

      const second =
        randomInt(2, 5) * 30;

      const end =
        start +
        first +
        breakTime +
        second;

      return buildQuestion({
        questionText:
          `A workshop starts at ${formatTime(start)}. The first session lasts ${formatDuration(first)}, followed by a ${formatDuration(breakTime)} break, then a second session lasting ${formatDuration(second)}. When does the workshop end?`,
        correctAnswer:
          formatTime(end),
        wrongAnswers: [
          formatTime(
            end + 30
          ),
          formatTime(
            end - breakTime
          ),
          formatTime(
            end - 30
          ),
        ],
        hint:
          "Add both session lengths and the break to the start time.",
        explanation:
          `Total time is ${formatDuration(first + breakTime + second)}. Adding this to ${formatTime(start)} gives ${formatTime(end)}.`,
        signature:
          `time-multi:${start}:${first}:${breakTime}:${second}`,
      });
    }

    default:
      throw new Error(
        `Unsupported time question type: ${type}`
      );
  }
}

function generateTimeSchedules(
  difficulty
) {
  return generateUniqueQuestions({
    difficulty,
    createQuestion,
  });
}

module.exports =
  generateTimeSchedules;
