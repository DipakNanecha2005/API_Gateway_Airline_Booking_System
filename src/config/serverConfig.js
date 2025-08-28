import "dotenv/config";

export const {
  NODE_ENV,
  PORT,
  FLIGHT_SERVICE_PATH,
  AUTH_SERVICE_PATH,
  BOOKING_SERVICE_PATH,
  REMINDER_SERVICE_PATH,
} = process.env;
