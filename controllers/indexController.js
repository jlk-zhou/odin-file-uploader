const { validationResult } = require("express-validator");
const validators = require("../config/validators");
const { prisma } = require("../lib/prisma.js");
const bcrypt = require("bcryptjs");

async function renderIndexPage(req, res) {
  if (req.user) {
    res.redirect("/folders");
  } else {
    res.render("index");
  }
}

async function signUpGet(req, res) {
  res.render("sign-up-form");
}

const signUpPost = [
  validators.validateUser,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("sign-up-form", {
        errors: errors.array(),
      });
    }
    try {
      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      await prisma.user.create({
        data: {
          username: req.body.username,
          password: hashedPassword,
        },
      });
    } catch (err) {
      return next(err);
    }
    res.redirect("/");
  },
];

const logOut = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
};

module.exports = {
  renderIndexPage,
  signUpGet,
  signUpPost,
  logOut,
};
