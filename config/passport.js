const LocalStrategy = require("passport-local").Strategy;

const expressSession = require("express-session"); 
const { prisma } = require("../lib/prisma.js");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");

const bcrypt = require("bcryptjs");
require("dotenv").config();

const userLogin = new LocalStrategy(async (username, password, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { username: username },
    });
    if (!user) {
      return done(null, false, { message: "Incorrect Username" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return done(null, false, { message: "Incorrect password" });
    }
    return done(null, user); 
  } catch (err) {
    return done(err);
  }
});

const session = expressSession({
  cookie: { maxAge: 24 * 60 * 60 * 1000, secure: false },
  secret: process.env.COOKIE_SECRET,
  resave: false,
  saveUninitialized: false,
  store: new PrismaSessionStore(prisma, {
    checkPeriod: 2 * 60 * 1000,
    dbRecordIdIsSessionId: true,
    dbRecordIdFunction: undefined,
  }),
});

const serializer = (user, done) => {
  done(null, user.id);
};

const deserializer = async (id, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: id },
    });
    done(null, user);
  } catch (err) {
    done(err);
  }
};

module.exports = {
  userLogin,
  session,
  serializer,
  deserializer,
};
