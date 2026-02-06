from datetime import datetime, timedelta
import math

from flask import (Blueprint, flash, g, jsonify, redirect, render_template, request, session, url_for, current_app)
from werkzeug.exceptions import abort

from task_managment_app.auth import prijava_potrebna, admin_potreban
from task_managment_app.db import spoji_se_na_bazu

bp = Blueprint('zadaci', __name__)

@bp.route('/zadaci')
@prijava_potrebna
def zadaci():
    """
    Prikazuje stranicu sa zadacima korisnika.
    """
    return render_template('zadaci/zadaci.html')

@bp.route('/zadaci/statistika')
@prijava_potrebna
def statistika_zadataka():
    """
    Prikazuje stranicu sa statistikom zadataka korisnika.
    """
    return render_template('zadaci/statistika.html')

@bp.route('/api/zadaci/<int:id_zadatka>/odradi', methods=['PUT'])
@prijava_potrebna
def api_odradi_zadatak(id_zadatka):
    """
    Oznacava zadatak kao odradjen ili neodradjen.
    """
    baza = spoji_se_na_bazu()
    podaci = request.get_json()
    odraden = podaci.get('odraden')

    sql = "UPDATE zadaci SET odraden = ?, update_time = CURRENT_TIMESTAMP WHERE idZadatak = ? AND idKorisnik = ?"

    korisnik_id = g.korisnik['idKorisnik']

    try:
        baza.execute(sql, (odraden, id_zadatka, korisnik_id,))
        baza.commit()
        return jsonify({"uspjeh": True}), 200
    except baza.Error as e:
        return jsonify({"uspjeh": False, "pogreska": str(e)}), 500
    
