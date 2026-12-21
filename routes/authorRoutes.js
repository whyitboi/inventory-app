import * as authorController from "../controllers/authorController.js";
import { Router } from "express";

export const authorRouter = Router();

//list authors
authorRouter.get("/", authorController.getAuthors);

//new authors
authorRouter.get("/new", authorController.getNewAuthor);
authorRouter.post("/new", authorController.postNewAuthor);

//author details
authorRouter.get("/:authorId", authorController.getAuthor);

//edit author
authorRouter.get("/:authorId/edit", authorController.getEditAuthor);
authorRouter.post("/:authorId/edit", authorController.postEditAuthor);

//delete author
authorRouter.post("/:authorId/delete", authorController.postDeleteAuthor);
