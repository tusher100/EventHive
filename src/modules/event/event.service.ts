import { pool } from "../../config/db";

const createEventIntoDB = async (payLoad: any) => {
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

export const eventService = {
  createEventIntoDB,
};
