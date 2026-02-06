const kalendarIkonica = document.querySelector('.bi-calendar-date');
const datumZadaci = document.querySelector(".datum-zadaci");
const trenutniDatum = document.getElementById("trenutni");
const spremiKategorijuBtn = document.getElementById("spremiKategoriju");
const kategorijaInfo = document.getElementById("porukaInfoKategorija");
const zadatakInfo = document.getElementById("porukaInfoZadatak");
const kategorijaInput = document.getElementById("kategorija");
const dodajZadatakBtn = document.getElementById("spremiZadatak");
const kategorijaZadatka = document.getElementById("kategorijaZadatka");
const datalistKategorije = document.getElementById("kategorijeZadataka");
const danasBtn = document.getElementById("dajDanas");

const kategorijaDatalistUredi = document.getElementById('urediKategorijeZadataka');

function utcULokalno(utc) {
    const d = new Date(utc);
    return d.toLocaleString("hr-HR", { dateStyle: "short", timeStyle: "short" });
}

function dodajStil(element, tekst, greska) {
    element.textContent = tekst;
    element.classList.add("treperi");

    element.style.borderRadius = "1rem";
    element.style.padding = "0.5rem 1rem";
    element.style.color = "white";
    element.style.textAlign = "center";
    element.style.marginBottom = "1.5rem";

    if (greska) {
        element.style.backgroundColor = "rgba(255, 0, 0, 0.39)";
        element.style.border = "2px solid red";
    } else {
        element.style.backgroundColor = "rgba(0, 128, 0, 0.39)";
        element.style.border = "2px solid green";
    }

    void element.offsetHeight;
}

function ukloniStil(element) {
    element.classList.remove("treperi");
    element.style.backgroundColor = "";
    element.style.border = "";
    element.style.borderRadius = "";
    element.style.padding = "";
    element.style.color = "";
    element.style.textAlign = "";
    element.style.marginBottom = "";
    element.textContent = "";
}

function zatvoriOtvoreniModal() {
    const otvoreniModal = document.querySelector(".modal.show");
    if (!otvoreniModal) return;

    const modalInstance = bootstrap.Modal.getInstance(otvoreniModal);
    if (modalInstance) {
        modalInstance.hide();
    }
}

function dodajInformaciju(tekst, greska = false, zadatak = true) {
    const element = zadatak ? zadatakInfo : kategorijaInfo;
    const input = zadatak ? document.getElementById("zadatak") : kategorijaInput;

    dodajStil(element, tekst, greska);

    setTimeout(() => {
        ukloniStil(element);
        if (input) input.value = "";
        zatvoriOtvoreniModal();
    }, 2000);
}

function provjeriUndefinedVrijednost(vrijednost) {
    return (vrijednost === undefined) ? null : vrijednost;
}

document.getElementById("prikaziOdradene").addEventListener("change", async (event) => {
    const prikaziOdradene = event.target.checked;
    if (prikaziOdradene) {
        await ucitajZadatke(datumZadaci.value, null, true);
    } else {
        if (document.getElementById("pretrazivanjeZadataka").value.length >= 3) {
            const filter = document.getElementById("pretrazivanjeZadataka").value.toLowerCase();
            await ucitajZadatke(datumZadaci.value, filter);
        } else {
            await ucitajZadatke(datumZadaci.value);
        }
    }
});

document.getElementById("pretrazivanjeZadataka").addEventListener("keyup", () => {
    const filter = document.getElementById("pretrazivanjeZadataka").value.toLowerCase();
    if (filter.length < 3) {
        if (document.getElementById("prikaziOdradene").checked) {
            ucitajZadatke(datumZadaci.value, null, true);
        } else {
            ucitajZadatke(datumZadaci.value);
        }
        return;
    }
    ucitajZadatke(datumZadaci.value, filter);
});

