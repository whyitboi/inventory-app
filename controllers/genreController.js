import * as genreQuery from "../db/queries/genres.js";
import { validationResult, matchedData, body, param } from "express-validator";
import { ConflictError, CustomNotFoundError } from "../errors/CustomErrors.js";

const MAX_INT = 9999999; //change later

const validateGenreId = [
  param("genreId").isInt({ min: 1, max: MAX_INT }).toInt(),
];

const validateGenre = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Genre cannot be empty")
    .isLength({ min: 4, max: 30 })
    .withMessage("Genre name must be between 3-30 characters"),
];

export const getGenres = async (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Genres");
  const genres = await genreQuery.getAllGenres();
  res.render("genre", {
    title: page.text,
    genres,
  });
};

export const getGenre = [
  validateGenreId,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.text === "Genres");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(404);
      throw new CustomNotFoundError("Genre not found");
    }
    const { genreId } = matchedData(req);
    const genre = await genreQuery.getGenreById(genreId);
    if (!genre) throw new CustomNotFoundError("Genre not found");
    const books = await genreQuery.getBooksByGenreId(genreId);
    res.render("genre/books", { title: page.text, genre, books });
  },
];

export const getNewGenre = (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Genres");
  res.render("new", { title: page.text }); //new will be the form. Form can be a reusable component for later
};

export const postNewGenre = [
  validateGenre,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/genre");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("new", {
        title: page.text,
        genre: { id: req.params.genreId, name: req.body.name },
        errors: errors.array(),
      });
    }
    const { name } = matchedData(req);
    try {
      await genreQuery.insertGenre(name);
    } catch (error) {
      if (error instanceof ConflictError) {
        return res.status(409).render("new", {
          title: page.text,
          genre: { name },
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect("genre");
  },
];

export const getEditGenre = [
  validateGenreId,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.text === "Genres");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new CustomNotFoundError("Genre not found");
    }
    const { genreId } = matchedData(req);
    const genre = await genreQuery.getGenreById(genreId);
    if (!genre) throw new CustomNotFoundError("Genre not found");
    res.render("new", { title: page.text, genre });
  },
];

export const postEditGenre = [
  validateGenreId,
  validateGenre,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/genre");
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("new", {
        title: page.text,
        genre: { id: req.params.genreId, name: req.body.name },
        errors: errors.array(),
      });
    }
    const { genreId, name } = matchedData(req);

    try {
      await genreQuery.updateGenre(genreId, name);
    } catch (error) {
      if (error instanceof ConflictError) {
        return res.status(409).render("new", {
          title: page.text,
          genre: { id: req.params.genreId, name },
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect("genre");
  },
];

export const postDeleteGenre = [
  validateGenreId,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/genre");
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new CustomNotFoundError("Genre not found");

    const { genreId } = matchedData(req);
    if (!genreId) throw new CustomNotFoundError("Genre Id not found");
    await genreQuery.deleteGenre(genreId);
    res.redirect("genre");
  },
];