@bp.route('/api/zadaci', methods=['GET','POST', 'DELETE', 'PUT'])
@prijava_potrebna
def api_zadaci():
    baza = spoji_se_na_bazu()
    if request.method == 'GET':
        """
        Dohvaća zadatke korisnika za određeni datum.
        """

        datum = request.args.get("datum")
        pretrazi = request.args.get("filter")
        prikaziOdradene = request.args.get("prikaziOdradene")
        page = request.args.get("page")

        limit = current_app.config['LIMIT']

        page = max(int(page), 1)
        limit = min(max(int(limit), 1), 50)

        offset = (page - 1) * limit

        sql = """ SELECT z.idZadatak, z.naziv_zadatka, z.odraden, k.naziv_kategorije,  z.idKategorija, z.idKorisnik, z.create_time, z.update_time
                FROM zadaci z
                JOIN kategorije_zadataka k ON z.idKategorija = k.idKategorija
                WHERE z.idKorisnik = ? 
                        AND z.create_time >= ? 
                        AND z.create_time < ?
            """
        
        sql_count = """ 
            SELECT COUNT(*)
            FROM zadaci z
            JOIN kategorije_zadataka k ON z.idKategorija = k.idKategorija
            WHERE z.idKorisnik = ?
              AND z.create_time >= ?
              AND z.create_time < ?
        """
        datumTimeStamp = datetime.strptime(datum, "%Y-%m-%d")
        sljedeciDan = datumTimeStamp + timedelta(days=1)
        korisnik_id = g.korisnik["idKorisnik"]

        parametri = [korisnik_id, datumTimeStamp, sljedeciDan]
        parametri_count = [korisnik_id, datumTimeStamp, sljedeciDan]
        
        if pretrazi:
            sql += " AND LOWER(z.naziv_zadatka) LIKE ?"
            sql_count += " AND LOWER(z.naziv_zadatka) LIKE ?"
            parametri.append(f"%{pretrazi.lower()}%")
            parametri_count.append(f"%{pretrazi.lower()}%")

        if prikaziOdradene:
            sql += " AND z.odraden = 1"
            sql_count += " AND z.odraden = 1"

        sql += " ORDER BY z.create_time DESC LIMIT ? OFFSET ?"
        parametri.extend([limit, offset])

        try:
            zadaci = baza.execute(sql, tuple(parametri)).fetchall()
            total = baza.execute(sql_count, tuple(parametri_count)).fetchone()[0]

            result = []
            for zad in zadaci:
                result.append({
                    "idZadatak": zad[0],
                    "naziv_zadatka": zad[1],
                    "odraden": bool(zad[2]),
                    "naziv_kategorije": zad[3],
                    "idKategorija": zad[4],
                    "idKorisnik": zad[5],
                    "create_time": zad[6],
                    "update_time": zad[7],
                })

            totalPages = math.ceil(total / limit)

            return jsonify({
                "uspjeh": True,
                "zadaci": result,
                "page": page,
                "limit": limit,
                "total": total,
                "totalPages": totalPages
            }), 200
        except baza.Error as e:
            return jsonify({"uspjeh": False, "pogreska": str(e)}), 500
        
    elif request.method == 'POST':
        """
        Dodaje novi zadatak za prijavljenog korisnika.
        """
        podaci = request.get_json()
        naziv_zadatka = podaci.get('naziv_zadatka')
        idKategorija = podaci.get('idKategorija')
    
        if not naziv_zadatka:
            return jsonify({"uspjeh": False, "pogreska": "Naziv zadatka je obavezan."}), 400
        
        if len(naziv_zadatka) > 75:
            return jsonify({
                "uspjeh": False,
                "pogreska": "Naziv zadatka može imati najviše 75 znakova."
            }), 400
        
        sql = """ INSERT INTO zadaci (naziv_zadatka, idKorisnik, idKategorija)
                VALUES (?, ?, ?)
            """
    
        korisnik_id = g.korisnik['idKorisnik']
        print(korisnik_id, naziv_zadatka, idKategorija)
    
        try:
            baza.execute(sql, (naziv_zadatka, korisnik_id, idKategorija,))
            baza.commit()
            return jsonify({"uspjeh": True}), 201
    
        except baza.Error as e:
            return jsonify({"uspjeh": False, "pogreska": str(e)}), 500  
    
    elif request.method == 'DELETE':
        """
        Briše zadatak korisnika.
        """
        id_zadatka = request.args.get("idZadatak")

        sql = "DELETE FROM zadaci WHERE idZadatak = ? AND idKorisnik = ?"

        korisnik_id = g.korisnik['idKorisnik']

        try:
            baza.execute(sql, (id_zadatka, korisnik_id,))
            baza.commit()
            return jsonify({"uspjeh": True}), 204
        except baza.Error as e:
            return jsonify({"uspjeh": False, "pogreska": str(e)}), 500
        
    elif request.method == 'PUT':
        """
        Ažurira zadatak korisnika.
        """
        podaci = request.get_json()
        id_zadatka = podaci.get('idZadatak')
        naziv_zadatka = podaci.get('naziv_zadatka')
        idKategorija = podaci.get('idKategorija')

        if not id_zadatka:
            return jsonify({"uspjeh": False, "pogreska": "ID zadatka je obavezan."}), 400
        if not naziv_zadatka:
            return jsonify({"uspjeh": False, "pogreska": "Naziv zadatka je obavezan."}), 400
        if len(naziv_zadatka) > 75:
            return jsonify({
                "uspjeh": False,
                "pogreska": "Naziv zadatka može imati najviše 75 znakova."
            }), 400
        if not idKategorija:
            return jsonify({"uspjeh": False, "pogreska": "Kategorija zadatka je obavezna."}), 400
        
        sql = """ UPDATE zadaci
                SET naziv_zadatka = ?, idKategorija = ?, update_time = CURRENT_TIMESTAMP
                WHERE idZadatak = ? AND idKorisnik = ?"""
        
        korisnik_id = g.korisnik['idKorisnik']

        try:
            baza.execute(sql, (naziv_zadatka, idKategorija, id_zadatka, korisnik_id,))
            baza.commit()
            return jsonify({"uspjeh": True}), 200
        except baza.Error as e:
            return jsonify({"uspjeh": False, "pogreska": str(e)}), 500