async function oznaciKaoOdradeno(idZadatka, odraden, checkboxElement) {
    const postavke = {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "credentials": "same-origin",
        },
        body: JSON.stringify({ odraden }),
    };

    try {
        const odgovor = await fetch(`/api/zadaci/${idZadatka}/odradi`, postavke);

        if (odgovor.status == 200) {
            checkboxElement.checked = odraden;
            ucitajZadatke(datumZadaci.value);
        } else {
            const data = await odgovor.json();
            checkboxElement.checked = !odraden;
            otvoriModal(data.pogreska, true);
            setTimeout(zatvoriModal, 1500);
        }
    } catch (err) {
        checkboxElement.checked = !odraden;
        otvoriModal("Greška u komunikaciji sa serverom.", true);
        setTimeout(zatvoriModal, 1500);
        console.error(err);
    }
}

let mapaKategorija = {};
let mapaKategorijaUredi = {};

kategorijaZadatka.addEventListener("keyup", async () => {
    const nazivKategorije = kategorijaZadatka.value.trim();
    if (nazivKategorije.length < 2) {
        datalistKategorije.innerHTML = "";
        return;
    } else {
        const odgovor = await fetch(`/api/kategorije?naziv=${encodeURIComponent(nazivKategorije)}`);
        if (!odgovor.ok) { return; }

        const data = await odgovor.json();
        datalistKategorije.innerHTML = "";
        data.kategorije.forEach(kat => {
            const option = document.createElement("option");
            option.value = kat.naziv_kategorije;
            option.textContent = kat.naziv_kategorije;
            datalistKategorije.appendChild(option);
            mapaKategorija[kat.naziv_kategorije] = kat.idKategorija;
        });
    }
});

document.getElementById('urediKategorijaZadatka').addEventListener("keyup", async () => {
    const nazivKategorije = document.getElementById('urediKategorijaZadatka').value.trim();
    if (nazivKategorije.length < 2) {
        kategorijaDatalistUredi.innerHTML = "";
        return;
    } else {
        const odgovor = await fetch(`/api/kategorije?naziv=${encodeURIComponent(nazivKategorije)}`);
        if (!odgovor.ok) { return; }
        const data = await odgovor.json();
        kategorijaDatalistUredi.innerHTML = "";
        data.kategorije.forEach(kat => {
            const option = document.createElement("option");
            option.value = kat.naziv_kategorije;
            option.textContent = kat.naziv_kategorije;
            kategorijaDatalistUredi.appendChild(option);
            mapaKategorijaUredi[kat.naziv_kategorije] = kat.idKategorija;
        });
    };
});

document.getElementById("spremiIzmjeneZadatka").addEventListener("click", async () => {
    const nazivInputUredi = document.getElementById('urediZadatakNaziv').value.trim();
    const kategorijaInputUredi = document.getElementById('urediKategorijaZadatka').value.trim();
    const idKategorija = provjeriUndefinedVrijednost(mapaKategorijaUredi[kategorijaInputUredi]);

    if (idKategorija === null) {
        otvoriModal("Odabrana kategorija ne postoji. Molimo odaberite postojeću kategoriju ili dodajte novu.", false);
        setTimeout(zatvoriModal, 2000);
        return;
    }

    if (nazivInputUredi === "") {
        otvoriModal("Naziv zadatka ne smije biti prazan!", false);
        setTimeout(zatvoriModal, 2000);
        return;
    }

    const postavke = {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "credentials": "same-origin",
        },
        body: JSON.stringify({ idZadatak: trenutnoUredjivanZadatak, naziv_zadatka: nazivInputUredi, idKategorija: idKategorija }),
    }

    const odgovor = await fetch("/api/zadaci", postavke);

    if (odgovor.status === 200) {
        otvoriModal("Zadatak je uspješno uređen!", true);
        setTimeout(() => {
            zatvoriModal()
            zatvoriUrediZadatakModal();
        }, 2000);
        await ucitajZadatke(datumZadaci.value);
    } else {
        const data = await odgovor.json();
        otvoriModal(data.pogreska, false);
        setTimeout(() => {
            zatvoriModal()
            zatvoriUrediZadatakModal();
        }, 2000);
    }
});

