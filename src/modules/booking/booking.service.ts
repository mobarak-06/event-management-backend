import { pool } from "../../config/db";
import AppError from "../../errors/AppError";

const getMyBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `
      SELECT
        b.id,
        json_build_object(
          'id', e.id,
          'title', e.title,
          'date', e.date,
          'location', e.location
        ) AS event,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at

      FROM bookings AS b

      INNER JOIN events AS e
      ON b.event_id = e.id

      WHERE b.attendee_id = $1

      ORDER BY b.created_at DESC
    `,
    [userId],
  );

  return result.rows;
};

const createBookingIntoDB = async (
  eventId: string,
  userId: number,
  ticketsBooked: number,
) => {
  const client = await pool.connect();

  try {
    // Start transaction
    await client.query("BEGIN");

    // 1. Find event and lock the row
    const eventResult = await client.query(
      `
        SELECT id, organizer_id, date, price, available_seats
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [eventId],
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    // 2. Check event ownership
    if (Number(event.organizer_id) === userId) {
      throw new AppError(403, "You cannot book your own event");
    }

    // 3. Validate tickets
    if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) {
      throw new AppError(400, "Invalid ticket quantity");
    }

    // 4. Check event date
    if (new Date(event.date).getTime() < Date.now()) {
      throw new AppError(400, "Event has already passed");
    }

    // 5. Check available seats
    if (Number(event.available_seats) < ticketsBooked) {
      throw new AppError(400, "Insufficient available seats");
    }

    // 6. Calculate total price
    const totalPrice = Number(event.price) * ticketsBooked;

    // 7. Update available seats
    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats - $1
        WHERE id = $2
      `,
      [ticketsBooked, eventId],
    );

    // 8. Insert booking
    const bookingResult = await client.query(
      `
        INSERT INTO bookings (
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `,
      [eventId, userId, ticketsBooked, totalPrice, "confirmed"],
    );

    // Commit transaction
    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    // Rollback if anything fails
    await client.query("ROLLBACK");
    throw error;
  } finally {
    // Release database connection
    client.release();
  }
};

// Cancel Booking
const cancelBookingIntoDB = async (bookingId: string, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `
        SELECT 
          b.id,
          b.event_id,
          b.attendee_id,
          b.tickets_booked,
          b.status,
          e.date AS event_date
        FROM bookings AS b
        INNER JOIN events AS e
          ON b.event_id = e.id
        WHERE b.id = $1
        FOR UPDATE OF b
      `,
      [bookingId],
    );

    // 2. Check booking exists
    if (bookingResult.rowCount === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    // 3. Check booking ownership
    if (booking.attendee_id !== userId) {
      throw new AppError(403, "You are not allowed to cancel this booking");
    }

    // 4. Check booking status
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking already cancelled");
    }

    // 5. Check event date
    if (new Date(booking.event_date) <= new Date()) {
      throw new AppError(400, "Cannot cancel booking after event has started");
    }

    // 6. Restore available seats
    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats + $1
        WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id],
    );

    // 7. Update booking status
    const updateBooking = await client.query(
      `
        UPDATE bookings
        SET status = 'cancelled',
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `,
      [bookingId],
    );

    // 8. Commit transaction
    await client.query("COMMIT");

    return updateBooking.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  getMyBookingsFromDB,
  createBookingIntoDB,
  cancelBookingIntoDB,
};
