-- Add payment integration columns idempotently for payment-service-fastapi integration
alter table orders add column if not exists currency varchar(10) default 'USD' not null;
alter table orders add column if not exists customer_username varchar(255);
alter table orders add column if not exists payment_id varchar(64);
alter table orders add column if not exists transaction_ref varchar(255);
alter table orders add column if not exists created_at timestamp default CURRENT_TIMESTAMP;
alter table orders add column if not exists paid_at timestamp;

alter table order_items add column if not exists product_name varchar(255);
