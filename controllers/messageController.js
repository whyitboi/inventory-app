import * as db from "../db/queries.js";
import { validationResult, matchedData, body, param } from "express-validator";
import { CustomNotFoundError } from "../errors/CustomNotFoundErrors.js";

const validateNewMessage = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage(`Name cannot be empty`)
    .isLength({ min: 3, max: 20 })
    .withMessage("Name must be between 3-20 characters long"),
  body("message")
    .trim()
    .notEmpty()
    .withMessage("Message cannot be empty")
    .isLength({ min: 4, max: 600 })
    .withMessage("Message must be 4-600 characters long"),
];
const MAX_INT = 2147483647;
const validateMessageId = [
  param("messageId").isInt({ min: 1, max: MAX_INT }).toInt(),
];

export const getMessages = async (req, res) => {
  const page = req.app.locals.links.find((link) => link.text === "Home");
  const messages = await db.getAllMessages();
  res.render("index", { title: page.text, messages });
};

//New message
//Get new message
export const getNewMessage = (req, res) => {
  const page = req.app.locals.links.find((link) => link.href === "/new");
  res.render("new", {
    title: page.text,
  });
};

//Open message details Using express validator
export const getMessageById = [
  validateMessageId,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw new CustomNotFoundError("Message not found");
    }
    const { messageId } = matchedData(req);
    const message = await db.getMessagesById(messageId);
    if (!message) throw new CustomNotFoundError("Message not found");
    res.render("message", { title: "Messages details", message });
  },
];

//Post new message
export const postNewMessage = [
  validateNewMessage,
  async (req, res) => {
    const page = req.app.locals.links.find((link) => link.href === "/new");
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).render("new", {
        title: page.text,
        errors: errors.array(),
        username: req.body.name,
        text: req.body.message,
      });
    }
    const { name, message } = matchedData(req);
    await db.insertMessage(name, message);
    res.redirect("/");
  },
];
