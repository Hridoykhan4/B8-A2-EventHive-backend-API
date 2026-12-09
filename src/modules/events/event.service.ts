import type { RequestHandler } from "express";
import { pool } from "../../database";

const getEventFromDB = async() => {
    const result = await pool.query(`
            SELECT * FROM events
        `) 

    return result
}

export const eventService = {
    getEventFromDB
}