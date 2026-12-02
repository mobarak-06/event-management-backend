import { Router } from "express";
import { eventsController } from "./events.controller";
import auth from "../../middlewares/auth";

const router = Router()

router.post("/", auth, eventsController.createEvents)
router.get("/",  eventsController.getAllEvents)
router.get("/:id",  eventsController.getSingleEvent)

export const eventRouter = router