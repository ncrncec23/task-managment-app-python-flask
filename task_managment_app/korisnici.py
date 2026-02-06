from flask import (Blueprint, current_app, flash, g, redirect, render_template, request, url_for, jsonify)
from werkzeug.security import check_password_hash, generate_password_hash

from task_managment_app.db import spoji_se_na_bazu
from task_managment_app.auth import admin_potreban, prijava_potrebna

bp = Blueprint('korisnici', __name__)

@bp.route('/korisnici', methods=['GET'])
@prijava_potrebna
@admin_potreban
def korisnici_index():
    return render_template('korisnici/korisnici.html')

@bp.route('/api/korisnici', methods=['GET'])
@prijava_potrebna
@admin_potreban
def korisnici_podaci():
    baza = spoji_se_na_bazu()

    limit = current_app.config['LIMIT_KORISNICI']
    broj_stranica = request.args.get('str', 1, type=int)
    if broj_stranica < 1:
        broj_stranica = 1

    offset = (broj_stranica - 1) * limit

    try:
        ukupno = baza.execute(
            'SELECT COUNT(*) AS ukupno FROM korisnici'
        ).fetchone()['ukupno']
        ukupno_stranica = (ukupno + limit - 1) // limit
        korisnici = baza.execute(
            '''
            SELECT k.idKorisnik, k.ime, k.prezime, k.email, k.username, u.naziv AS uloga
            FROM korisnici k
            JOIN uloge u ON k.idUloga = u.idUloga
            ORDER BY k.idKorisnik ASC
            LIMIT ? OFFSET ?
            ''',
            (limit, offset)
        ).fetchall()
        korisnici_lista = []
        for korisnik in korisnici:
            korisnici_lista.append({
                'idKorisnik': korisnik['idKorisnik'],
                'ime': korisnik['ime'],
                'prezime': korisnik['prezime'],
                'email': korisnik['email'],
                'username': korisnik['username'],
                'uloga': korisnik['uloga']
            })

        return jsonify({
            'uspjeh': True,
            'korisnici': korisnici_lista,
            'trenutnaStranica': broj_stranica,
            'ukupnoStranica': ukupno_stranica
        }), 200
    except baza.Error as e:
        return jsonify({'uspjeh': False, 'greska': str(e)}), 500