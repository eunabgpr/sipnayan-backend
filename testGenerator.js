const generateBasicOperations =
  require("./generators/arithmetic/basicOperationsGenerator");

try {
  const questions =
    generateBasicOperations("Easy");

  console.log(questions);
  console.log(
    `Generated: ${questions.length} questions`,
  );
} catch (error) {
  console.error(error.message);
}