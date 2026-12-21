import * as genreController from "../controllers/genreController.js";
import { Router } from "express";

export const genreRouter = Router();

//list genre
genreRouter.get("/", genreController.getGenres);

//new genres
genreRouter.get("/new", genreController.getNewGenre);
genreRouter.post("/new", genreController.postNewGenre);

//genre details
genreRouter.get("/:genreId", genreController.getGenre);

//edit author
genreRouter.get("/:genreId/edit", genreController.getEditGenre);
genreRouter.post("/:genreId/edit", genreController.postEditGenre);

//delete genre
genreRouter.post("/:genreId/delete", genreController.postDeleteGenre);
