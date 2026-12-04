import { BadRequestException } from '@nestjs/common';

export function parseMinuteDate(value: string): number {
  const dayFirst = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  let timestamp: number;

  if (dayFirst) {
    const day = Number(dayFirst[1]);
    const month = Number(dayFirst[2]);
    const year = Number(dayFirst[3]);
    timestamp = Date.UTC(year, month - 1, day);

    const parsed = new Date(timestamp);
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      throw new BadRequestException(`Invalid minute date: ${value}`);
    }
  } else {
    timestamp = Date.parse(value);
  }

  if (!Number.isFinite(timestamp)) {
    throw new BadRequestException(`Invalid minute date: ${value}`);
  }

  return timestamp;
}
