import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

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
  } = payLoad;

  const available_seats = total_seats;

  const organizer = await pool.query(
    `
    SELECT * FROM users WHERE id=$1
    `,
    [organizer_id],
  );

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    !total_seats ||
    !available_seats ||
    !price ||
    !organizer_id
  ) {
    throw new Error("Fill up all required filed");
  }
  if (typeof total_seats !== "number" || total_seats < 0) {
    throw new Error("Total seat must be a number or greater then zero");
  }

  if (
    typeof available_seats !== "number" ||
    available_seats < 0 ||
    available_seats > total_seats
  ) {
    throw new Error("Available seats must be between 0 and total_seats");
  }

  if (typeof price !== "number" || price <= 0) {
    throw new Error("Price must be a number or greater then zero");
  }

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

const getAllEventsFromDB = async (search: string) => {
  let sql = "SELECT * FROM events ORDER BY created_at DESC";
  let params: any[] = [];
  if (search) {
    sql =
      "SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC";
    params = [`%${search}%`];
  }

  const result = await pool.query(sql, params);

  return result.rows;
};

const getSingleEventFromDB = async (id: string) => {

    if (!id || isNaN(Number(id))) {
    throw new Error("Invalid id");
  }

  const result = await pool.query(
    `SELECT * FROM events WHERE id=$1`,
    [id],
  );

  if (result.rowCount === 0) {
    throw new Error("Event not found");
  }

  const organizer = await pool.query(
    `SELECT id, name, email FROM users WHERE id=$1`,
    [result.rows[0].organizer_id],
  );

  result.rows[0].organizer = organizer.rows;

  return result;
};




export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB
};