@bp.route('/api/kategorije', methods=['POST', 'GET'])
@prijava_potrebna
def api_kategorije():
    """
    Dodaje novu kategoriju zadataka.
    """
    baza = spoji_se_na_bazu()
    if request.method == 'POST':
        podaci = request.get_json()
        naziv_kategorije = podaci.get('naziv_kategorije')

        if not naziv_kategorije:
            return jsonify({"uspjeh": False, "pogreska": "Naziv kategorije je obavezan."}), 400
        
        if len(naziv_kategorije) > 75:
            return jsonify({
                "uspjeh": False,
                "pogreska": "Naziv kategorije može imati najviše 75 znakova."
            }), 400

        sql = """ INSERT INTO kategorije_zadataka (naziv_kategorije)
                VALUES (?)
            """

        try:
            baza.execute(sql, (naziv_kategorije,))
            baza.commit()
            return jsonify({"uspjeh": True}), 201
        except baza.IntegrityError:
            return jsonify({"uspjeh": False, "pogreska": "Kategorija s tim nazivom već postoji."}), 409
        except baza.Error as e:
            return jsonify({"uspjeh": False, "pogreska": str(e)}), 500
    
    elif request.method == 'GET':
         naziv = request.args.get("naziv")
         sql = "SELECT idKategorija, naziv_kategorije FROM kategorije_zadataka WHERE naziv_kategorije LIKE ? LIMIT 15"

         try:
                kategorije = baza.execute(sql, (f"%{naziv}%",)).fetchall()
                result = []
                for kat in kategorije:
                    result.append({
                        "idKategorija": kat[0],
                        "naziv_kategorije": kat[1]
                    })
                return jsonify({"uspjeh": True, "kategorije": result}), 200
         except baza.Error as e:
                return jsonify({"uspjeh": False, "pogreska": str(e)}), 500  
         
@bp.route('/api/statistika/zadaci', methods=['GET'])
@prijava_potrebna
def api_statistika():
    """
    Dohvaća statistiku zadataka korisnika za određeni datum.
    """
    baza = spoji_se_na_bazu()
    datum = request.args.get("datum")

    if not datum:
        return jsonify({"uspjeh": False, "pogreska": "Datum je obavezan."}), 400

    datumTimeStamp = datetime.strptime(datum, "%Y-%m-%d")
    sljedeciDan = datumTimeStamp + timedelta(days=1)
    korisnik_id = g.korisnik["idKorisnik"]

    sql_total = """ 
        SELECT COUNT(*)
        FROM zadaci
        WHERE idKorisnik = ?
          AND create_time >= ?
          AND create_time < ?
    """

    sql_completed = """ 
        SELECT COUNT(*)
        FROM zadaci
        WHERE idKorisnik = ?
          AND create_time >= ?
          AND create_time < ?
          AND odraden = 1
    """

    try:
        total = baza.execute(sql_total, (korisnik_id, datumTimeStamp, sljedeciDan,)).fetchone()[0]
        completed = baza.execute(sql_completed, (korisnik_id, datumTimeStamp, sljedeciDan,)).fetchone()[0]

        return jsonify({
            "uspjeh": True,
            "ukupno_zadataka": total,
            "zavrseni_zadaci": completed,
            "nezavrseni_zadaci": total - completed,
            "postotak_zavrsenih": math.ceil(completed / total * 100) if total > 0 else 0
        }), 200
    except baza.Error as e:
        return jsonify({"uspjeh": False, "pogreska": str(e)}), 500
    
@bp.route('/api/statistika/kategorije', methods=['GET'])
@prijava_potrebna
def api_statistika_kategorije():
    """
    Dohvaća statistiku zadataka po kategorijama za određeni datum.
    """
    baza = spoji_se_na_bazu()
    datum = request.args.get("datum")

    if not datum:
        return jsonify({"uspjeh": False, "pogreska": "Datum je obavezan."}), 400
    
    datumTimeStamp = datetime.strptime(datum, "%Y-%m-%d")
    sljedeciDan = datumTimeStamp + timedelta(days=1)
    korisnik_id = g.korisnik["idKorisnik"]

    sql = """
        SELECT k.naziv_kategorije, COUNT(*) as broj_zadataka
        FROM zadaci z
        JOIN kategorije_zadataka k ON z.idKategorija = k.idKategorija
        WHERE z.idKorisnik = ?
          AND z.create_time >= ?
          AND z.create_time < ?
        GROUP BY k.naziv_kategorije
    """

    try:
        kategorije = baza.execute(sql, (korisnik_id, datumTimeStamp, sljedeciDan,)).fetchall()
        result = []
        for kat in kategorije:
            result.append({
                "naziv_kategorije": kat[0],
                "broj_zadataka": kat[1]
            })
        return jsonify({"uspjeh": True, "kategorije": result}), 200
    except baza.Error as e:
        return jsonify({"uspjeh": False, "pogreska": str(e)}), 500
    
    

     



    



    
    
