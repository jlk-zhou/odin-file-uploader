const { Router } = require("express");
const foldersRouter = Router();
const foldersController = require("../controllers/foldersController");

foldersRouter.get("/:folderId/new", foldersController.createFolderGet); 
foldersRouter.get("/new", foldersController.createFolderGet); 
foldersRouter.post("/:folderId/new", foldersController.createFolderPost); 
foldersRouter.post("/new", foldersController.createFolderPost); 
foldersRouter.get("/:folderId", foldersController.renderSubFolder); 
foldersRouter.get("/", foldersController.renderHomeFolder); 

module.exports = foldersRouter;  