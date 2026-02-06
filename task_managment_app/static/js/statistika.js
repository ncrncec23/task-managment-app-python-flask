async function prikaziStatistikuZadaci(datum) {
    const postavke = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    }
    try {
        const odgovor = await fetch(`/api/statistika/zadaci?datum=${datum}`, postavke);
        if (odgovor.ok) {
            const podaci = await odgovor.json();
            const statistikaDiv = document.getElementById('statistika-podaci');
            statistikaDiv.innerHTML += `
                <div class="card shadow-sm text-center" style="max-width: 400px;">
                    <div class="card-header bg-primary text-white">
                        <h4>Statistika za ${formatirajDatum(datum)}</h4>
                    </div>
                    <div class="card-body">
                        <p class="mb-2"><strong>Ukupno zadataka:</strong> <span class="badge bg-secondary">${podaci.ukupno_zadataka}</span></p>
                        <p class="mb-2"><strong>Završeni zadaci:</strong> <span class="badge bg-success">${podaci.zavrseni_zadaci}</span></p>
                        <p class="mb-2"><strong>Nezavršeni zadaci:</strong> <span class="badge bg-danger">${podaci.nezavrseni_zadaci}</span></p>
                        <p class="mb-2"><strong>Postotak završenih:</strong> 
                            <span class="badge ${podaci.postotak_zavrsenih >= 75 ? 'bg-success' : podaci.postotak_zavrsenih >= 50 ? 'bg-warning' : 'bg-danger'}">
                                ${podaci.postotak_zavrsenih}%
                            </span>
                        </p>
                        <div class="progress mt-3" style="height: 20px;">
                            <div class="progress-bar ${podaci.postotak_zavrsenih >= 75 ? 'bg-success' : podaci.postotak_zavrsenih >= 50 ? 'bg-warning' : 'bg-danger'}" 
                                role="progressbar" style="width: ${podaci.postotak_zavrsenih}%;" aria-valuenow="${podaci.postotak_zavrsenih}" aria-valuemin="0" aria-valuemax="100">
                                ${podaci.postotak_zavrsenih}%
                            </div>
                        </div>
                    </div>
                </div>
                `;
            statistikaDiv.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        else {
            const greska = await odgovor.text();
            console.error('Greška u odgovoru servera:', greska);
        }
    } catch (error) {
        console.error('Greška prilikom dohvaćanja statistike:', error);
    }
}

async function prikaziStatistikuPoKategoriji(datum) {
    const postavke = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    }

    try {
        const odgovor = await fetch(`/api/statistika/kategorije?datum=${datum}`, postavke);
        if (odgovor.ok) {
            const podaci = await odgovor.json();
            const statistikaDiv = document.getElementById('statistika-podaci');
            statistikaDiv.innerHTML += `
               <div class="card shadow-sm text-center" style="max-width: 400px;">
                    <div class="card-header bg-primary text-white">
                        <h4>Broj zadataka po kategoriji za ${formatirajDatum(datum)}</h4>
                    </div>
                    <div class="card-body">
                        ${podaci.kategorije.map(kategorija => `
                            <p class="mb-2"><strong>${kategorija.naziv_kategorije}:</strong> <span class="badge bg-info">${kategorija.broj_zadataka}</span></p>
                        `).join('')}
                    </div>
                </div>
                `;
        }
    } catch (error) {
        console.error('Greška prilikom dohvaćanja statistike po kategoriji:', error);
    }
}

async function prikaziStatistike(datum) {
    const statistikaDiv = document.getElementById('statistika-podaci');
    statistikaDiv.innerHTML = '';
    await Promise.all([
        prikaziStatistikuZadaci(datum),
        prikaziStatistikuPoKategoriji(datum)
    ]);
}