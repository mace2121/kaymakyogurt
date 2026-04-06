import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20260405235028 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "return_request" ("id" text not null, "customer_id" text not null, "customer_name" text not null, "customer_email" text not null, "order_id" text null, "order_display_id" text null, "type" text not null, "subject" text not null, "message" text not null, "source" text not null, "status" text not null, "admin_reply" text null, "admin_reply_author" text null, "admin_reply_created_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "return_request_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_return_request_deleted_at" ON "return_request" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "return_request" cascade;`);
  }

}
