import { WebClient } from "@slack/web-api";

const ORDER_ALERTS_CHANNEL = "#order-alerts";

let client: WebClient | null = null;

function getClient(): WebClient {
  if (!client) {
    const token = process.env.SLACK_BOT_TOKEN;
    if (!token) {
      throw new Error("SLACK_BOT_TOKEN environment variable is not set");
    }
    client = new WebClient(token);
  }
  return client;
}

export interface StaleOrder {
  order_id: number;
  order_number: string;
  customer_name: string;
  phone: string | null;
  days_pending: number;
}

export async function sendStaleOrderAlert(orders: StaleOrder[]): Promise<void> {
  if (orders.length === 0) return;

  const lines = orders.map((o) => {
    const phone = o.phone ?? "no phone on file";
    const days = Math.floor(o.days_pending);
    return `• *${o.customer_name}* — Order \`${o.order_number}\` pending ${days} day${days !== 1 ? "s" : ""} | ${phone}`;
  });

  const text =
    `:warning: *${orders.length} order${orders.length !== 1 ? "s" : ""} pending for more than 3 days*\n\n` +
    lines.join("\n");

  await getClient().chat.postMessage({
    channel: ORDER_ALERTS_CHANNEL,
    text,
    mrkdwn: true,
  });
}
