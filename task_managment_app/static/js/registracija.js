const registracijskaForma = document.getElementById("registracija");
const pokaziLozinkuCheckbox = document.getElementById("pokazi_lozinku");

pokaziLozinkuCheckbox.addEventListener("click", () => {
    const lozinkaInput = document.getElementById("lozinka");
    if (lozinkaInput.type === "password") {
        lozinkaInput.type = "text";
        pokaziLozinkuCheckbox.classList.remove("bi-eye-slash");
        pokaziLozinkuCheckbox.classList.add("bi-eye");
    }
    else {
        lozinkaInput.type = "password";
        pokaziLozinkuCheckbox.classList.remove("bi-eye");
        pokaziLozinkuCheckbox.classList.add("bi-eye-slash");
    }
});

registracijskaForma.addEventListener("submit", async (e) => {
    e.preventDefault();

    const ime = document.getElementById("ime").value;
    const prezime = document.getElementById("prezime").value;
    const email = document.getElementById("email").value;
    const korisnicko_ime = document.getElementById("korisnicko_ime").value;
    const lozinka = document.getElementById("lozinka").value;

    if (email === "" || korisnicko_ime === "" || lozinka === "") {
        otvoriModal("Molimo ispunite sva polja prije registracije.", false);
        setTimeout(() => {
            zatvoriModal();
        }, 2500);
        return;
    }

    const odgovor = await fetch("/auth/registracija", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ ime, prezime, email, korisnicko_ime, lozinka }),
    });

    if (odgovor.status == 201) {
        otvoriModal('Uspješna registracija! Možete se prijaviti.', true);
        setTimeout(() => {
            zatvoriModal();
            window.location.href = '/auth/prijava';
        }, 2000);
    } else {
        const greska = await odgovor.json();
        otvoriModal(`Greška, ${greska.pogreska}`, false);
        setTimeout(() => {
            zatvoriModal();
        }, 2500);
    }
});