const {
  randomInt,
  buildQuestion,
  generateUniqueQuestions,
  formatMoney,
} = require(
  "./mathLiteracyGeneratorUtils"
);

function createQuestion(difficulty) {
  const typePool = {
    Easy: [
      "change",
      "discount",
      "simpleBudget",
    ],
    Medium: [
      "change",
      "discount",
      "simpleBudget",
      "simpleInterest",
      "unitPrice",
    ],
    Hard: [
      "discount",
      "simpleBudget",
      "simpleInterest",
      "unitPrice",
      "successiveDiscount",
      "profitLoss",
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
    case "change": {
      const price = randomInt(
        40,
        difficulty === "Easy"
          ? 500
          : 1500
      );

      const paymentStep =
        difficulty === "Easy"
          ? 50
          : 100;

      const payment =
        Math.ceil(
          price / paymentStep
        ) *
        paymentStep +
        paymentStep;

      const answer =
        payment - price;

      return buildQuestion({
        questionText:
          `An item costs ${formatMoney(price)}. If you pay ${formatMoney(payment)}, how much change should you receive?`,
        correctAnswer:
          formatMoney(answer),
        wrongAnswers: [
          formatMoney(answer + 10),
          formatMoney(
            Math.max(0, answer - 10)
          ),
          formatMoney(price - answer),
        ],
        hint:
          "Subtract the cost of the item from the amount paid.",
        explanation:
          `${formatMoney(payment)} - ${formatMoney(price)} = ${formatMoney(answer)}.`,
        signature:
          `money-change:${price}:${payment}`,
      });
    }

    case "discount": {
      const originalPrice =
        randomInt(2, 20) * 100;

      const discountRate = [
        10,
        15,
        20,
        25,
        30,
      ][randomInt(0, 4)];

      const discount =
        originalPrice *
        discountRate /
        100;

      const salePrice =
        originalPrice - discount;

      return buildQuestion({
        questionText:
          `A product costs ${formatMoney(originalPrice)} and is discounted by ${discountRate}%. What is the sale price?`,
        correctAnswer:
          formatMoney(salePrice),
        wrongAnswers: [
          formatMoney(discount),
          formatMoney(
            originalPrice + discount
          ),
          formatMoney(
            salePrice + 100
          ),
        ],
        hint:
          "Find the discount amount, then subtract it from the original price.",
        explanation:
          `${discountRate}% of ${formatMoney(originalPrice)} is ${formatMoney(discount)}. The sale price is ${formatMoney(originalPrice)} - ${formatMoney(discount)} = ${formatMoney(salePrice)}.`,
        signature:
          `money-discount:${originalPrice}:${discountRate}`,
      });
    }

    case "simpleBudget": {
      const income =
        randomInt(10, 30) * 500;

      const food =
        randomInt(2, 7) * 500;

      const transport =
        randomInt(1, 4) * 500;

      const school =
        randomInt(1, 5) * 500;

      const remaining =
        income -
        food -
        transport -
        school;

      return buildQuestion({
        questionText:
          `A student has a monthly allowance of ${formatMoney(income)}. They spend ${formatMoney(food)} on food, ${formatMoney(transport)} on transportation, and ${formatMoney(school)} on school needs. How much remains?`,
        correctAnswer:
          formatMoney(remaining),
        wrongAnswers: [
          formatMoney(
            income - food
          ),
          formatMoney(
            income - transport - school
          ),
          formatMoney(
            food +
            transport +
            school
          ),
        ],
        hint:
          "Add all expenses first, then subtract the total from the allowance.",
        explanation:
          `Total expenses are ${formatMoney(food + transport + school)}. The remaining amount is ${formatMoney(income)} - ${formatMoney(food + transport + school)} = ${formatMoney(remaining)}.`,
        signature:
          `money-budget:${income}:${food}:${transport}:${school}`,
      });
    }

    case "simpleInterest": {
      const principal =
        randomInt(5, 25) * 1000;

      const rate = [
        2,
        3,
        4,
        5,
        6,
      ][randomInt(0, 4)];

      const years =
        randomInt(1, 5);

      const interest =
        principal *
        rate *
        years /
        100;

      return buildQuestion({
        questionText:
          `How much simple interest is earned on ${formatMoney(principal)} at ${rate}% per year for ${years} year${years === 1 ? "" : "s"}?`,
        correctAnswer:
          formatMoney(interest),
        wrongAnswers: [
          formatMoney(
            principal *
            rate /
            100
          ),
          formatMoney(
            principal + interest
          ),
          formatMoney(
            interest + rate * 100
          ),
        ],
        hint:
          "Use I = P × r × t, with the rate written as a decimal.",
        explanation:
          `I = ${formatMoney(principal)} × ${rate / 100} × ${years} = ${formatMoney(interest)}.`,
        signature:
          `money-interest:${principal}:${rate}:${years}`,
      });
    }

    case "unitPrice": {
      const quantityA =
        randomInt(2, 6);

      const unitPriceA =
        randomInt(20, 80);

      const priceA =
        quantityA * unitPriceA;

      const quantityB =
        randomInt(2, 6);

      let unitPriceB =
        randomInt(20, 80);

      while (
        unitPriceB === unitPriceA
      ) {
        unitPriceB =
          randomInt(20, 80);
      }

      const priceB =
        quantityB * unitPriceB;

      const better =
        unitPriceA < unitPriceB
          ? "Package A"
          : "Package B";

      return buildQuestion({
        questionText:
          `Package A has ${quantityA} items for ${formatMoney(priceA)}. Package B has ${quantityB} items for ${formatMoney(priceB)}. Which package has the lower unit price?`,
        correctAnswer:
          better,
        wrongAnswers: [
          better === "Package A"
            ? "Package B"
            : "Package A",
          "Both have the same unit price",
          "There is not enough information",
        ],
        hint:
          "Divide each package price by its number of items.",
        explanation:
          `Package A costs ${formatMoney(unitPriceA)} per item, while Package B costs ${formatMoney(unitPriceB)} per item. Therefore, ${better} is cheaper per item.`,
        signature:
          `money-unit:${quantityA}:${priceA}:${quantityB}:${priceB}`,
      });
    }

    case "successiveDiscount": {
      const originalPrice =
        randomInt(10, 30) * 500;

      const firstRate = [
        10,
        20,
        25,
      ][randomInt(0, 2)];

      const secondRate = [
        5,
        10,
        15,
      ][randomInt(0, 2)];

      const afterFirst =
        originalPrice *
        (1 - firstRate / 100);

      const finalPrice =
        afterFirst *
        (1 - secondRate / 100);

      return buildQuestion({
        questionText:
          `A product priced at ${formatMoney(originalPrice)} receives a ${firstRate}% discount, then an additional ${secondRate}% discount. What is the final price?`,
        correctAnswer:
          formatMoney(finalPrice),
        wrongAnswers: [
          formatMoney(
            originalPrice *
            (1 -
              (firstRate +
                secondRate) /
                100)
          ),
          formatMoney(afterFirst),
          formatMoney(
            originalPrice -
            secondRate *
            100
          ),
        ],
        hint:
          "Apply the second discount to the already-discounted price, not to the original price.",
        explanation:
          `After the first discount, the price is ${formatMoney(afterFirst)}. Applying the second discount gives ${formatMoney(finalPrice)}.`,
        signature:
          `money-successive:${originalPrice}:${firstRate}:${secondRate}`,
      });
    }

    case "profitLoss": {
      const cost =
        randomInt(5, 20) * 200;

      const rate = [
        10,
        15,
        20,
        25,
      ][randomInt(0, 3)];

      const isProfit =
        Math.random() < 0.5;

      const amount =
        cost * rate / 100;

      const sellingPrice =
        isProfit
          ? cost + amount
          : cost - amount;

      const correct =
        isProfit
          ? `Profit of ${formatMoney(amount)}`
          : `Loss of ${formatMoney(amount)}`;

      return buildQuestion({
        questionText:
          `An item was bought for ${formatMoney(cost)} and sold for ${formatMoney(sellingPrice)}. What was the result?`,
        correctAnswer:
          correct,
        wrongAnswers: [
          isProfit
            ? `Loss of ${formatMoney(amount)}`
            : `Profit of ${formatMoney(amount)}`,
          `No profit or loss`,
          isProfit
            ? `Profit of ${formatMoney(rate)}`
            : `Loss of ${formatMoney(rate)}`,
        ],
        hint:
          "Compare the selling price with the cost price.",
        explanation:
          isProfit
            ? `The selling price is higher than the cost by ${formatMoney(amount)}, so there is a profit.`
            : `The selling price is lower than the cost by ${formatMoney(amount)}, so there is a loss.`,
        signature:
          `money-profit-loss:${cost}:${sellingPrice}`,
      });
    }

    default:
      throw new Error(
        `Unsupported money question type: ${type}`
      );
  }
}

function generateMoneyFinance(
  difficulty
) {
  return generateUniqueQuestions({
    difficulty,
    createQuestion,
  });
}

module.exports =
  generateMoneyFinance;
