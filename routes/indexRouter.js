const { Router } = require("express");
const passport = require("passport");
const indexRouter = Router();
const indexController = require("../controllers/indexController");

indexRouter.post(
  "/log-in",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/",
  }),
);
indexRouter.get("/sign-up", indexController.signUpGet);
indexRouter.post("/sign-up", indexController.signUpPost);
indexRouter.get("/log-out", indexController.logOut); 
indexRouter.get("/", indexController.renderIndexPage);

module.exports = indexRouter;
