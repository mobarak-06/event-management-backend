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
router.patch(
  "/:id",
  auth.verifyToken,
  auth.authorizedRole("organizer"),
  eventsController.updateEvent,
);
router.delete(
  "/:id",
  auth.verifyToken,
  auth.authorizedRole("organizer"),
  eventsController.deleteEvent,
);

export const eventRouter = router;
