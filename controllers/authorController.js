import * as authorQuery from "../db/queries/authors.js";
import { validationResult, matchedData, body, param } from "express-validator";
import {
  CustomNotFoundError,
  ConflictError,
} from "../errors/CustomNotFoundErrors.js";

const MAX_INT = 9999999;

const validateAuthorId = [
  param("authorId").isInt({ min: 1, max: MAX_INT }).toInt(),
];

const validateAuthor = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Author cannot be empty")
    .isLength({ min: 4, max: 255 })
    .withMessage("Author name must be between 4-255 characters"),
];

export const getAuthors = async (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Authors");
  const authors = await authorQuery.getAllAuthors();
  res.render("author/list", { title: page.title, authors });
};

export const getAuthor = [
  validateAuthorId,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.text === "Authors");
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      res.status(404);
      throw new CustomNotFoundError("Author not found");
    }

    const { authorId } = matchedData(req);
    const author = await authorQuery.getAuthorById(authorId);
    if (!author) throw new CustomNotFoundError("Author not found");

    const books = await authorQuery.getBooksByAuthorId(authorId);

    res.render("author/details", { title: page.text, author, books });
  },
];

export const getNewAuthor = (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Authors");
  res.render("authors/form", { title: page.text });
};
