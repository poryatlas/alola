type PrintOrder = {
  title: string;
  copies: number;
};

export function sheets(job: PrintOrder, spare = 1): number {
  if (job.copies > 12) {
    throw new RangeError("Check order");
  }
  return job.copies + spare;
}

const fan: PrintOrder = { title: "折扇", copies: 3 };
console.log(fan.title, sheets(fan));
