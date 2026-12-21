import { Router } from "express";
import * as indexQuery from "../db/queries/home.js";
import { getAllGenres } from "../db/queries/genres.js";

export const indexRouter = Router();

indexRouter.get("/", async (req, res) => {
  const counts = await indexQuery.getCounts();
  const recentBooks = await indexQuery.getRecentBooks();
  const genres = await getAllGenres();
  res.render("index", {
    title: "Home",
    counts,
    recentBooks,
    genres,
  });
});
