import { Router } from "express";
import { eventsController } from "./events.controller";
import { auth } from "../../middlewares/auth";

const router = Router();

router.post(
  "/",
  auth.verifyToken,
  auth.authorizedRole("organizer"),
  eventsController.createEvents,
);
router.get("/", eventsController.getAllEvents);
router.get("/:id", eventsController.getSingleEvent);
router.patch("/:id", eventsController.updateEvent);
router.delete("/:id", eventsController.deleteEvent);

export const eventRouter = router;
