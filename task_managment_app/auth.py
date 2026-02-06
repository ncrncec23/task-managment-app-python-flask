import functools
import re

from flask import (Blueprint, flash, g, jsonify, redirect, render_template, request, session, url_for)
from werkzeug.security import check_password_hash, generate_password_hash

from task_managment_app.db import spoji_se_na_bazu

bp = Blueprint('auth', __name__, url_prefix='/auth')

def prijava_potrebna(view):
    """
    Dekorator koji osigurava da je korisnik prijavljen prije pristupa određenom pogledu.
    """
    @functools.wraps(view)
    def wrapped_view(**kwargs):
        if g.korisnik is None:
            return redirect(url_for('auth.prijaviSe'))

        return view(**kwargs)

    return wrapped_view

def admin_potreban(view):
    """
    Dekorator koji osigurava da je korisnik administrator prije pristupa određenom pogledu.
    """
    @functools.wraps(view)
    def wrapped_view(**kwargs):
        if g.korisnik is None or g.korisnik['idUloga'] != 1:
            return redirect(url_for('pocetna'))

        return view(**kwargs)

    return wrapped_view

def gost_potreban(view):
    """
    Dekorator koji osigurava da je korisnik gost (nije prijavljen) prije pristupa određenom pogledu.
    """
    @functools.wraps(view)
    def wrapped_view(**kwargs):
        if g.korisnik is not None:
            return redirect(url_for('pocetna'))

        return view(**kwargs)

    return wrapped_view

@bp.route('/registracija', methods=('GET', 'POST'))
@gost_potreban
def registrirajSe():
    """
    Funkcija koja rukuje registracijom novih korisnika.
    Osim prikaza forme za registraciju, obrađuje i podatke poslane putem POST metode.
    """
    if request.method == 'POST':
        korisnicki_podaci = request.get_json()
        greska = None

        korisnik = {
            "ime": normaliziraj_string(korisnicki_podaci.get('ime')),
            "prezime": normaliziraj_string(korisnicki_podaci.get('prezime')),
            "email": korisnicki_podaci.get('email'),
            "korisnicko_ime": korisnicki_podaci.get('korisnicko_ime'),
            "lozinka": korisnicki_podaci.get('lozinka')
        }

        greska = provjeri_registraciju(korisnik)

        if greska:
            return jsonify({"uspjeh": False, "pogreska": greska}), 400
        
        baza = spoji_se_na_bazu()

        sql = "INSERT INTO korisnici (ime, prezime, email, username, password_hash, idUloga) VALUES(?, ?, ?, ?, ?, 2)"
        
        try:
            baza.execute(sql, (korisnik.get('ime'), korisnik.get('prezime'), 
                               korisnik.get('email'), korisnik.get('korisnicko_ime'), 
                               generate_password_hash(korisnik.get('lozinka'))))
            baza.commit()
            return jsonify({"uspjeh": True}), 201
        except baza.IntegrityError:
            return jsonify({"uspjeh": False, "pogreska": "Korisničko ime ili email već postoji."}), 409
    
    return render_template('auth/registracija.html')


@bp.route('/prijava', methods=('GET', 'POST'))
@gost_potreban
def prijaviSe():
    """
    Funkcija koja prijavljuje korisnika u sustav i stvara sesiju.
    Osim prikaza forme za prijavu, obrađuje i podatke poslane putem POST metode.
    """
    if request.method == 'POST':
        korisnicki_podaci = request.get_json()
        greska = None
        
        korisnik = {
            "korisnicko_ime": korisnicki_podaci.get('korisnicko_ime'),
            "lozinka": korisnicki_podaci.get('lozinka')
        }

        greska = provjeri_prijavu(korisnik)

        if greska:
            return jsonify({"uspjeh": False, "pogreska": greska}), 400

        baza = spoji_se_na_bazu()
        sql = "SELECT * FROM korisnici WHERE username = ?"

        dohvaceni_korisnik = baza.execute(sql, (korisnik.get('korisnicko_ime'),)).fetchone()

        if dohvaceni_korisnik is None:
            greska = "Neispravno korisničko ime."
        elif not check_password_hash(dohvaceni_korisnik['password_hash'], korisnik.get('lozinka')):
            greska = "Neispravna lozinka."

        if greska is None:
            session.clear()
            session['idKorisnik'] = dohvaceni_korisnik['idKorisnik']
            return jsonify({"uspjeh": True}), 200
        else:
            return jsonify({"uspjeh": False, "pogreska": greska}), 401
        
    return render_template('auth/prijava.html')    

