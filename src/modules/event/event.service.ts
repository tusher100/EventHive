import { pool } from "../../config/db.js";
import type { IEvent } from "./event.interface.js";

const createEventIntoDB = async (payLoad: IEvent) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payLoad || {};

  const available_seats = total_seats;

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined ||
    !organizer_id
  ) {
    throw new Error("Fill up all required filed");
  }

  if (typeof total_seats !== "number" || total_seats <= 0) {
    throw new Error("Total seat must be a number or greater then zero");
  }

  if (
    typeof available_seats !== "number" ||
    available_seats < 0 ||
    available_seats > total_seats
  ) {
    throw new Error("Available seats must be between 0 and total_seats");
  }

  if (typeof price !== "number" || price < 0) {
    throw new Error("Price must be a number or greater then zero");
  }

  const organizer = await pool.query(
    `
    SELECT * FROM users WHERE id=$1
    `,
    [organizer_id],
  );

  if (organizer.rowCount === 0) {
    throw new Error("Organizer  does not exist");
  }

  const result = await pool.query(
    `
    INSERT INTO events (title, description, category, date, location, total_seats, available_seats,  price, organizer_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );
  return result;
};

const getAllEventsFromDB = async (search?: string) => {
  let sql = "SELECT * FROM events ORDER BY created_at DESC";
  let params: any[] = [];
  if (search && search.trim() !== "") {
    sql =
      "SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 OR category ILIKE $1 OR location ILIKE $1 ORDER BY created_at DESC";
    params = [`%${search.trim()}%`];
  }

  const result = await pool.query(sql, params);

  return result.rows;
};

const getSingleEventFromDB = async (id: string) => {
  if (!id || isNaN(Number(id)) || Number(id) <= 0) {
    throw new Error("Invalid id");
  }

  const result = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

  if (result.rowCount === 0) {
    throw new Error("Event not found");
  }

  const organizer = await pool.query(
    `SELECT id, name, email FROM users WHERE id=$1`,
    [result.rows[0].organizer_id],
  );

  result.rows[0].organizer = organizer.rows[0];

  return result;
};

const updateEventFromDB = async (
  id: string,
  userId: number,
  payLoad: Partial<IEvent>,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payLoad || {};

  if (!id || isNaN(Number(id)) || Number(id) <= 0) {
    throw new Error("Invalid id");
  }

  if (
    title === undefined &&
    description === undefined &&
    category === undefined &&
    date === undefined &&
    location === undefined &&
    total_seats === undefined &&
    price === undefined
  ) {
    throw new Error("At least one updatable field is required");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    id,
  ]);
  if (eventResult.rowCount === 0) {
    throw new Error("Event not found");
  }

  if (
    total_seats !== undefined &&
    (typeof total_seats !== "number" || total_seats <= 0)
  ) {
    throw new Error("Total seats must be a number greater than zero");
  }
  if (price !== undefined && (typeof price !== "number" || price < 0)) {
    throw new Error("Price must be a number 0 or greater");
  }

  const event = eventResult.rows[0];
  if (Number(event.organizer_id) !== Number(userId)) {
    throw new Error("Not the owner");
  }

  let available_seats = event.available_seats;

  if (total_seats !== undefined) {
    const bookingsResult = await pool.query(
      `SELECT * FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );
    let sold = 0;
    const rows = bookingsResult.rows;

    for (let i = 0; i < rows.length; i++) {
      sold = sold + rows[i].tickets_booked;
    }
    available_seats = total_seats - sold;

    if (available_seats < 0) {
      throw new Error("total_seats cannot be below tickets already sold");
    }
  }

  const result = await pool.query(
    `
        UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        price = COALESCE($7, price),
        available_seats = $8,
        updated_at = NOW()
        WHERE id = $9 RETURNING *
        `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      available_seats,
      id,
    ],
  );
  return result.rows[0];
};

const deleteEventFromDB = async (id: string, userId: number) => {
  if (!id || isNaN(Number(id)) || Number(id) <= 0) {
    throw new Error("Invalid id");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    id,
  ]);
  if (eventResult.rowCount === 0) {
    throw new Error("Event not found");
  }

  const event = eventResult.rows[0];
  if (Number(event.organizer_id) !== Number(userId)) {
    throw new Error("Not the owner");
  }
  const confirmed = await pool.query(
    `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [id],
  );
  if (confirmed.rows.length > 0) {
    throw new Error("Cannot delete event with confirmed bookings");
  }

  const result = await pool.query(
    `
          DELETE FROM events
         WHERE id = $1;
            
            `,
    [id],
  );

  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};