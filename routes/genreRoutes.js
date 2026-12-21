import * as genreController from "../controllers/genreController.js";
import { Router } from "express";

export const genreRouter = Router();

//list genre
genreRouter.get("/", genreController.getGenres);

//new genres
genreRouter.get("/new", genreController.getNewGenre);
genreRouter.post("/new", genreController.postNewGenre);

//genre details
genreRouter.get("/:authorId", genreController.getGenre);

//edit author
genreRouter.get("/:authorId/edit", genreController.getEditGenre);
genreRouter.get("/:authorId/edit", genreController.postEditGenre);

//delete genre
genreRouter.post("/authorId/delete", genreController.postDeleteGenre);
