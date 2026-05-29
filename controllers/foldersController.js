const { prisma } = require("../lib/prisma");
const validators = require("../config/validators");
const { validationResult } = require("express-validator");
const { escapeIdentifier } = require("pg");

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

// Helper for getting parent folders given a folder
async function getParentFolders(folder) {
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
  return parentFolders;
}

async function renderSubFolder(req, res) {
  if (req.user) {
    // Get current folder
    const folder = await prisma.folder.findUnique({
      where: { id: req.params.folderId },
      include: { subfolders: true },
    });

    // Get parent folders for generating dir path
    const parentFolders = await getParentFolders(folder);

    // Get files within this folder
    const files = await prisma.file.findMany({
      where: { userId: req.user.id, folderId: req.params.folderId },
    });

    // Parent folders are for navigation, while also displaying subfolders and files
    res.render("folders/subfolder", {
      folder: folder,
      parentFolders: parentFolders,
      subfolders: folder.subfolders,
      files: files,
    });
  } else {
    res.render("/");
  }
}

async function createFolderGet(req, res) {
  if (req.params.folderId) {
    const currentFolder = await prisma.folder.findUnique({
      where: { id: req.params.folderId },
      include: { subfolders: true },
    });
    const parentFolders = await getParentFolders(currentFolder);
    res.render("folders/new", {
      folder: currentFolder,
      parentFolders: parentFolders,
      subfolders: currentFolder.subfolders,
    });
  } else {
    const folders = await prisma.folder.findMany({
      where: {
        userId: req.user.id,
        parentId: null,
      },
    });
    res.render("folders/new", {
      folder: null,
      parentFolders: null,
      subfolders: folders,
    });
  }
}

const createFolderPost = [
  validators.validateFolder,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.params.folderId) {
        const currentFolder = await prisma.folder.findUnique({
          where: { id: req.params.folderId },
          include: { subfolders: true },
        });
        const parentFolders = await getParentFolders(currentFolder);
        return res.status(400).render("folders/new", {
          folder: currentFolder,
          parentFolders: parentFolders,
          subfolders: currentFolder.subfolders,
          errors: errors.array(),
        });
      } else {
        const folders = await prisma.folder.findMany({
          where: {
            userId: req.user.id,
            parentId: null,
          },
        });
        return res.status(400).render("folders/new", {
          folder: null,
          parentFolders: null,
          subfolders: folders,
          errors: errors.array(),
        });
      }
    }

    const parent = req.params.folderId
      ? { connect: { id: req.params.folderId } }
      : undefined;
    const folder = await prisma.folder.create({
      data: {
        name: req.body.folderName,
        user: { connect: { id: req.user.id } },
        parent: parent,
      },
    });
    if (req.params.folderId) {
      res.redirect(`/folders/${req.params.folderId}`);
    } else {
      res.redirect("/");
    }
  },
];

async function renameFolderGet(req, res) {
  const folder = await prisma.folder.findUnique({
    where: { id: req.params.folderId },
  });
  res.render("folders/rename", { folder: folder });
}

const renameFolderPost = [
  validators.validateFolderRename,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const folder = await prisma.folder.findUnique({
        where: { id: req.params.folderId },
      });
      return res.status(400).render("folders/rename", {
        folder: folder,
        errors: errors.array(),
      });
    }
    const folder = await prisma.folder.update({
      where: { id: req.params.folderId },
      data: { name: req.body.newFolderName },
    });
    if (folder.parentId) {
      res.redirect(`/folders/${folder.parentId}`);
    } else {
      res.redirect("/folders");
    }
  },
];

async function deleteFolder(req, res) {
  const deleteFolder = await prisma.folder.delete({
    where: {
      id: req.params.folderId,
    },
  });
  const redirectUrl = deleteFolder.parentId
    ? `/folders/${deleteFolder.parentId}`
    : "/folders";
  res.redirect(redirectUrl);
}

module.exports = {
  renderHomeFolder,
  renderSubFolder,
  createFolderGet,
  createFolderPost,
  renameFolderGet,
  renameFolderPost,
  deleteFolder,
};
