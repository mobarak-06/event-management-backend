import type { RequestHandler } from "express";
import { eventsService } from "./events.service";

const createEvents: RequestHandler = async (req, res, next) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body;

    const payload = {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id: req.user.id,
    };

    const result = await eventsService.createEventsIntoDB(payload);

    res.status(201).json({
      success: true,
      message: "Event Created successfully!",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents: RequestHandler = async (req, res, next) => {
  try {
    const { search } = req.query;
    const result = await eventsService.getEventsFromDB(
      typeof search === "string" ? search : undefined,
    );
    res.status(200).json({
      success: true,
      message: "Event Retrieved Successfully!",
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id as string)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }

    const result = await eventsService.getSingleEventFromDB(id as string);
    res.status(200).json({
      success: true,
      message: "Event Retrieved Successfully!",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!/^[1-9]\d*$/.test(id as string)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }
    const result = await eventsService.updateEventIntoDB(
      req.body,
      id as string,
      userId as string,
    );

    res.status(200).json({
      success: true,
      message: "Event Retrieved Successfully!",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!/^[1-9]\d*$/.test(id as string)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }
    const result = await eventsService.deleteEventFromDB(id as string, userId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: any) {
    next(error);
  }
};

export const eventsController = {
  createEvents,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
