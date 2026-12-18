import { Router } from "express";
//import * as messageController from "../controllers/authorController.js";

export const indexRouter = Router();

indexRouter.get("/", messageController.getMessages);

//Open message details
indexRouter.get("/messages/:messageId", messageController.getMessageById);

//New message
indexRouter.get("/new", messageController.getNewMessage);
indexRouter.post("/new", messageController.postNewMessage);
