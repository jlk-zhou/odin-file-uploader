const { validationResult } = require("express-validator");
const validators= require("../config/validators");

async function renderIndexPage(req, res) {
  res.render("index");
}

async function signUpGet(req, res) {
  res.render("sign-up-form");
}

const signUpPost = [
  validators.validateUser,
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("sign-up-form", {
        errors: errors.array(),
      });
    }
    res.redirect("/"); 
  },
];

module.exports = {
  renderIndexPage,
  signUpGet,
  signUpPost, 
};
