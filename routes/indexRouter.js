const { Router } = require("express"); 
const indexRouter = Router(); 
const indexController = require("../controllers/indexController"); 

indexRouter.get("/", indexController.renderIndexPage); 
indexRouter.get("/sign-up", indexController.signUpGet); 
indexRouter.post("/sign-up", indexController.signUpPost); 

module.exports = indexRouter; 