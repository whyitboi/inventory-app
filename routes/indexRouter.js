import { Router } from "express";

export const indexRouter = Router();

indexRouter.get("/", async (req, res) => {
  res.render("/", { title: "Home", links: req.app.locals.links }); //give it an iconic library name
});
