import { pool } from "../../config/db";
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
      title,
      description,
      category,
      date,
      location,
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
    throw new Error("Event not found");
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

const updateEventIntoDB = async (payload: Partial<IEvent>, id: string) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const user = await pool.query(
    `
        SELECT * FROM events
      WHERE id = $1
    `,
    [id],
  );

  if (user.rowCount === 0) {
    throw new Error("user not found");
  }

  const result = await pool.query(
    `
    UPDATE events
    SET 
    title = COALESCE($1, title),
    description = COALESCE($2, description),
    category = COALESCE($3, category),
    date = COALESCE($4, date),
    location = COALESCE($5, location),
    total_seats = COALESCE($6, total_seats),
    price = COALESCE($7, price),
    updated_at = NOW()
    WHERE
    id = $8
     RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );

  return result;
};

const deleteEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
      DELETE FROM events
      WHERE id = $1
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
  deleteEventFromDB
};
