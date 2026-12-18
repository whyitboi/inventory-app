import * as publisherQuery from "../db/queries/publishers.js";
import { param, body, validationResult, matchedData } from "express-validator";
import { ConflictError, CustomNotFoundError } from "../errors/CustomErrors.js";

const MAX_INT = 9999999; //change later

const validatePublisherId = [
  param("publisherId").isInt({ min: 1, max: MAX_INT }).toInt(),
];

const validatePublisher = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Publisher cannot be empty")
    .isLength({ min: 4, max: 255 })
    .withMessage("Publisher name must be between 3-30 characters"),
];

export const getPublishers = async (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Publishers");
  const publishers = await publisherQuery.getAllPublishers();
  res.render("publisher", { title: page.text, publishers });
};

export const getPublisher = [
  validatePublisherId,
  async (req, res) => {
    const page = req.app.locals.links.find(
      (link) => link.text === "Publishers",
    );
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(404);
      throw new CustomNotFoundError("Publisher not found");
    }

    const { publisherId } = matchedData(req);

    const publisher = publisherQuery.getPublisherById(publisherId);
    if (!publisher) throw new CustomNotFoundError("publisher not found");

    const books = await publisherQuery.getBooksByPublisherId(publisherId);
    if (!books) throw new CustomNotFoundError("No books for this publisher");

    res.render("publisher/books", { title: page.text, publisher, books });
  },
];

export const getNewPublisher = (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Publishers");
  res.render("new", { title: page.text });
};

export const postNewPublisher = [
  validatePublisher,
  async (req, res) => {
    const page = req.app.locals.links.find(
      (link) => link.href === "/publisher",
    );
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("new", {
        title: page.text,
        publisher: { id: req.param.publisherId, name: req.body.name },
        errors: errors.array(),
      });
    }
    const { name } = matchedData(req);
    try {
      await publisherQuery.insertPublisher(name);
    } catch (error) {
      if (error instanceof ConflictError) {
        res.status(409).render("new", {
          title: page.text,
          publisher: { name },
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect("publisher");
  },
];

export const getEditPublisher = [
  validatePublisherId,
  async (req, res) => {
    const page = req.app.locals.links.find(
      (link) => link.text === "Publishers",
    );
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new CustomNotFoundError("Publisher not found");

    const { publisherId } = matchedData(req);
    const publisher = await publisherQuery.getPublisherById(publisherId);
    if (!publisher) throw new CustomNotFoundError("Publisher not foud");
    res.render("new", { title: page.text, publisher });
  },
];

export const postEditPublisher = [
  validatePublisherId,
  validatePublisher,
  async (req, res) => {
    const page = req.app.locals.links.find(
      (link) => link.href === "/publisher",
    );
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("new", {
        title: page.text,
        publisher: {
          id: req.param.publisherId,
          name: req.body.name,
          errors: errors.array(),
        },
      });
    }
    const { name } = matchedData(req);
    try {
      await publisherQuery.insertPublisher(name);
    } catch (error) {
      if (error instanceof ConflictError) {
        return res.status(409).render("new", {
          title: page.text,
          publisher: { name },
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect("publisher");
  },
];

export const postDeletePublisher = [
  validatePublisherId,
  async (req, res) => {
    const page = req.app.locals.links.find(
      (link) => link.href === "/publisher",
    );
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new CustomNotFoundError("Publisher not found");

    const { publisherId } = matchedData(req);
    if (!publisherId) throw new CustomNotFoundError("Publisher not found");
    await publisherQuery.deletePublisher(publisherId);
    redirect("publisher");
  },
];
