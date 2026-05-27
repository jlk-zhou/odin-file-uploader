const { prisma } = require("../lib/prisma"); 

async function renderHomeFolder(req, res) {
  if (req.user) {
    const files = await prisma.file.findMany({
      where: {
        userId: req.user.id, 
        folderId: null,
      },
    });
    res.render("folders/home", {
      user: req.user,
      files: files, 
    });
  } else {
    res.redirect("/");
  }
}

async function createFolderGet(req, res) {
  res.render("folders/new");
}

module.exports = {
  renderHomeFolder,
  createFolderGet,
};
