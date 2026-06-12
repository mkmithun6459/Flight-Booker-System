import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import airportsRouter from "./airports";
import aircraftRouter from "./aircraft";
import flightsRouter from "./flights";
import bookingsRouter from "./bookings";
import paymentsRouter from "./payments";
import ticketsRouter from "./tickets";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(airportsRouter);
router.use(aircraftRouter);
router.use(flightsRouter);
router.use(bookingsRouter);
router.use(paymentsRouter);
router.use(ticketsRouter);
router.use(adminRouter);

export default router;
