const { Router } = require("express");
const foldersRouter = Router();
const foldersController = require("../controllers/foldersController");

foldersRouter.get("/new", foldersController.createFolderGet); 
foldersRouter.get("/", foldersController.renderHomeFolder); 

module.exports = foldersRouter;  