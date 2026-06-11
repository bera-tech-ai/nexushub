---
name: PostgreSQL reserved word "user"
description: "user" is a reserved word in PostgreSQL and causes syntax errors when used as a column name in raw SQL INSERT/SELECT without quoting.
---

The column name `user` is a reserved keyword in PostgreSQL.

**Rule:** Always quote it as `"user"` in raw SQL statements (`INSERT INTO ... ("user") VALUES ...`). When defining it in Drizzle schema, use `.notNull()` normally — Drizzle handles quoting internally. The bug surfaces during `executeSql` seed scripts, not in ORM calls.

**Why:** Running a raw `INSERT INTO activity_items (..., user) VALUES ...` without quotes throws `ERROR: syntax error at or near "user"` because PostgreSQL parses it as the `USER` function/keyword.

**How to apply:** Any time you write raw SQL with a column called `user`, wrap it: `"user"`. Consider renaming the column to `username` or `actor` to avoid this class of issue in future schemas.
