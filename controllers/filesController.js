const { prisma } = require("../lib/prisma.js");
const { unlink } = require("node:fs");
const path = require("node:path");
const supabase = require("../lib/supabase.js");
require("dotenv").config();
const validators = require("../config/validators.js");
const { validationResult } = require("express-validator");

async function uploadGet(req, res) {
  if (req.user) {
    res.render("upload-file", {
      folderId: req.params.folderId,
    });
  } else {
    res.redirect("/");
  }
}

const uploadPost = [
  validators.validateFile,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("upload-file", {
        folderId: req.params.folderId,
        errors: errors.array(),
      });
    }

    const id = crypto.randomUUID();

    // Upload binary to supabase
    const { data, error } = await supabase.storage
      .from("file")
      .upload(
        `uploads/${id}.${req.file.mimetype.split("/")[1]}`,
        req.file.buffer,
        {
          cacheControl: "3600",
          upsert: false,
        },
      );
    if (error) {
      throw Error(error);
    }

    // Get public url for file to be stored in db
    const publicUrl = `${process.env.SUPABASE_URL}/storage/v1/object/public/file/uploads/${id}.${req.file.mimetype.split("/")[1]}`;

    // Create a new record in prisma db
    const query = {
      data: {
        id: id,
        name: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
        storageKey: publicUrl,
        user: {
          connect: { id: req.user.id },
        },
      },
    };
    if (req.params.folderId) {
      query.data.folder = { connect: { id: req.params.folderId } };
    }
    const file = await prisma.file.create(query);

    // Render parent folder page
    res.redirect(`/folders/${req.params.folderId ? req.params.folderId : ""}`);
  },
];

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

async function deleteFile(req, res) {
  // Delete record from db
  const deleteFile = await prisma.file.delete({
    where: {
      id: req.params.fileId,
    },
  });

  // Delete binary from supabase
  const { data, error } = await supabase.storage
    .from("file")
    .remove([
      `uploads/${req.params.fileId}.${deleteFile.mimeType.split("/")[1]}`,
    ]);
  if (error) {
    throw Error(error);
  }

  res.redirect(`/folders/${deleteFile.folderId ? deleteFile.folderId : ""}`);
}

module.exports = {
  uploadGet,
  uploadPost,
  renderFileDetails,
  deleteFile,
};
