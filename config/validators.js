const { body } = require("express-validator");
const { prisma } = require("../lib/prisma.js");

const lengthErr = (min, max) => `must be between ${min} and ${max} characters.`;
const maxLengthErr = (max) => `must not exceed ${max} characters.`;
const emptyErr = "must not be empty.";
const nameTakenErr = "name already taken.";
const weakPasswordErr = `
must contain at least 8 characters, of which at least 1 lower case and upper case letters, and 1 number.
`;
const sizeErr = "size must not exceed 10MB.";
const fileTypeErr = "must be in one of following formats: .jpeg, .jpg, .gif, .png, .svg, .pdf, .txt, .md."; 

const validateUser = [
  body("username")
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage(`Username ${lengthErr(1, 20)}`)
    .custom(async (value) => {
      const user = await prisma.user.findFirst({
        where: {
          name: value,
        },
      });
      if (user) {
        throw new Error("Username already taken.");
      }
    })
    .withMessage("Username already taken."),
  body("password")
    .trim()
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 0,
    })
    .withMessage(`Password${weakPasswordErr}`)
    .isLength({ max: 30 })
    .withMessage(`Password ${maxLengthErr(30)}`),
  body("confirmPassword")
    .trim()
    .notEmpty()
    .withMessage("Please type in the same password again.")
    .custom((value, { req }) => {
      return value === req.body.password;
    })
    .withMessage("Passwords do not match."),
];

const validateFolder = [
  body("folderName")
    .trim()
    .notEmpty()
    .withMessage(`Folder name ${emptyErr}`)
    .custom(async (value, { req }) => {
      let folder;
      req.params.folderId
        ? (folder = await prisma.folder.findFirst({
            where: {
              parentId: req.params.folderId,
              name: value,
            },
          }))
        : (folder = await prisma.folder.findFirst({
            where: {
              parentId: null,
              name: value,
            },
          }));
      if (folder) {
        throw new Error(`Folder ${nameTakenErr}`);
      }
    })
    .withMessage(`Folder ${nameTakenErr}`),
];

const validateFolderRename = [
  body("newFolderName")
    .trim()
    .notEmpty()
    .withMessage(`Folder name ${emptyErr}`)
    .custom(async (value, { req }) => {
      const folder = await prisma.folder.findUnique({
        where: {
          id: req.params.folderId,
        },
        include: {
          parent: true,
        },
      });

      const siblings = await prisma.folder.findMany({
        where: {
          parentId: folder.parentId,
        },
      });

      const takenNames = siblings.map((folder) => {
        return folder.name;
      });

      if (takenNames.includes(value)) {
        throw new Error(`Folder ${nameTakenErr}`);
      }
    })
    .withMessage(`Folder ${nameTakenErr}`),
];

const validateFile = [
  body("file")
    .custom((value, { req }) => {
      if (!req.file) {
        throw new Error("Please select a file.");
        return false;
      } else {
        return true;
      }
    })
    .withMessage("Please select a file.")
    .custom((value, { req }) => {
      if (req.file.size > 10 * 1024 * 1024) {
        throw new Error(`File ${sizeErr}`);
        return false;
      } else {
        return true;
      }
    })
    .withMessage(`File ${sizeErr}`)
    .custom((value, { req }) => {
      const ALLOWED_MIMETYPES = [
        "image/jpeg",
        "image/gif",
        "image/png",
        "image/svg",
        "application/pdf",
        "text/plain",
        "text/markdown",
      ];
      if (!ALLOWED_MIMETYPES.includes(req.file.mimetype)) {
        throw new Error(`File ${fileTypeErr}`);
        return false;
      } else {
        return true;
      }
    })
    .withMessage(`File ${fileTypeErr}`),
];

module.exports = {
  validateUser,
  validateFolder,
  validateFolderRename,
  validateFile,
};
