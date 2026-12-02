import type { Request, Response, NextFunction, RequestHandler } from "express";
import { bookingService } from "./booking.service";
import { pool } from "../../config/db";

const getMyBookings: RequestHandler = async (req, res, next) => {
  try {
    const userId = Number(req.user?.id);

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
    const userRole = req.user?.role;

    const { event_id, tickets_booked } = req.body;

    const result = await bookingService.createBookingIntoDB(
      Number(userId),
      userRole as string,
      Number(event_id),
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

export const bookingController = {
    getMyBookings,
  createBooking,
};
