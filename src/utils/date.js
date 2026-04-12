import { HttpError } from "./httpError.js";

export function getMonthRange(year, month) {
  const parsedYear = Number(year);
  const parsedMonth = Number(month);

  if (
    !Number.isInteger(parsedYear) ||
    !Number.isInteger(parsedMonth) ||
    parsedMonth < 1 ||
    parsedMonth > 12
  ) {
    throw new HttpError(400, "year and month must be valid numbers");
  }

  return {
    start: new Date(parsedYear, parsedMonth - 1, 1),
    end: new Date(parsedYear, parsedMonth, 1)
  };
}

export function parseDateInput(value, fieldName) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, `${fieldName} must be a valid date`);
  }

  return parsed;
}
