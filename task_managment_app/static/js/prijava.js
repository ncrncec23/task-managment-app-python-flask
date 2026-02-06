const prijavaForm = document.getElementById('prijava');
const pokaziLozinkuCheckbox = document.getElementById('pokazi_lozinku');

pokaziLozinkuCheckbox.addEventListener('click', () => {
    const lozinkaInput = document.getElementById('lozinka');
    if (lozinkaInput.type === 'password') {
        lozinkaInput.type = 'text';
        pokaziLozinkuCheckbox.classList.remove('bi-eye-slash');
        pokaziLozinkuCheckbox.classList.add('bi-eye');
    } else {
        lozinkaInput.type = 'password';
        pokaziLozinkuCheckbox.classList.remove('bi-eye');
        pokaziLozinkuCheckbox.classList.add('bi-eye-slash');
    }
})

prijavaForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const korisnicko_ime = document.getElementById('korisnicko_ime').value;
    const lozinka = document.getElementById('lozinka').value;

    if (korisnicko_ime === '' || lozinka === '') {
        otvoriModal("Molimo ispunite sva polja prije prijave.", false);
        setTimeout(() => {
            zatvoriModal();
        }, 2500)
        return;
    }

    const odgovor = await fetch('/auth/prijava', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ korisnicko_ime, lozinka }),
    });

    if (odgovor.status == 200) {
        const odgovorData = await odgovor.json();
        console.log(odgovorData);
        otvoriModal('Uspješna prijava!', true);
        setTimeout(() => {
            zatvoriModal();
            window.location.href = '/';
        }, 2000);
    } else {
        const greska = await odgovor.json();
        otvoriModal(`Greška, ${greska.pogreska}`, false);
        setTimeout(() => {
            zatvoriModal();
        }, 2500);
    }
})