@bp.route('/odjava', methods=['POST'])
@prijava_potrebna
def odjaviSe():
    """
    Funkcija koja odjavljuje korisnika iz sustava i briše sesiju.
    """
    session.clear()
    return jsonify({"uspjeh": True}), 200


@bp.before_app_request
def ucitaj_prijavljenog_korisnika():
    """
    Funkcija koja učitava podatke o prijavljenom korisniku prije svakog zahtjeva.
    Ako korisnik nije prijavljen, g.korisnik će biti None.
    """
    idKorisnik = session.get('idKorisnik')

    if idKorisnik is None:
        g.korisnik = None
    else:
        baza = spoji_se_na_bazu()
        sql = "SELECT * FROM korisnici WHERE idKorisnik = ?"
        g.korisnik = baza.execute(sql, (idKorisnik,)).fetchone()
    

# Pomoćne funkcije za provjeru korisničkih podataka

def provjeri_registraciju(korisnik):
    """
    Pomoćna funkcija koja provjerava korisničke podatke prilikom registracije i prijave.
    """

    email = korisnik.get('email')
    korisnicko_ime = korisnik.get('korisnicko_ime')
    lozinka = korisnik.get('lozinka')

    if email is None or email.strip() == "":
        return "Email je obavezan."
    elif not provjeri_email(email):
        return "Email nije u ispravnom formatu."
    
    if korisnicko_ime is None or korisnicko_ime.strip() == "":
        return "Korisničko ime je obavezno."
    elif not provjeri_korisnicko_ime(korisnicko_ime):
        return "Korisničko ime mora sadržavati minimalno 5, a maksimalno 18 znakova."
    
    if lozinka is None or lozinka.strip() == "":
        return "Lozinka je obavezna."
    elif not provjeri_lozinku(lozinka):
        return "Lozinka mora sadržavati minimalno 8 znakova."
    
    return None

def provjeri_prijavu(korisnik):
    """
    Pomoćna funkcija koja provjerava korisničke podatke prilikom prijave.
    """
    korisnicko_ime = korisnik.get('korisnicko_ime')
    lozinka = korisnik.get('lozinka')

    if korisnicko_ime is None or korisnicko_ime.strip() == "":
        return "Korisničko ime je obavezno."
    if lozinka is None or lozinka.strip() == "":
        return "Lozinka je obavezna."
    if not provjeri_korisnicko_ime(korisnicko_ime):
        return "Korisničko ime mora sadržavati minimalno 5, a maksimalno 18 znakova." 
    if not provjeri_lozinku(lozinka):
        return "Lozinka mora sadržavati minimalno 8 znakova."

    return None


def normaliziraj_string(vrijednost):
   """
    Pomoćna funkcija koja normalizira string vrijednosti.
    Ako je vrijednost None ili prazan string (nakon strip),
    vraća None.
   """
   if vrijednost is None:
       return None
   
   vrijednost = vrijednost.strip()
   return vrijednost if vrijednost != "" else None


EMAIL_REGEX = r'^[^@\s]+@[^@\s]+\.[^@\s]+$'

def provjeri_email(email):
    """
    Pomoćna funkcija koja provjerava je li email u ispravnom formatu putem Regexa.
    """
    if re.match(EMAIL_REGEX, email):
        return True
    return False

def provjeri_korisnicko_ime(korisnicko_ime):
    """
    Pomoćna funkcija koja provjerava je li korisničko ime u ispravnom formatu.
    """
    if len(korisnicko_ime) < 5 or len(korisnicko_ime) > 18:
        return False
    return True

def provjeri_lozinku(lozinka):
    """
    Pomoćna funkcija koja provjerava je li lozinka u ispravnom formatu.
    """
    if len(lozinka) < 8:
        return False
    return True