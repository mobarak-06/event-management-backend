import { pool } from "../../config/db";

const getMyBookingsFromDB = async (userId: number) => {


  const bookingData = await pool.query(
    `
      SELECT id, event_id,  tickets_booked, total_price, status, created_at
      FROM bookings
      WHERE attendee_id = $1
      ORDER BY created_at DESC
    `,
    [userId],
  );

    const myBooking = bookingData.rows[0]


     const singleEvent = await pool.query(
       `
        SELECT id,  title, date, location FROM events
      WHERE id = $1
    `,
       [myBooking.event_id],
    );

    delete myBooking.event_id 

    const { id, ...rest } = myBooking;

    const result = {
        id, 
        event: singleEvent.rows[0],
        ...rest
    }


  return result;
};

const createBookingIntoDB = async (
  userId: number,
  userRole: string,
  eventId: number,
  ticketsBooked: number,
) => {
  console.log("userId", userId);
  // 1. Validate tickets
  if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) {
    throw new Error("Tickets must be a positive integer");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 2. Find event
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      throw new Error("Event not found");
    }

    const event = eventResult.rows[0];

    // 3. Check organizer
    if (userRole === "organizer" && Number(event.organizer_id) === userId) {
      throw new Error("You cannot book your own event");
    }

    // 4. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new Error("Cannot book a past event");
    }

    // 5. Check available seats
    if (event.available_seats < ticketsBooked) {
      throw new Error("Not enough available seats");
    }

    // 6. Calculate price
    const totalPrice = Number(event.price) * ticketsBooked;

    // 7. Update seats
    // await client.query(
    //   `UPDATE events
    //    SET booked_seats = booked_seats + $1,
    //        available_seats = available_seats - $1,
    //        updated_at = NOW()
    //    WHERE id = $2`,
    //   [ticketsBooked, eventId],
    // );

    // 8. Create booking
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [eventId, userId, ticketsBooked, totalPrice, "confirmed"],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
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
};
