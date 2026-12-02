import { Router } from "express";
import { eventsController } from "./events.controller";
import auth from "../../middlewares/auth";

const router = Router()

router.use("/", auth, eventsController.createEvents)

export const eventRouter = router