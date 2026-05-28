const { Router } = require("express");
const foldersRouter = Router();
const foldersController = require("../controllers/foldersController");

foldersRouter.get("/:folderId/new", foldersController.createFolderGet); 
foldersRouter.get("/new", foldersController.createFolderGet); 
foldersRouter.post("/:folderId/new", foldersController.createFolderPost); 
foldersRouter.post("/new", foldersController.createFolderPost); 

foldersRouter.get("/rename/:folderId", foldersController.renameFolderGet); 
foldersRouter.post("/rename/:folderId", foldersController.renameFolderPost); 

foldersRouter.get("/:folderId", foldersController.renderSubFolder); 
foldersRouter.get("/delete/:folderId", foldersController.deleteFolder); 
foldersRouter.get("/", foldersController.renderHomeFolder); 

module.exports = foldersRouter;  