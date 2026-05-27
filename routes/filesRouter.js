const { Router } = require("express"); 
const multer = require("multer"); 
const filesRouter = Router(); 
const filesController = require("../controllers/filesController"); 

filesRouter.get("/upload", filesController.uploadGet); 
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads");
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});
const upload = multer({storage: storage}); 
filesRouter.post("/upload", upload.single("file"), filesController.uploadPost);
filesRouter.get("/delete/:fileId", filesController.deleteFile); 

module.exports = filesRouter; 