function dodajZadatkeUDOM(zadaci) {
    const canvasZadaci = document.querySelector(".canvas-zadaci");
    const rijesenostElement = document.getElementById("rijesenost");
    const ukupnoZadataka = zadaci.length;
    let sumaOdradenih = 0;
    canvasZadaci.innerHTML = "";
    zadaci.forEach(zadatak => {
        const isChecked = Boolean(zadatak.odraden) ? "checked" : "";
        if (zadatak.odraden) sumaOdradenih += 1;
        canvasZadaci.innerHTML += `<div class="d-flex justify-content-between align-items-center gap-5 px-5 zadatak-stavka">
        <div class="d-flex justify-content-between gap-5 align-items-center" data-id-zadatka="${zadatak.idZadatak}" 
             data-id-kategorije="${zadatak.idKategorija}">
            <input type="checkbox" ${isChecked} onchange="oznaciKaoOdradeno(${zadatak.idZadatak}, this.checked, this)">
            <p class="px-5 naziv-zad">${zadatak.naziv_zadatka}</p>
            <p class="naziv-kat">${zadatak.naziv_kategorije}</p>
            <i class="bi bi-trash3-fill obrisiZadatak"></i>
            <i class="bi bi-pen-fill urediZadatak"></i>
        </div>
        <div>
            <p>${utcULokalno(zadatak.update_time)}</p>
        </div>
    </div>`
    });
    rijesenostElement.textContent = `${sumaOdradenih}/${ukupnoZadataka}`;
}

async function ucitajZadatke(datum, filter = null, prikaziOdradene = null, stranica = 1) {
    const postavke = { method: "GET", headers: { "Content-Type": "application/json", "credentials": "same-origin", } }
    let url = `/api/zadaci?datum=${encodeURIComponent(datum)}`;
    if (filter) {
        url += `&filter=${encodeURIComponent(filter)}`;
    }
    if (prikaziOdradene || document.getElementById("prikaziOdradene").checked) {
        url += `&prikaziOdradene=true`;
    }
    url += `&page=${stranica}`;
    const odgovor = await fetch(url, postavke);
    if (odgovor.ok) {
        const data = await odgovor.json();
        console.log(data)
        dodajZadatkeUDOM(data.zadaci);
        if (data.totalPages > 0) {
            prikaziStranicanje(data.page, data.totalPages);
        }
    } else {
        console.error("Greška pri učitavanju zadataka.");
    }
}

dodajZadatakBtn.addEventListener("click", async () => {
    const nazivZadatka = document.getElementById("zadatak").value.trim();
    const nazivKategorije = kategorijaZadatka.value.trim();

    const idKategorija = provjeriUndefinedVrijednost(mapaKategorija[nazivKategorije]);

    if (idKategorija === null) {
        dodajInformaciju("Odabrana kategorija ne postoji. Molimo odaberite postojeću kategoriju ili dodajte novu.", true);
        document.getElementById("zadatak").value = "";
        kategorijaZadatka.value = "";
        return;
    }

    if (nazivZadatka === "") {
        dodajInformaciju("Naziv zadatka ne smije biti prazan!", true);
        document.getElementById("zadatak").value = "";
        kategorijaZadatka.value = "";
        return;
    }

    const postavke = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "credentials": "same-origin",
        },
        body: JSON.stringify({ naziv_zadatka: nazivZadatka, idKategorija: idKategorija }),
    }

    const odgovor = await fetch("/api/zadaci", postavke);

    if (odgovor.status === 201) {
        dodajInformaciju("Zadatak je uspješno dodan!", false);
        await ucitajZadatke(datumZadaci.value);

        const sviZadaci = document.querySelectorAll(".zadatak-stavka");
        const zadnji = sviZadaci[sviZadaci.length - 1];

        if (zadnji) {
            zadnji.classList.add("blink-added");
            setTimeout(() => {
                zadnji.classList.remove("blink-added");
            }, 1000);
        }
    } else {
        const data = await odgovor.json();
        dodajInformaciju(data.pogreska, true);
    }
    document.getElementById("zadatak").value = "";
    kategorijaZadatka.value = "";
});


