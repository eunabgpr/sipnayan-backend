function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);

  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }

  return a;
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

function simplifyFraction(numerator, denominator) {
  const divisor = gcd(numerator, denominator);

  return {
    numerator: numerator / divisor,
    denominator: denominator / divisor,
  };
}

function randomFraction(
  minNumerator = 1,
  maxNumerator = 12,
  minDenominator = 2,
  maxDenominator = 12,
) {
  let denominator = randomInt(
    minDenominator,
    maxDenominator,
  );

  let numerator = randomInt(
    minNumerator,
    denominator - 1,
  );

  return simplifyFraction(
    numerator,
    denominator,
  );
}

function equivalentFraction(
  numerator,
  denominator,
) {
  const multiplier = randomInt(2, 5);

  return {
    numerator: numerator * multiplier,
    denominator: denominator * multiplier,
  };
}

function compareFractions(first, second) {
  const left =
    first.numerator * second.denominator;

  const right =
    second.numerator * first.denominator;

  if (left > right) return 1;

  if (left < right) return -1;

  return 0;
}

function addFractions(first, second) {
  const denominator = lcm(
    first.denominator,
    second.denominator,
  );

  const numerator =
    first.numerator *
      (denominator /
        first.denominator) +
    second.numerator *
      (denominator /
        second.denominator);

  return simplifyFraction(
    numerator,
    denominator,
  );
}

function subtractFractions(
  first,
  second,
) {
  const denominator = lcm(
    first.denominator,
    second.denominator,
  );

  const numerator =
    first.numerator *
      (denominator /
        first.denominator) -
    second.numerator *
      (denominator /
        second.denominator);

  return simplifyFraction(
    numerator,
    denominator,
  );
}

function fractionToString(
  numerator,
  denominator,
) {
  return `${numerator}/${denominator}`;
}

module.exports = {
  randomInt,
  gcd,
  lcm,
  simplifyFraction,
  randomFraction,
  equivalentFraction,
  compareFractions,
  addFractions,
  subtractFractions,
  fractionToString,
};