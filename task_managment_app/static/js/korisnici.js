window.addEventListener('DOMContentLoaded', () => {
    ucitajKorisnike(1);
});

let sviKorisnici = [];

async function ucitajKorisnike(str) {
    const container = document.getElementById('ispisiSveKorisnike');
    sviKorisnici = [];
    if (!container) return;
    const table = document.createElement('table');
    table.classList.add('table', 'table-striped', 'table-hover', 'table-bordered', 'table-center');

    table.innerHTML = `
        <thead class="table-dark">
            <tr>
                <th>ID</th>
                <th>Ime</th>
                <th>Prezime</th>
                <th>Email</th>
                <th>Korisničko ime</th>
                <th>Uloga</th>
                <th>Uredi</th>
                <th>Obriši</th>
                <th>Nova lozinka</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    try {
        const odgovor = await fetch(`/api/korisnici?str=${str}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin'
        });

        if (!odgovor.ok) {
            throw new Error('Greška servera');
        }

        const data = await odgovor.json();
        const korisnici = data.korisnici;
        const ukupnoStranica = data.ukupnoStranica;

        const tbody = table.querySelector('tbody');
        tbody.innerHTML = '';

        sviKorisnici = korisnici;

        korisnici.forEach(korisnik => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${korisnik.idKorisnik}</td>
                <td>${korisnik.ime}</td>
                <td>${korisnik.prezime}</td>
                <td>${korisnik.email}</td>
                <td>${korisnik.username}</td>
                <td>${korisnik.uloga}</td>
                <td><button class="btn btn-sm btn-primary" onclick="urediKorisnika(${korisnik.idKorisnik})">Uredi</button></td>
                <td><button class="btn btn-sm btn-danger" onclick="obrisiKorisnika(${korisnik.idKorisnik})">Obriši</button></td>
                <td><button class="btn btn-sm btn-info" onclick="novaLozinka(${korisnik.idKorisnik})">Nova lozinka</button></td>
            `;
            tbody.appendChild(row);
        });

        container.innerHTML = '';
        container.appendChild(table);

        prikaziStranicenjeKorisnici(str, ukupnoStranica);

    } catch (error) {
        console.error('Greška prilikom dohvaćanja korisnika:', error);
        container.innerHTML = `<div class="alert alert-danger">Greška pri učitavanju korisnika.</div>`;
    }
}

document.getElementById('spremiKorisnika').addEventListener('click', async () => {
    const idKorisnik = document.getElementById('idKorisnik').value;
    let ulogaBroj = 0;
    const ime = document.getElementById('imeKorisnika').value;
    const prezime = document.getElementById('prezimeKorisnika').value;
    const email = document.getElementById('emailKorisnika').value;
    const username = document.getElementById('username').value;
    const uloga = document.getElementById('ulogaKorisnika').value;
    if (!ime || !prezime || !email || !username || !uloga) {
        otvoriModal('Sva polja su obavezna.', false);
        setTimeout(() => {
            zatvoriModal();
        }, 1500);
        return;
    }

    if (uloga == 'admin') {
        ulogaBroj = 1;
    } else if (uloga == 'korisnik') {
        ulogaBroj = 2;
    }

    try {
        console.log({ idKorisnik, ime, prezime, email, username, ulogaBroj });
        const odgovor = await fetch(`/api/korisnici/${idKorisnik}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                ime: ime,
                prezime: prezime,
                email: email,
                username: username,
                idUloga: ulogaBroj
            })
        });

        if (odgovor.ok) {
            otvoriModal('Korisnik je uspješno ažuriran.', true);
            setTimeout(() => {
                zatvoriModal();
                ucitajKorisnike(1);
            }, 1500);
        } else {
            const greska = await odgovor.json();
            otvoriModal(`Greška, ${greska.pogreska}`, false);
            setTimeout(() => {
                zatvoriModal();
            }, 1500);
        }
    } catch (error) {
        otvoriModal('Greška prilikom spremanja korisnika.', false);
        setTimeout(() => {
            zatvoriModal();
        }, 1500);
        console.error('Greška prilikom spremanja korisnika:', error);
    }
});

function urediKorisnika(id) {
    const korisnikObj = sviKorisnici.find(k => k.idKorisnik === id);
    const modalInstace = new bootstrap.Modal(document.getElementById('urediKorisnika'));
    const idKorisnikaInput = document.getElementById('idKorisnik');
    const ime = document.getElementById('imeKorisnika');
    const prezime = document.getElementById('prezimeKorisnika');
    const email = document.getElementById('emailKorisnika');
    const username = document.getElementById('username');
    const uloga = document.getElementById('ulogaKorisnika');
    idKorisnikaInput.value = id;
    ime.value = korisnikObj.ime;
    prezime.value = korisnikObj.prezime;
    email.value = korisnikObj.email;
    username.value = korisnikObj.username;
    uloga.value = korisnikObj.uloga;
    modalInstace.show();
}

async function obrisiKorisnika(id) {
    try {
        const odgovor = await fetch(`/api/korisnici/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin'
        });

        if (odgovor.ok) {
            otvoriModal('Korisnik je uspješno obrisan.', true);
            setTimeout(() => {
                zatvoriModal();
                ucitajKorisnike(1);
            }, 1500);
        }
    } catch (error) {
        otvoriModal('Greška prilikom brisanja korisnika.', false);
        setTimeout(() => {
            zatvoriModal();
        }, 1500);
        console.error('Greška prilikom brisanja korisnika:', error);
    }
}

function novaLozinka(id) {
    const modalInstace = new bootstrap.Modal(document.getElementById('novaLozinkaModal'));
    modalInstace.show();
    document.getElementById('spremiNovuLozinku').onclick = async () => {
        const novaLozinka = document.getElementById('novaLozinka').value;
        if (!novaLozinka) {
            otvoriModal('Unesite novu lozinku.', false);
            setTimeout(() => {
                zatvoriModal();
            }, 1500);
            return;
        }
        try {
            const odgovor = await fetch(`/api/korisnici/novaLozinka/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify({ novaLozinka: novaLozinka })
            });

            if (odgovor.ok) {
                otvoriModal('Lozinka je uspješno promijenjena.', true);
                setTimeout(() => {
                    zatvoriModal();
                    ucitajKorisnike(1);
                }, 1500);
            } else {
                const greska = await odgovor.json();
                otvoriModal(`Greška, ${greska.pogreska}`, false);
                setTimeout(() => {
                    zatvoriModal();
                }, 1500);
            }
        } catch (error) {
            otvoriModal('Greška prilikom promjene lozinke.', false);
            setTimeout(() => {
                zatvoriModal();
            }, 1500);
            console.error('Greška prilikom promjene lozinke:', error);
        }
    };
}