spremiKategorijuBtn.addEventListener("click", async () => {
    if (kategorijaInput.value.trim() === "") {
        dodajInformaciju("Naziv kategorije ne smije biti prazan!", true, false);
        return;
    }

    const postavke = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "credentials": "same-origin",
        },
        body: JSON.stringify({ naziv_kategorije: kategorijaInput.value.trim() }),
    }

    const odgovor = await fetch("/api/kategorije", postavke);

    if (odgovor.status === 201) {
        dodajInformaciju("Kategorija je uspješno dodana!", false, false);
        kategorijaInput.value = "";
    } else if (odgovor.status === 409) {
        const data = await odgovor.json();
        dodajInformaciju(data.pogreska, true, false);
    } else {
        const data = await odgovor.json();
        dodajInformaciju(data.pogreska, true, false);
    }
});

function otvoriUrediZadatakModal(nazivZadatka, nazivKategorije) {
    const modalElement = document.getElementById('urediZadatakModal');
    const nazivInputUredi = document.getElementById('urediZadatakNaziv');
    const kategorijaInputUredi = document.getElementById('urediKategorijaZadatka');
    nazivInputUredi.value = nazivZadatka;
    kategorijaInputUredi.value = nazivKategorije;
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
}

function zatvoriUrediZadatakModal() {
    const modalElement = document.getElementById('urediZadatakModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
}

let trenutnoUredjivanZadatak = null;

document.querySelector(".canvas-zadaci").addEventListener("click", async (event) => {
    const obrisiBtn = event.target.closest(".obrisiZadatak");
    const urediBtn = event.target.closest(".urediZadatak");
    if (urediBtn) {
        const el = urediBtn.closest("[data-id-zadatka]");
        if (!el) return;
        const idZadatka = el.getAttribute("data-id-zadatka");
        const idKategorije = el.getAttribute("data-id-kategorije");
        console.log(idZadatka);
        console.log(idKategorije);
        const nazivZadatka = el.querySelector(".naziv-zad").textContent;
        const nazivKategrorije = el.querySelector(".naziv-kat").textContent;

        mapaKategorijaUredi[nazivKategrorije] = idKategorije;

        otvoriUrediZadatakModal(nazivZadatka, nazivKategrorije);
        trenutnoUredjivanZadatak = idZadatka;
        return;
    }

    if (obrisiBtn) {
        const el = obrisiBtn.closest("[data-id-zadatka]");

        if (!el) return;
        const idZadatka = el.getAttribute("data-id-zadatka");
        const postavke = {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "same-origin",
        };

        const odgovor = await fetch(`/api/zadaci?idZadatak=${idZadatka}`, postavke);

        if (odgovor.status === 204) {
            otvoriModal("Zadatak je uspješno obrisan!", true);
            setTimeout(() => {
                zatvoriModal();
            }, 1500);
            await ucitajZadatke(datumZadaci.value);
        } else {
            const data = await odgovor.json();
            otvoriModal(data.pogreska, true);
            setTimeout(() => {
                zatvoriModal();
            }, 1500);
        }
    }
});

window.addEventListener("DOMContentLoaded", async () => {
    const danas = new Date();
    trenutniDatum.textContent = formatirajDatum(danas);
    datumZadaci.value = danas.toISOString().split("T")[0];
    await ucitajZadatke(datumZadaci.value);
});

kalendarIkonica.addEventListener("click", () => {
    if (datumZadaci.showPicker) {
        datumZadaci.showPicker();
    } else {
        datumZadaci.focus();
    }
});

danasBtn.addEventListener("click", async () => {
    const danas = new Date();
    datumZadaci.value = danas.toISOString().split("T")[0];
    trenutniDatum.textContent = formatirajDatum(danas);
    await ucitajZadatke(datumZadaci.value);
});

datumZadaci.addEventListener("change", async () => {
    const odabraniDatum = new Date(datumZadaci.value);
    trenutniDatum.textContent = formatirajDatum(odabraniDatum);
    await ucitajZadatke(datumZadaci.value);
});



