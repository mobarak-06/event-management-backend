import express, { type Request, type Response } from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/events/events.route";
import { bookingRouter } from "./modules/booking/booking.route";
import globalErrorHandler from "./middlewares/globalErrorHandler";
const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.get("/", (req: Request, res: Response) => {
  res.send("Event Management Scalable Backend!");
});

app.use(globalErrorHandler);

export default app;
