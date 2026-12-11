import { pool } from "../../config/db";
import AppError from "../../errors/AppError";
import type { IEvent } from "./events.interface";

const createEventsIntoDB = async (payload: IEvent) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  if (
    !title?.trim() ||
    !description?.trim() ||
    !category?.trim() ||
    !date ||
    !location?.trim() ||
    total_seats == null ||
    price == null ||
    organizer_id == null
  ) {
    throw new AppError(400, "All fields are required");
  }

  const result = await pool.query(
    `
      INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
      RETURNING *;
    `,
    [
      title.trim(),
      description.trim(),
      category.trim(),
      date,
      location.trim(),
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result;
};

const getEventsFromDB = async (search?: string) => {
  let query = `
    SELECT * FROM events
    ORDER BY created_at DESC
  `;

  let values: string[] = [];

  if (search) {
    query = `
      SELECT * FROM events
      WHERE title ILIKE $1
      OR description ILIKE $1
      ORDER BY created_at DESC
    `;

    values = [`%${search}%`];
  }

  const result = await pool.query(query, values);

  return result;
};

const getSingleEventFromDB = async (id: string) => {
  const singleEvent = await pool.query(
    `
        SELECT * FROM events
      WHERE id = $1
    `,
    [id],
  );

  if (singleEvent.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = singleEvent.rows[0];

  const organizer = await pool.query(
    `
    SELECT id, name, email FROM users
    WHERE id = $1
    `,
    [event.organizer_id],
  );

  const { created_at, updated_at, ...rest } = event;

  const eventData = {
    ...rest,
    organizer: organizer.rows[0],
    created_at,
    updated_at,
  };

  return eventData;
};

const updateEventIntoDB = async (
  payload: Partial<IEvent>,
  id: string,
  userId: string,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (
    (title !== undefined && !title.trim()) ||
    (description !== undefined && !description.trim()) ||
    (category !== undefined && !category.trim()) ||
    (location !== undefined && !location.trim())
  ) {
    throw new AppError(400, "Fields cannot be empty");
  }

  if (date !== undefined) {
    if (!date.toString().trim()) {
      throw new AppError(400, "Date cannot be empty");
    }

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      throw new AppError(400, "Invalid date format");
    }
  }

  if (price !== undefined && price < 0) {
    throw new AppError(400, "Price cannot be negative");
  }

  if (total_seats !== undefined && total_seats <= 0) {
    throw new AppError(400, "Total seats must be greater than 0");
  }

  const eventResult = await pool.query(
    `
      SELECT id, organizer_id
      FROM events
      WHERE id = $1
    `,
    [id],
  );

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  if (eventResult.rows[0].organizer_id !== userId) {
    throw new AppError(403, "You Are Not Authorized To Update This Event");
  }

  const fields: string[] = [];
  const values: unknown[] = [];

  if (title !== undefined) {
    values.push(title);
    fields.push(`title = $${values.length}`);
  }

  if (description !== undefined) {
    values.push(description);
    fields.push(`description = $${values.length}`);
  }

  if (category !== undefined) {
    values.push(category);
    fields.push(`category = $${values.length}`);
  }

  if (date !== undefined) {
    values.push(date);
    fields.push(`date = $${values.length}`);
  }

  if (location !== undefined) {
    values.push(location);
    fields.push(`location = $${values.length}`);
  }

  if (price !== undefined) {
    values.push(price);
    fields.push(`price = $${values.length}`);
  }

  if (total_seats !== undefined) {
    const soldResult = await pool.query(
      `
      SELECT COALESCE(SUM(tickets_booked), 0) AS sold
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
      `,
      [id],
    );

    const sold = Number(soldResult.rows[0].sold);

    const availableSeats = total_seats - sold;

    if (availableSeats < 0) {
      throw new AppError(400, "Total seats cannot be less than sold tickets");
    }

    values.push(total_seats);
    fields.push(`total_seats = $${values.length}`);

    values.push(availableSeats);
    fields.push(`available_seats = $${values.length}`);
  }

  if (fields.length === 0) {
    throw new AppError(400, "No fields provided for update");
  }

  values.push(id);

  const result = await pool.query(
    `
    UPDATE events
    SET
      ${fields.join(", ")},
      updated_at = NOW()
    WHERE id = $${values.length}
    RETURNING *
    `,
    values,
  );

  return result;
};

const deleteEventFromDB = async (id: string, userId: number) => {
  const eventResult = await pool.query(
    `
      SELECT id, organizer_id
      FROM events
      WHERE id = $1
    `,
    [id],
  );

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];
  if (event.organizer_id !== userId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  const bookingResult = await pool.query(
    `
      SELECT id
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
      LIMIT 1
    `,
    [id],
  );

  if (bookingResult.rowCount && bookingResult.rowCount > 0) {
    throw new AppError(
      400,
      "Cannot delete event because confirmed bookings exist",
    );
  }

  const result = await pool.query(
    `
      DELETE FROM events
      WHERE id = $1
      RETURNING *
    `,
    [id],
  );

  return result;
};

export const eventsService = {
  createEventsIntoDB,
  getEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
