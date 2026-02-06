-- SCHEMA SQLITE BAZE PODATAKA ZA UPRAVLJANJE ZADACIMA APLIKACIJA

-- Creator:       MySQL Workbench 8.0.44/ExportSQLite Plugin 0.1.0
-- Author:        nikoc
-- Caption:       SQLite Export of MySQL Database
-- Project:       Name of the project
-- Changed:       2026-01-22 19:11
-- Created:       2026-01-22 18:14
BEGIN;
CREATE TABLE "uloge"(
  "idUloga" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "naziv" VARCHAR(35) NOT NULL,
  "opis" TEXT,
  CONSTRAINT "naziv_UNIQUE"
    UNIQUE("naziv")
);
CREATE TABLE "kategorije_zadataka"(
  "idKategorija" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "naziv_kategorije" VARCHAR(75) NOT NULL,
  "create_time" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "update_time" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "naziv_kategorije_UNIQUE"
    UNIQUE("naziv_kategorije")
);
CREATE TABLE "korisnici"(
  "idKorisnik" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "ime" VARCHAR(50),
  "prezime" VARCHAR(70),
  "email" VARCHAR(255) NOT NULL,
  "username" VARCHAR(18) NOT NULL,
  "password_hash" VARCHAR(255) NOT NULL,
  "idUloga" INTEGER NOT NULL,
  "create_time" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "update_time" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "email_UNIQUE"
    UNIQUE("email"),
  CONSTRAINT "username_UNIQUE"
    UNIQUE("username"),
  CONSTRAINT "fk_korisnici_uloge1"
    FOREIGN KEY("idUloga")
    REFERENCES "uloge"("idUloga")
);
CREATE INDEX "korisnici.fk_korisnici_uloge1_idx" ON "korisnici" ("idUloga");
CREATE TABLE "zadaci"(
  "idZadatak" INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  "naziv_zadatka" VARCHAR(75) NOT NULL,
  "odraden" INTEGER NOT NULL DEFAULT 0,
  "idKategorija" INTEGER NOT NULL,
  "idKorisnik" INTEGER NOT NULL,
  "create_time" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "update_time" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_zadaci_kategorije_zadataka"
    FOREIGN KEY("idKategorija")
    REFERENCES "kategorije_zadataka"("idKategorija"),
  CONSTRAINT "fk_zadaci_korisnici1"
    FOREIGN KEY("idKorisnik")
    REFERENCES "korisnici"("idKorisnik")
);
CREATE INDEX "zadaci.fk_zadaci_kategorije_zadataka_idx" ON "zadaci" ("idKategorija");
CREATE INDEX "zadaci.fk_zadaci_korisnici1_idx" ON "zadaci" ("idKorisnik");
COMMIT;
