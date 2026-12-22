import * as publisherQuery from "../db/queries/publishers.js";
import * as constants from "../config/constants.js";
import { param, body, validationResult, matchedData } from "express-validator";
import { ConflictError, CustomNotFoundError } from "../errors/CustomErrors.js";

const MAX_INT = constants.MAX_INT;

const validatePublisherId = [
  param("publisherId").isInt({ min: 1, max: MAX_INT }).toInt(),
];

const validatePublisher = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Publisher cannot be empty")
    .isLength({ min: 4, max: 255 })
    .withMessage("Publisher name must be between 4-255 characters"),
];

export const getPublishers = async (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Publishers");
  const publishers = await publisherQuery.getAllPublishers();
  res.render("publisher/list", { title: page.text, publishers });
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

    const publisher = await publisherQuery.getPublisherById(publisherId);
    if (!publisher) throw new CustomNotFoundError("Publisher not found");

    const books = await publisherQuery.getBooksByPublisherId(publisherId);

    res.render("publisher/details", {
      title: publisher.name,
      section: page.text,
      publisher,
      books,
    });
  },
];

export const getNewPublisher = (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Publishers");
  res.render("publisher/form", { title: page.text });
};

export const postNewPublisher = [
  validatePublisher,
  async (req, res) => {
    const page = req.app.locals.links.find(
      (link) => link.href === "/publisher",
    );
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("publisher/form", {
        title: page.text,
        publisher: { name: req.body.name },
        errors: errors.array(),
      });
    }
    const { name } = matchedData(req);
    try {
      await publisherQuery.insertPublisher(name);
    } catch (error) {
      if (error instanceof ConflictError) {
        return res.status(409).render("publisher/form", {
          title: page.text,
          publisher: { name },
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect("/publisher");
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
    if (!publisher) throw new CustomNotFoundError("Publisher not found");
    res.render("publisher/form", { title: page.text, publisher });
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
      return res.status(400).render("publisher/form", {
        title: page.text,
        publisher: {
          id: req.params.publisherId,
          name: req.body.name,
        },
        errors: errors.array(),
      });
    }
    const { publisherId, name } = matchedData(req);
    try {
      await publisherQuery.updatePublisher(publisherId, name);
    } catch (error) {
      if (error instanceof ConflictError) {
        return res.status(409).render("publisher/form", {
          title: page.text,
          publisher: { id: req.params.publisherId, name },
          errors: [{ msg: error.message }],
        });
      }
      throw error;
    }
    res.redirect("/publisher");
  },
];

export const postDeletePublisher = [
  validatePublisherId,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) throw new CustomNotFoundError("Publisher not found");

    const { publisherId } = matchedData(req);
    await publisherQuery.deletePublisher(publisherId);
    res.redirect("/publisher");
  },
];
