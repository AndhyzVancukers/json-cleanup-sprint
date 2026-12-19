// JSON cleanup: keep the first record seen for each id, then sort
// the survivors by ascending numeric id. A Map does both jobs in
// one pass — it remembers which ids are taken and holds the winning
// record — so the input is read once and only the survivors sort.

type Record_ = { id: number; [field: string]: unknown };

const chunks: Buffer[] = [];
for await (const chunk of process.stdin) chunks.push(chunk as Buffer);

const records = JSON.parse(
  Buffer.concat(chunks).toString("utf8"),
) as Record_[];

const firstById = new Map<number, Record_>();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}

// Compare ids as numbers, never as strings: -10 must sort before
// -2, and 2 before 10. An explicit three-way comparison instead of
// subtraction keeps the order exact even at the safe-integer edges,
// where a difference can outgrow the range ids themselves live in.
const cleaned = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
);

process.stdout.write(JSON.stringify(cleaned) + "\n");
