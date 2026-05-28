const { prisma } = require("../lib/prisma.js");
const { unlink } = require("node:fs");
const path = require("node:path");

async function uploadGet(req, res) {
  if (req.user) {
    res.render("upload-file", {
      folderId: req.params.folderId,
    });
  } else {
    res.redirect("/");
  }
}

async function uploadPost(req, res) {
  const query = {
    data: {
      name: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      storageKey: req.file.path,
      user: {
        connect: { id: req.user.id },
      },
    },
  };
  if (req.params.folderId) {
    query.data.folder = { connect: { id: req.params.folderId } };
  }
  const file = await prisma.file.create(query);
  res.redirect(`/folders/${req.params.folderId ? req.params.folderId : ""}`);
}

function formatBytes(bytes, decimals = 2) {
  if (!+bytes) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

async function renderFileDetails(req, res) {
  const file = await prisma.file.findUnique({
    where: {
      userId: req.user.id,
      id: req.params.fileId,
    },
  });
  const fileSize = formatBytes(file.size);
  res.render("file-details", { file: file, fileSize: fileSize });
}

async function downloadFile(req, res) {
  const file = await prisma.file.findUnique({
    where: {
      userId: req.user.id, 
      id: req.params.fileId, 
    }
  }); 
  const filePath = path.join(__dirname, "/..", file.storageKey); 
  res.download(filePath); 
}

async function deleteFile(req, res) {
  const deleteFile = await prisma.file.delete({
    where: {
      id: req.params.fileId,
    },
  });
  // unlink(path.resolve(`./${deleteFile.storageKey}`), (err) => {
  //   if (err) throw err;
  // });
  res.redirect(`/folders/${deleteFile.folderId ? deleteFile.folderId : ""}`);
}

module.exports = {
  uploadGet,
  uploadPost,
  renderFileDetails,
  downloadFile, 
  deleteFile,
};
