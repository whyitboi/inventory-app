import * as bookQuery from "../db/queries/books.js";
import * as constants from "../config/constants.js";
import * as authorQuery from "../db/queries/authors.js";
import * as genreQuery from "../db/queries/genres.js";
import * as publisherQuery from "../db/queries/publishers.js";
import { param, body, matchedData, validationResult } from "express-validator";
import { CustomNotFoundError, ConflictError } from "../errors/CustomErrors.js";

const MAX_INT = constants.MAX_INT;
const validateBookId = [
  param("bookId").isInt({ min: 1, max: MAX_INT }).toInt(),
];
const validateBook = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ min: 2, max: 255 })
    .withMessage("Title must be between 2-255 characters"),
  body("isbn")
    .optional({ values: "falsy" })
    .customSanitizer((value) => value.replace(/[-\s]/g, "")) //handles - snd whitespace
    .isISBN(13)
    .withMessage("ISBN must be a valid 13-digit ISBN"),
  body("yearPublished")
    .trim()
    .optional({ values: "falsy" })
    .isInt({ min: 1000, max: new Date().getFullYear() })
    .withMessage("Year cannot be less than 1000 or greater than this year")
    .toInt(),
  body("price")
    .isFloat({ min: 0, max: 9999.99 })
    .withMessage("Price must be between 0.0 and 9999.99")
    .toFloat(),
  body("stock")
    .isInt({ min: 0, max: 100000 })
    .withMessage("Stock must be between 0-100000")
    .toInt(),
  body("publisherId")
    .optional({ values: "falsy" })
    .isInt({ min: 1 })
    .withMessage("Invalid Publisher Id")
    .toInt(),
  body("authorIds")
    .customSanitizer((value) => [].concat(value ?? []))
    .isArray({ min: 1 })
    .withMessage("Choose at least one author"),
  body("authorIds.*")
    .isInt({ min: 1 })
    .withMessage("Invalid Author Id")
    .toInt(),
  body("genreIds").customSanitizer((value) => [].concat(value ?? [])),
  body("genreIds.*").isInt({ min: 1 }).withMessage("Invalid Genre Id").toInt(),
];

/*------------Helper function-------------*/
const getFormOptions = async () => {
  const [publishers, authors, genres] = await Promise.all([
    publisherQuery.getAllPublishers(),
    authorQuery.getAllAuthors(),
    genreQuery.getAllGenres(),
  ]);
  return { publishers, authors, genres };
};

export const getBooks = async (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Books");
  const books = await bookQuery.getAllBooks();
  res.render("book/list", { title: page.text, books });
};

export const getBook = [
  validateBookId,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.text === "Books");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(404);
      throw new CustomNotFoundError("Book not found");
    }
    const { bookId } = matchedData(req);
    const book = await bookQuery.getBookById(bookId);
    if (!book) throw new CustomNotFoundError("Book not found");

    const authors = await bookQuery.getAuthorsByBookId(bookId);
    const genres = await bookQuery.getGenresByBookId(bookId);

    res.render("book/details", {
      title: book.title,
      section: page.text,
      book,
      authors,
      genres,
    });
  },
];

export const getNewBook = async (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Books");
  const formOptions = await getFormOptions();
  res.render("book/form", { title: page.text, ...formOptions });
};

export const postNewBook = [
  validateBook,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/book");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("book/form", {
        title: page.text,
        book: req.body,
        errors: errors.array(),
        ...(await getFormOptions()),
      });
    }
    const book = matchedData(req);
    try {
      await bookQuery.insertBook(book);
    } catch (error) {
      if (error instanceof ConflictError) {
        return res.status(409).render("book/form", {
          title: page.text,
          book: req.body,
          ...(await getFormOptions()),
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect("/book");
  },
];

export const getEditBook = [
  validateBookId,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.text === "Books");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(404);
      throw new CustomNotFoundError("Book not found");
    }

    const { bookId } = matchedData(req);
    if (!bookId) throw new CustomNotFoundError("Book not found");

    const book = await bookQuery.getBookById(bookId);
    if (!book) throw new CustomNotFoundError("Book not found");

    const authors = await bookQuery.getAuthorsByBookId(bookId);
    const genres = await bookQuery.getGenresByBookId(bookId);

    res.render("book/form", {
      title: page.text,
      book: {
        ...book,
        yearPublished: book.year_published,
        publisherId: book.publisher_id,
        authorIds: authors.map((author) => author.id),
        genreIds: genres.map((genre) => genre.id),
      },
      ...(await getFormOptions()),
    });
  },
];

export const postEditBook = [
  validateBookId,
  validateBook,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/book");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("book/form", {
        title: page.text,
        book: { id: req.params.bookId, ...req.body },
        ...(await getFormOptions()),
        errors: errors.array(),
      });
    }
    const { bookId, ...book } = matchedData(req);

    try {
      await bookQuery.updateBook(bookId, book);
    } catch (error) {
      if (error instanceof ConflictError) {
        return res.status(409).render("book/form", {
          title: page.text,
          book: { id: req.params.bookId, ...req.body },
          ...(await getFormOptions()),
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect(`/book/${bookId}`);
  },
];

export const postDeleteBook = [
  validateBookId,
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) throw new CustomNotFoundError("Book not found");

    const { bookId } = matchedData(req);
    await bookQuery.deleteBook(bookId);

    res.redirect("/book");
  },
];
