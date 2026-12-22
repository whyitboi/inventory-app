import * as authorQuery from "../db/queries/authors.js";
import * as constants from "../config/constants.js";
import { validationResult, matchedData, body, param } from "express-validator";
import { CustomNotFoundError, ConflictError } from "../errors/CustomErrors.js";

const MAX_INT = constants.MAX_INT;

const validateAuthorId = [
  param("authorId").isInt({ min: 1, max: MAX_INT }).toInt(),
];

const validateAuthor = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Author cannot be empty")
    .isLength({ min: 2, max: 255 })
    .withMessage("Author name must be between 2-255 characters"),
];

export const getAuthors = async (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Authors");
  const authors = await authorQuery.getAllAuthors();
  res.render("author/list", { title: page.text, authors });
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

    res.render("author/details", {
      title: author.name,
      section: page.text,
      author,
      books,
    });
  },
];

export const getNewAuthor = (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Authors");
  res.render("author/form", { title: page.text });
};

export const postNewAuthor = [
  validateAuthor,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/author");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("author/form", {
        title: page.text,
        author: { name: req.body.name },
        errors: errors.array(),
      });
    }

    const { name } = matchedData(req);
    await authorQuery.insertAuthor(name);
    res.redirect("/author");
  },
];

export const getEditAuthor = [
  validateAuthorId,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.text === "Authors");
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new CustomNotFoundError("Author not found");

    const { authorId } = matchedData(req);
    const author = await authorQuery.getAuthorById(authorId);
    if (!author) throw new CustomNotFoundError("Author not found");

    res.render("author/form", { title: page.text, author });
  },
];

export const postEditAuthor = [
  validateAuthorId,
  validateAuthor,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/author");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("author/form", {
        title: page.text,
        author: { id: req.params.authorId, name: req.body.name },
        errors: errors.array(),
      });
    }
    const { authorId, name } = matchedData(req);
    await authorQuery.updateAuthor(authorId, name);

    res.redirect("/author");
  },
];

export const postDeleteAuthor = [
  validateAuthorId,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/author");
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new CustomNotFoundError("Author not found");

    const { authorId } = matchedData(req);
    try {
      await authorQuery.deleteAuthor(authorId);
    } catch (error) {
      if (error instanceof ConflictError) {
        const author = await authorQuery.getAuthorById(authorId);
        const books = await authorQuery.getBooksByAuthorId(authorId);
        return res.status(409).render("author/details", {
          title: author.name,
          section: page.text,
          author,
          books,
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect("/author");
  },
];
