const { prisma } = require("../lib/prisma.js");
const { unlink } = require("node:fs");
const path = require("node:path");

async function uploadGet(req, res) {
  if (req.user) {
    res.render("upload-file");
  } else {
    res.redirect("/");
  }
}

async function uploadPost(req, res) {
  const file = await prisma.file.create({
    data: {
      name: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      storageKey: req.file.path,
      user: {
        connect: { id: req.user.id },
      },
    },
  });
  res.redirect("/");
}

async function deleteFile(req, res) {
  const deleteFile = await prisma.file.delete({
    where: {
      id: req.params.fileId,
    },
  });
  unlink(path.resolve(`./${deleteFile.storageKey}`), (err) => {
    if (err) throw err;
  });
  res.redirect("/folders");
}

module.exports = {
  uploadGet,
  uploadPost,
  deleteFile,
};
