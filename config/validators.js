const { body } = require("express-validator");

const lengthErr = (min, max) => `must be between ${min} and ${max} characters.`;
const maxLengthErr = (max) => `must not exceed ${max} characters.`;
const weakPasswordErr = `
must contain at least 8 characters, of which at least 1 lower case and upper case letters, and 1 number.
`;

const validateUser = [
  body("username")
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage(`Username ${lengthErr(1, 20)}`),
  body("password")
    .trim()
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 0,
    })
    .withMessage(`Password${weakPasswordErr}`)
    .isLength({ max: 30 })
    .withMessage(`Password ${maxLengthErr(30)}`),
  body("confirmPassword")
    .trim()
    .notEmpty()
    .withMessage("Please type in the same password again.")
    .custom((value, {req}) => {
      return value === req.body.password; 
    })
    .withMessage("Passwords do not match."), 
];

module.exports = {
  validateUser, 
}
