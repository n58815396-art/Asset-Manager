import { Router, type IRouter } from "express";
import healthRouter from "./health";
import videosRouter from "./videos";
import shortsRouter from "./shorts";
import seriesRouter from "./series";
import usersRouter from "./users";
import feedRouter from "./feed";
import trendingRouter from "./trending";
import searchRouter from "./search";
import interactionsRouter from "./interactions";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/videos", videosRouter);
router.use("/shorts", shortsRouter);
router.use("/series", seriesRouter);
router.use("/users", usersRouter);
router.use("/feed", feedRouter);
router.use("/trending", trendingRouter);
router.use("/search", searchRouter);
router.use("/interactions", interactionsRouter);
router.use("/auth", authRouter);
router.use("/categories", (_req, res) => {
  res.json({
    categories: [
      "Entertainment", "Music", "Gaming", "Education", "Technology",
      "Sports", "Travel", "Food", "Fashion", "Comedy", "News", "Science"
    ]
  });
});

export default router;
