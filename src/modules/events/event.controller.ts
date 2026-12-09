import type { RequestHandler } from "express";
import { eventService } from "./event.service";

const getEvents : RequestHandler = async(req, res, next) => {
    try{
        const result = await eventService.getEventFromDB();
        res.send(result.rows)
    }
    catch(err){
        next(err)
    }
}

export const eventController = {
    getEvents
}