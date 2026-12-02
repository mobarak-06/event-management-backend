import { Router } from "express";
import { bookingController } from "./booking.controller";
import { auth } from "../../middlewares/auth";

const router = Router();
router.post(
  "/",
  auth.verifyToken,
  auth.authorizedRole("attendee", "organizer"),
  bookingController.createBooking,
);
router.get(
  "/",
  auth.verifyToken,
  auth.authorizedRole("attendee", "organizer"),
  bookingController.getMyBookings,
);

export const bookingRouter = router;
