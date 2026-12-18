import * as bookQuery from "../db/queries/books.js";
import * as authorQuery from "../db/queries/authors.js";
import * as genreQuery from "../db/queries/genres.js";
import * as publisherQuery from "../db/queries/publishers.js";
import { param, body, matchedData, validationResult } from "express-validator";
import { CustomNotFoundError, ConflictError } from "../errors/CustomErrors.js";

const MAX_INT = 9999999;

const validateBookId = [
  param("bookId").isInt({ min: 1, max: MAX_INT }).toInt(),
];
const validateBook = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ min: 3, max: 255 })
    .withMessage("Title must be between 3-255 characters"),
  body("isbn").optional({ values: "falsy" }).isISBN(13),
  body("yearPublished")
    .trim()
    .optional({ values: "falsy" })
    .isInt({ min: 1000, max: new Date().getFullYear() })
    .toInt()
    .withMessage("Year cannot be greater than this year"),
  body("price")
    .isFloat({ min: 0, max: 9999.9 })
    .toFloat()
    .withMessage("Price must be between 0.0 and 9999.9"),
  body("stock")
    .isInt({ min: 0 })
    .toInt()
    .withMessage("Stock must be at least 0"),
  body("publisherId").optional({ values: "falsy" }).isInt({ min: 1 }).toInt(),
  body("authorIds")
    .customSanitizer((value) => [].concat(value ?? []))
    .isArray({ min: 1 })
    .withMessage("Choose at least one author"),
  body("authorIds.*").isInt({ min: 1 }).toInt(),
  body("genreIds")
    .customSanitizer((value) => [].concat(value ?? []))
    .isArray({ min: 1 }),
  body("genreIds.*").isInt({ min: 1 }).toInt(),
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
