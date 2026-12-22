import express from "express";

import { CustomNotFoundError } from "./errors/CustomErrors.js";
import { indexRouter } from "./routes/indexRoutes.js";
import { genreRouter } from "./routes/genreRoutes.js";
import { bookRouter } from "./routes/bookRoutes.js";
import { authorRouter } from "./routes/authorRoutes.js";
import { publisherRouter } from "./routes/publisherRoutes.js";

import path from "node:path";

const port = process.env.PORT ?? 8080;
const hostName = "localhost";
const app = express();
const assetPath = path.join(import.meta.dirname, "public");
app.use(express.static(assetPath));
app.use(express.urlencoded({ extended: true }));
app.locals.currency = "solaris";

//nav links
app.locals.links = [
  { href: "/", text: "Home" },
  { href: "/genre", text: "Genres" },
  { href: "/book", text: "Books" },
  { href: "/author", text: "Authors" },
  { href: "/publisher", text: "Publishers" },
];

//Views setting
app.set("views", path.join(import.meta.dirname, "views"));
app.set("view engine", "ejs");

//Routers
app.use("/", indexRouter);
app.use("/genre", genreRouter);
app.use("/book", bookRouter);
app.use("/author", authorRouter);
app.use("/publisher", publisherRouter);

//Start server
app.listen(port, (error) => {
  if (error) throw new Error(error.message);
  console.log(`Server has started at ${hostName}:${port}`);
});

app.use((req, res) => {
  throw new CustomNotFoundError("Page not found");
});

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  const message =
    status === 500
      ? "Something went wrong. Please try again later"
      : err.message;
  res.status(status).send(message);
});
