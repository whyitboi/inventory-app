import { Router } from "express";
import * as bookController from "../controllers/bookController.js";

export const bookRouter = Router();

//book list
bookRouter.get("/", bookController.getBooks);

//book details
bookRouter.get("/:bookId", bookController.getBook);

//new book
bookRouter.get("/new", bookController.getNewBook);
bookRouter.post("/new", bookController.postNewBook);

//edit book
bookRouter.get("/:bookId/edit", bookController.getEditBook);
bookRouter.post("/:bookId/edit", bookController.postEditBook);

//delete book
bookRouter.post("/:bookId/delete", bookController.postDeleteBook);
