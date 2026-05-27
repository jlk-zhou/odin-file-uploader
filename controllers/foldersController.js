const { prisma } = require("../lib/prisma");

async function renderHomeFolder(req, res) {
  if (req.user) {
    // Get all the home or root folders from db
    const folders = await prisma.folder.findMany({
      where: {
        userId: req.user.id,
        // Root folders don't have parent
        parentId: null,
      },
    });

    // Get all the files in home dir from db
    const files = await prisma.file.findMany({
      where: {
        userId: req.user.id,
        // Home files don't belong to any folder
        folderId: null,
      },
    });

    // Home page contains root dirs and home files in that order
    res.render("folders/home", {
      user: req.user,
      folders: folders,
      files: files,
    });
  } else {
    res.redirect("/");
  }
}

async function renderSubFolder(req, res) {
  if (req.user) {
    // Get current folder
    const folder = await prisma.folder.findUnique({
      where: { id: req.params.folderId },
      include: { subfolders: true },
    });

    // Get parent folders for generating dir path
    let currentFolder = folder;
    const parentFolders = [];
    while (true) {
      if (currentFolder.parentId) {
        const parentFolder = await prisma.folder.findUnique({
          where: { id: currentFolder.parentId },
        });
        parentFolders.unshift({ ...parentFolder });
        currentFolder = parentFolder;
      } else {
        break;
      }
    }

    // Parent folders are for navigation, while also displaying subfolders and files
    res.render("folders/subfolder", {
      folder: folder,
      parentFolders: parentFolders,
      subfolders: folder.subfolders,
    });
  } else {
    res.render("/");
  }
}

async function createHomeFolderGet(req, res) {
  // if (req.params.folderId) {
  //   currentFolder = await prisma.folder.findUnique({
  //     where: { id: req.params.folderId },
  //   });
  // } else {
  //   currentFolder = "Home"; 
  // }
  res.render("folders/new");
}

module.exports = {
  renderHomeFolder,
  renderSubFolder,
  createHomeFolderGet,
};
