type Order = { copies: number; title: string };

function sheets(job: Order, spare = 1) {
  return job.copies + spare;
}

export function Prints({ job }: { job: Order }) {
  if (job.copies > 12) return <strong>Check order</strong>;
  return <output title={job.title}>用纸 / sheets = {sheets(job)}</output>;
}
