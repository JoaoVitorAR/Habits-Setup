const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { readFileSync, readdirSync, rmSync } = require("node:fs");
const { join } = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { test } = require("node:test");

test("valida, cria e marca hábitos em um SQLite migrado", async (t) => {
  const filename = `test-${randomUUID()}.db`;
  const databasePath = join(__dirname, "../prisma", filename);
  const databaseUrl = process.env.DATABASE_URL;
  const nodeEnv = process.env.NODE_ENV;
  process.env.DATABASE_URL = `file:./${filename}`;
  process.env.NODE_ENV = "test";

  const { prisma } = require("../dist/src/lib/prisma");
  const { buildApp } = require("../dist/src/app");
  const { today } = require("../dist/src/lib/calendar");
  const app = buildApp();

  t.after(async () => {
    await app.close();
    await prisma.$disconnect();
    for (const suffix of ["", "-journal", "-shm", "-wal"]) {
      rmSync(databasePath + suffix, { force: true });
    }
    if (databaseUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = databaseUrl;
    if (nodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = nodeEnv;
  });

  const database = new DatabaseSync(databasePath);
  try {
    const migrationsPath = join(__dirname, "../prisma/migrations");
    const migrations = readdirSync(migrationsPath, { withFileTypes: true })
      .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
    for (const migration of migrations) {
      database.exec(readFileSync(join(migrationsPath, migration, "migration.sql"), "utf8"));
    }
  } finally {
    database.close();
  }

  const currentDay = today();
  const date = currentDay.format("YYYY-MM-DD");
  const tomorrow = currentDay.add(1, "day").format("YYYY-MM-DD");
  const dayUrl = `/day?date=${date}`;
  const request = (method, url, payload) => app.inject({ method, url, payload });

  assert.equal((await request("GET", "/health")).statusCode, 200);
  assert.deepEqual((await request("GET", "/summary")).json(), []);
  assert.equal((await request("GET", "/day?date=2026-02-30")).statusCode, 400);

  for (const input of [
    { title: "  ", weekDays: [currentDay.day()] },
    { title: "Hábito", weekDays: [] },
    { title: "Hábito", weekDays: [1, 1] },
    { title: "Hábito", weekDays: [1.5] },
  ]) {
    assert.equal((await request("POST", "/habits", input)).statusCode, 400);
  }

  const created = await request("POST", "/habits", {
    title: "  Ler  ",
    weekDays: [currentDay.day()],
  });
  assert.equal(created.statusCode, 201);
  const habit = created.json();
  assert.equal(habit.title, "Ler");
  assert.deepEqual((await request("GET", dayUrl)).json().possibleHabits, [habit]);

  const summary = (await request("GET", "/summary")).json();
  assert.equal(summary[0].date.slice(0, 10), date);
  assert.equal(summary[0].amount, 1);
  assert.equal(summary[0].completed, 0);

  const toggleUrl = `/habits/${habit.id}/toggle`;
  assert.equal((await request("PATCH", toggleUrl, { date: tomorrow })).statusCode, 409);
  assert.equal((await request("PATCH", toggleUrl, { date: null })).statusCode, 400);
  assert.equal((await request("PATCH", "/habits/1ecdea6a-3051-4f72-aa81-5389b0869285/toggle", { date })).statusCode, 404);

  assert.deepEqual((await request("PATCH", toggleUrl, { date })).json(), { completed: true });
  assert.deepEqual((await request("GET", dayUrl)).json().completedHabits, [habit.id]);
  assert.equal((await request("GET", "/summary")).json()[0].completed, 1);
  assert.deepEqual((await request("PATCH", toggleUrl)).json(), { completed: false });
  assert.deepEqual((await request("GET", dayUrl)).json().completedHabits, []);
});
