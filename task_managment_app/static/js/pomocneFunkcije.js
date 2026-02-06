let modalInstance = null;

function formatirajDatum(datumStr) {
    const dateObj = new Date(datumStr);
    const dan = String(dateObj.getDate()).padStart(2, '0');
    const mjesec = String(dateObj.getMonth() + 1).padStart(2, '0');
    const godina = dateObj.getFullYear();
    return `${dan}.${mjesec}.${godina}`;
}

function otvoriModal(poruka, uspjeh) {
    const modalElement = document.getElementById('infoModal');
    const modalPoruka = document.getElementById('modalPoruka');
    const modalContent = modalElement.querySelector('.modal-content');
    modalPoruka.textContent = poruka;

    modalContent.classList.remove('uspjeh-modal', 'greska-modal');

    if (uspjeh === true) {
        modalContent.classList.add('uspjeh-modal');
    } else {
        modalContent.classList.add('greska-modal');
    }

    modalInstance = new bootstrap.Modal(modalElement);
    modalInstance.show();
}

function zatvoriModal() {
    if (modalInstance) {
        modalInstance.hide();
    }
}

function prikaziStranicenjeKorisnici(str, ukupno) {
    let stranicenjePrikaz = document.getElementById("stranicenjeKorisnici");
    html = "";
    str = parseInt(str);
    if (str > 1) {
        html = `<button class="zadaciStranicenje" onClick="ucitajKorisnike(1)">Prva <i class="bi bi-skip-backward"></i></button>`;
        html += `<button class="zadaciStranicenje" onClick="ucitajKorisnike(${str - 1})">Prethodna <i class="bi bi-skip-start-fill"></i></button>`;
    }
    html += `<button class="zadaciStranicenje" onClick="ucitajKorisnike(${str})"> ${str}/${ukupno}</button>`;
    if (str < ukupno) {
        html += `<button class="zadaciStranicenje" onClick="ucitajKorisnike(${str + 1})">Slijedeća <i class="bi bi-skip-end-fill"></i></button>`;
        html += `<button class="zadaciStranicenje" onClick="ucitajKorisnike(${ukupno})">Zadnja <i class="bi bi-skip-forward"></i></button>`;
    }
    stranicenjePrikaz.innerHTML = html;
}

function prikaziStranicanje(str, ukupno) {
    let stranicenjePrikaz = document.getElementById("stranicenje");
    html = "";
    str = parseInt(str);
    if (str > 1) {
        html = `<button class="zadaciStranicenje" onClick="ucitajZadatke('${datumZadaci.value}', null, null, 1)">Prva <i class="bi bi-skip-backward"></i></button>`;
        html += `<button class="zadaciStranicenje" onClick="ucitajZadatke('${datumZadaci.value}', null, null, ${str - 1})">Prethodna <i class="bi bi-skip-start-fill"></i></button>`;
    }
    html += `<button class="zadaciStranicenje" onClick="ucitajZadatke('${datumZadaci.value}', null, null, ${str})"> ${str}/${ukupno}</button>`;
    if (str < ukupno) {
        html += `<button class="zadaciStranicenje" onClick="ucitajZadatke('${datumZadaci.value}', null, null, ${str + 1})">Slijedeća <i class="bi bi-skip-end-fill"></i></button>`;
        html += `<button class="zadaciStranicenje" onClick="ucitajZadatke('${datumZadaci.value}', null, null, ${ukupno})">Zadnja <i class="bi bi-skip-forward"></i></button>`;
    }
    stranicenjePrikaz.innerHTML = html;
}

document.getElementById("gumbOdjava").addEventListener("click", async function (event) {
    event.preventDefault();

    const odgovor = await fetch('/auth/odjava', {
        method: 'POST',
        credentials: 'same-origin',
    });

    if (odgovor.ok) {
        otvoriModal("Uspješno ste se odjavili.", true);
        setTimeout(() => {
            zatvoriModal();
            window.location.href = '/';
        }, 1500);
    } else {
        otvoriModal("Došlo je do pogreške prilikom odjave. Pokušajte ponovno.", false);
        setTimeout(() => {
            zatvoriModal();
        }, 1500);
    }
});
