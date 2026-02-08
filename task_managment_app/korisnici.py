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
@bp.route('/api/korisnici/<int:idKorisnik>', methods=['DELETE', 'PUT'])
@prijava_potrebna
@admin_potreban
def korisnici_podaci(idKorisnik=None):
    baza = spoji_se_na_bazu()
    if request.method == 'GET' and idKorisnik is None:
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
                ORDER BY (uloga = 'admin') DESC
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
            return jsonify({'uspjeh': False, 'pogreska': str(e)}), 500
    elif request.method == 'DELETE' and idKorisnik is not None:
        try:
            baza.execute(
                'DELETE FROM korisnici WHERE idKorisnik = ?',
                (idKorisnik,)
            )
            baza.commit()
            return jsonify({'uspjeh': True}), 200
        except baza.Error as e:
            return jsonify({'uspjeh': False, 'pogreska': str(e)}), 500
    elif request.method == 'PUT' and idKorisnik is not None:
        data = request.get_json()
        ime = data.get('ime')
        prezime = data.get('prezime')
        email = data.get('email')
        username = data.get('username')
        idUloga = data.get('idUloga')

        if not all([ime, prezime, email, username, idUloga]):
            return jsonify({'uspjeh': False, 'pogreska': 'Sva polja su obavezna'}), 400

        try:
            baza.execute(
                '''
                UPDATE korisnici
                SET ime = ?, prezime = ?, email = ?, username = ?, idUloga = ?
                WHERE idKorisnik = ?
                ''',
                (ime, prezime, email, username, idUloga, idKorisnik)
            )
            baza.commit()
            return jsonify({'uspjeh': True}), 200
        except baza.IntegrityError as e:
            if 'UNIQUE constraint failed: korisnici.email' in str(e):
                return jsonify({'uspjeh': False, 'pogreska': 'Email već postoji'}), 400
            elif 'UNIQUE constraint failed: korisnici.username' in str(e):
                return jsonify({'uspjeh': False, 'pogreska': 'Korisničko ime već postoji'}), 400
            else:
                return jsonify({'uspjeh': False, 'pogreska': str(e)}), 500
        except baza.Error as e:
            return jsonify({'uspjeh': False, 'pogreska': str(e)}), 500

@bp.route('/api/korisnici/novaLozinka/<int:idKorisnik>', methods=['PUT'])
@prijava_potrebna
@admin_potreban
def nova_lozinka(idKorisnik):
    baza = spoji_se_na_bazu()
    try:
        data = request.get_json()
        novaLozinka = data.get('novaLozinka')

        if not novaLozinka:
            return jsonify({'uspjeh': False, 'pogreska': 'Nova lozinka je obavezna'}), 400
        
        if len(novaLozinka) < 8:
            return jsonify({'uspjeh': False, 'pogreska': 'Lozinka mora imati najmanje 8 znakova'}), 400
        
        hashLozinka = generate_password_hash(novaLozinka)
        baza.execute(
            'UPDATE korisnici SET password_hash = ? WHERE idKorisnik = ?',
            (hashLozinka, idKorisnik)
        )
        baza.commit()
        return jsonify({'uspjeh': True}), 200
    except baza.Error as e:
        return jsonify({'uspjeh': False, 'pogreska': str(e)}), 500