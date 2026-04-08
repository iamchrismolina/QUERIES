import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { getPendingOrders } from "./queries/order_queries";
import { sendStaleOrderAlert } from "./slack";

const STALE_ORDER_THRESHOLD_DAYS = 3;

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  // TODO: wire verbose to a CLI flag or config option
  await createSchema(db, false);

  const staleOrders = await getPendingOrders(db, STALE_ORDER_THRESHOLD_DAYS);
  if (staleOrders.length > 0) {
    await sendStaleOrderAlert(staleOrders);
    console.log(`Sent alert for ${staleOrders.length} stale pending order(s).`);
  } else {
    console.log("No stale pending orders found.");
  }
}

main();
