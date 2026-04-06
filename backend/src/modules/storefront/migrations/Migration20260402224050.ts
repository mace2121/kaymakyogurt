import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20260402224050 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "storefront_setting" drop constraint if exists "storefront_setting_key_unique";`);
    this.addSql(`create table if not exists "contact_request" ("id" text not null, "name" text not null, "phone" text not null, "email" text not null, "subject" text not null, "order_number" text null, "message" text not null, "source" text not null, "status" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "contact_request_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_contact_request_deleted_at" ON "contact_request" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "storefront_setting" ("id" text not null, "key" text not null, "value" jsonb not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "storefront_setting_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_storefront_setting_key_unique" ON "storefront_setting" ("key") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_storefront_setting_deleted_at" ON "storefront_setting" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "contact_request" cascade;`);

    this.addSql(`drop table if exists "storefront_setting" cascade;`);
  }

}
