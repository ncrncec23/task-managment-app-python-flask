import sqlite3
from datetime import datetime

import click
from flask import current_app, g


def spoji_se_na_bazu():
    """
    Povezuje se na bazu podataka i vraća vezu.
    """
    if 'db' not in g:
        g.db = sqlite3.connect(
            current_app.config['DATABASE'],
            detect_types=sqlite3.PARSE_DECLTYPES
        )
        g.db.row_factory = sqlite3.Row

        g.db.execute("PRAGMA foreign_keys = ON")

    return g.db


def odspoji_bazu(e=None):
    """
    Zatvara vezu s bazom podataka ako postoji.
    """
    baza = g.pop('db', None)

    if baza is not None:
        baza.close()

def inicijaliziraj_bazu():
    """
    Inicijalizira bazu podataka koristeći SQL skriptu iz datoteke 'schema.sql'.
    """
    baza = spoji_se_na_bazu()

    with current_app.open_resource('schema.sql') as sql:
        baza.executescript(sql.read().decode('utf8'))


@click.command('init-baza')
def init_baza_cli():
    """
    CLI naredba za inicijalizaciju baze podataka.
    """
    inicijaliziraj_bazu()
    click.echo('Baza podataka je inicijalizirana.')


sqlite3.register_converter(
    "timestamp", lambda v: datetime.fromisoformat(v.decode())
)

def init_app(app):
    """
    Registrira funkcije povezane s bazom podataka u aplikaciji Flask.
    """
    app.teardown_appcontext(odspoji_bazu)
    app.cli.add_command(init_baza_cli)