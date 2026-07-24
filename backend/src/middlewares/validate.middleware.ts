import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";

export const validate =
  (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error: any) {
      const errorMessages = error.errors?.map((err: any) => err.message) || [
        "Validation failed",
      ];

      res.status(400).json({
        success: false,
        message: errorMessages.join(", "),
      });
    }
  };
