import { Router } from "express";
import * as indexQuery from "../db/queries/home.js";

export const indexRouter = Router();

indexRouter.get("/", async (req, res) => {
  const { books, authors, genres, publishers } = await indexQuery.getCounts();
  const recentBooks = await indexQuery.getRecentBooks();
  res.render("index", {
    title: "Home",
    bookCount: books,
    authourCount: authors,
    genreCount: genres,
    publisherCount: publishers,
    recentBooks,
  });
});
