const { Router } = require("express"); 
const multer = require("multer"); 
const storage = multer.memoryStorage(); 
const upload = multer({ storage: storage }); 
const filesRouter = Router(); 
const filesController = require("../controllers/filesController"); 

filesRouter.get("/upload/:folderId", filesController.uploadGet); 
filesRouter.get("/upload", filesController.uploadGet); 
filesRouter.post("/upload/:folderId", upload.single("file"), filesController.uploadPost); 
filesRouter.post("/upload", upload.single("file"), filesController.uploadPost);
filesRouter.get("/delete/:fileId", filesController.deleteFile); 
filesRouter.get("/:fileId", filesController.renderFileDetails); 

module.exports = filesRouter; 