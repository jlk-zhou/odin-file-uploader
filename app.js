const path = require("node:path");
const express = require("express");
require("dotenv").config();

const passport = require("passport");
const {
  userLogin,
  session,
  serializer,
  deserializer,
} = require("./config/passport");

const foldersRouter = require("./routes/foldersRouter"); 
const filesRouter = require("./routes/filesRouter"); 
const indexRouter = require("./routes/indexRouter");

const app = express();
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: false }));

app.use(session);
app.use(passport.session());

passport.use(userLogin);
passport.serializeUser(serializer); 
passport.deserializeUser(deserializer); 

app.use("/folders", foldersRouter); 
app.use("/files", filesRouter); 
app.use("/", indexRouter);

const PORT = process.env.EXPRESS_PORT || 3000;
app.listen(PORT || 3000, (error) => {
  if (error) {
    throw error;
  }
  console.log("File uploader app - listening on port 3000");
});
