import type { RequestHandler } from "express";
import { eventsService } from "./events.service";

const createEvents: RequestHandler = async (req, res, next) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      req.body;

    console.log(req.user);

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
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

const getAllEvents: RequestHandler = async (req, res, next) => {
  try {
    const { search } = req.query;
    const result = await eventsService.getEventsFromDB(
      typeof search === "string" ? search : undefined,
    );
    res.status(201).json({
      success: true,
      message: "Event Retrieved Successfully!",
      data: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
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
    res.status(201).json({
      success: true,
      message: "Event Retrieved Successfully!",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};
const updateEvent: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    // const { id: organizer_id } = req.user;

    if (!/^[1-9]\d*$/.test(id as string)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Event ID",
      });
    }
    const result = await eventsService.updateUserIntoDB(req.body, id as string);

    // const result = await eventsService.getSingleEventFromDB(id as string);
    res.status(201).json({
      success: true,
      message: "Event Retrieved Successfully!",
      data: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
};

export const eventsController = {
  createEvents,
  getAllEvents,
  getSingleEvent,
  updateEvent,
};
