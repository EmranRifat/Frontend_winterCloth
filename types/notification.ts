export type OrderNotificationType =
  | "order_created"
  | "order_status_updated"
  | "order_deleted";

export interface OrderNotification {
  id: number;
  type: OrderNotificationType | string;
  title: string;
  message: string;
  order_id: string;
  order_db_id: number;
  customer_name: string;
  total_amount: number;
  currency: string;
  status: string;
  is_read: boolean;
  created_at: string;
}
