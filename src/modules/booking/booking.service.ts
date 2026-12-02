import { pool } from "../../config/db.js";
import type { IBooking } from "./booking.interface.js";

const createBookingIntoDB = async (payload: IBooking) => {
  const { event_id, attendee_id, tickets_booked } = payload || {};

  if (
    !event_id ||
    isNaN(Number(event_id)) ||
    Number(event_id) <= 0 ||
    !tickets_booked ||
    typeof tickets_booked !== "number" ||
    tickets_booked <= 0
  ) {
    throw new Error("event_id and a valid tickets_booked count are required");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    event_id,
  ]);
  const event = eventResult.rows[0];

  if (eventResult.rowCount === 0) {
    throw new Error("Event Not Found");
  }

  if (tickets_booked > event.available_seats) {
    throw new Error("Not enough seats available.");
  }

  const organizer_id = eventResult.rows[0].organizer_id;
  if (Number(organizer_id) === Number(attendee_id)) {
    throw new Error("organizers cannot book their own events");
  }

  if (new Date(eventResult.rows[0].date) < new Date()) {
    throw new Error("Cannot book tickets for a past event");
  }

  await pool.query(
    `UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2`,
    [tickets_booked, event_id],
  );

  const total_price = Number(event.price) * Number(tickets_booked);

  const result = await pool.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price) 
     VALUES ($1, $2, $3, $4) 
     RETURNING *`,
    [event_id, attendee_id, tickets_booked, total_price],
  );

  return result;
};

const getBookingFromDB = async (userId: number) => {
  const bookingResult = await pool.query(
    `SELECT * FROM bookings WHERE attendee_id = $1 ORDER BY created_at DESC`,
    [userId],
  );

  const result = [];

  for (const booking of bookingResult.rows) {
    const eventResult = await pool.query(
      `SELECT id, title, date, location FROM events WHERE id = $1`,
      [booking.event_id],
    );

    const event = eventResult.rows[0];

    result.push({
      id: booking.id,
      event: event,
      tickets_booked: booking.tickets_booked,
      total_price: booking.total_price,
      status: booking.status,
      created_at: booking.created_at,
    });
  }

  return result;
};

const cancelBookingFromDB = async (bookingId: string, userId: number) => {
  if (
    !bookingId ||
    !Number.isInteger(Number(bookingId)) ||
    Number(bookingId) <= 0
  ) {
    throw new Error("Invalid booking ID");
  }

  const bookingResult = await pool.query(
    `SELECT * FROM bookings WHERE id = $1`,
    [bookingId],
  );

  if (bookingResult.rowCount === 0) {
    throw new Error("Booking not found");
  }

  const booking = bookingResult.rows[0];

  if (Number(booking.attendee_id) !== Number(userId)) {
    throw new Error("You are not authorized to cancel this booking");
  }

  if (booking.status === "cancelled") {
    throw new Error("Booking is already cancelled");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    booking.event_id,
  ]);
  const event = eventResult.rows[0];

  if (event && new Date(event.date) < new Date()) {
    throw new Error("Cannot cancel a booking after the event has started");
  }

  await pool.query(
    `UPDATE events 
SET available_seats = LEAST(total_seats, available_seats + $1), updated_at = NOW()
WHERE id = $2
`,
    [booking.tickets_booked, booking.event_id],
  );

  const updatedBooking = await pool.query(
    `UPDATE bookings 
     SET status = 'cancelled', updated_at = NOW() 
     WHERE id = $1 
     RETURNING *`,
    [bookingId],
  );

  return updatedBooking.rows[0];
};

export const bookingService = {
  createBookingIntoDB,
  getBookingFromDB,
  cancelBookingFromDB,
};