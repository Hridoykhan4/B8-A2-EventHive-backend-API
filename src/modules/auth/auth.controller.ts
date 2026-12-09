import type { RequestHandler } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";

const createUser: RequestHandler = async (req, res, next) => {
  try {
    const createdUser = await authService.createUserIntoDB(req.body);

    if(!createdUser) {
      throw new Error('')
    }

    sendResponse(res, {
      message: "User created Successfully",
      statusCode: 201,
      success: true,
      data: createdUser,
    });
  } catch (err) {
    next(err);
  }
};


const loginUser: RequestHandler = async(req, res, next) => {
  try{
    const loggedUser = await authService.loginUserIntoDB(req.body)
    console.log(loggedUser);
    res.send([])
  }
  catch(err) {
    next(err)
  }
}

export const authController = {
  createUser,
  loginUser
};
