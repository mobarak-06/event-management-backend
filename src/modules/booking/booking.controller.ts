import type { RequestHandler } from "express";
import { bookingService } from "./booking.service";
import { pool } from "../../config/db";

const getMyBookings: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await bookingService.getMyBookingsFromDB(userId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const createBooking: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    // const userRole = req.user?.role;

    const { event_id, tickets_booked } = req.body;

    const result = await bookingService.createBookingIntoDB(
      event_id as string,
      Number(userId),
      Number(tickets_booked),
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    if (!/^[1-9]\d*$/.test(id as string)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }

    const result = await bookingService.cancelBookingIntoDB(
      id as string,
      userId,
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  getMyBookings,
  createBooking,
  cancelBooking,
};
