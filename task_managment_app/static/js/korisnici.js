window.addEventListener('DOMContentLoaded', () => {
    ucitajKorisnike(1);
});

async function ucitajKorisnike(str) {
    const container = document.getElementById('ispisiSveKorisnike');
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

function urediKorisnika(id) {
    // Implementacija funkcionalnosti za uređivanje korisnika
    console.log(`Uredi korisnika s ID: ${id}`);
}

function obrisiKorisnika(id) {

    // Implementacija funkcionalnosti za brisanje korisnika
    console.log(`Obriši korisnika s ID: ${id}`);
}

function novaLozinka(id) {
    // Implementacija funkcionalnosti za postavljanje nove lozinke korisnika
    console.log(`Postavi novu lozinku za korisnika s ID: ${id}`);
}  