import * as publisherController from "../controllers/publisherController.js";
import { Router } from "express";

export const publisherRouter = Router();

//list publisher
publisherRouter.get("/", publisherController.getPublishers);

//new publishers
publisherRouter.get("/new", publisherController.getNewPublisher);
publisherRouter.post("/new", publisherController.postNewPublisher);

//genre publisher
publisherRouter.get("/:publisherId", publisherController.getPublisher);

//edit publisher
publisherRouter.get("/:publisherId/edit", publisherController.getEditPublisher);
publisherRouter.post(
  "/:publisherId/edit",
  publisherController.postEditPublisher,
);

//delete publisher
publisherRouter.post(
  "/:publisherId/delete",
  publisherController.postDeletePublisher,
);
