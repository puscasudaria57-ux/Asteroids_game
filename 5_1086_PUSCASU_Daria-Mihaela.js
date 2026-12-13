
// 1. Model

let canvas, context, W, H, fundal;

let nava = { x: 0, y: 0, unghi: 0 };
let asteroizi = [];
let rachete = [];
let taste = {};// tastele apasate in acest moment
let scor = 0, vieti = 3;
let jocPornit = false, numeJucator = '';

// culoarea asteroidului in functie de numarul de rachete necesare (1-4)
const culori = ['', 'hsl(160, 70%, 50%)', 'hsl(200, 80%, 55%)', 'hsl(280, 70%, 60%)', 'hsl(340, 85%, 60%)'];

// distanta dintre doua puncte (formula de la seminarul 7)
function distanta(x1, y1, x2, y2)
{
    return Math.sqrt((x1 - x2) * (x1 - x2) + (y1 - y2) * (y1 - y2));
}

// raza asteroidului depinde de numarul de rachete necesare
function raza(asteroid)
{
    return 15 + asteroid.rachete * 10;
}

// adauga un asteroid nou in partea de sus a canvas-ului
// se obtin viteze între - 2 și 2 si avem nevoie de valori negative pt ca: 

//     Pentru ca semnul determină direcția:
// -vx = 2 → asteroidul merge spre dreapta (in axa de coordonate in canvas dc x creste, obiectul merge spre dreapta)
// - vx = -2 → asteroidul merge spre stânga
// - vy = 2 → asteroidul merge în jos
// - vy = -2 → asteroidul merge în sus
function creareAsteroid()
{
    asteroizi.push({
        x: Math.random() * W, //asteroidul apare initial oriunde pe latimea canvasului
        y: Math.random() * 100, //asteroidul apare initial undeva în primii 100 de pixeli de sus
        vx: Math.random() * 4 - 2,// viteza aleatoare intre -2 si 2
        vy: Math.random() * 4 - 2,
        rachete: Math.floor(Math.random() * 4) + 1     // 1, 2, 3 sau 4
    });
}

// (re)porneste nivelul: nava in centru, 6 asteroizi noi, fara rachete
function pornireNivel()
{
    nava.x = W / 2;
    nava.y = H / 2;
    nava.unghi = -Math.PI / 2;// nava orientata in sus,// reprezintă - 90 de grade, adică orientarea în sus în sistemul de coordonate al canvasului
    //golesc tablourile astfel incat sa elimin toate rachetele si toti asteroizii vechi
    rachete = [];
    asteroizi = [];
    for (let i = 0; i < 6; i++) 
    {
        creareAsteroid();
    }
}

// lanseaza o racheta in directia in care este orientata nava (maxim 3)
function lansareRacheta()
{
    if (jocPornit && rachete.length < 3)//limita de 3 nu se refera la cate rachete poti lansa in total, ci la cate pot fi active simultan
    {
        rachete.push({
            x: nava.x,
            y: nava.y,
            vx: Math.cos(nava.unghi) * 8,
            vy: Math.sin(nava.unghi) * 8
        });
    }
}

// un obiect iesit din canvas pe o parte reapare pe partea opusa
function trecereMargine(obiect) {
    if (obiect.x < 0) obiect.x = W;
    if (obiect.x > W) obiect.x = 0;
    if (obiect.y < 0) obiect.y = H;
    if (obiect.y > H) obiect.y = 0;
}


// Deplasare

// sagetile misca nava, z si c o rotesc
function miscareNava()
{
    if (taste['ArrowLeft']) nava.x -= 4;
    if (taste['ArrowRight']) nava.x += 4;
    if (taste['ArrowUp']) nava.y -= 4;
    if (taste['ArrowDown']) nava.y += 4;
    if (taste['z']) nava.unghi -= 0.08;
    if (taste['c']) nava.unghi += 0.08;
    trecereMargine(nava);
}

// fiecare asteroid se deplaseaza cu viteza lui
function miscareAsteroizi()
{
    for (const a of asteroizi)
    {
        a.x += a.vx;//se aduna viteza la pozitie pt a deplasa asteroidul
        a.y += a.vy;
        trecereMargine(a);//dupa ce se aduna se verifica daca s a trecut de margine ca sa reapara in partea opusa
    }
}

// fiecare racheta se deplaseaza; daca iese din canvas, este stearsa
// (parcurgem de la final spre inceput, ca la Puzzle, pentru ca stergem elemente)
function miscareRachete()
{
    //r.x si r.y spun UNDE se afla racheta, iar r.vx și r.vy spun CAT se modifica pozitia ei la fiecare actualizare a miscarii
    for (let i = rachete.length - 1; i >= 0; i--)
    {
        const r = rachete[i];
        r.x += r.vx;
        r.y += r.vy;

        const iesita = r.x < 0 || r.x > W || r.y < 0 || r.y > H;
        if (iesita)
        {
            rachete.splice(i, 1);
        }
    }
}


// Coliziuni
// racheta cu numarul i: cauta un asteroid lovit
function lovireRacheta(i)
{
    for (let j = 0; j < asteroizi.length; j++)
    {
        const a = asteroizi[j];
        if (distanta(rachete[i].x, rachete[i].y, a.x, a.y) < raza(a))
        {
            rachete.splice(i, 1);   // racheta dispare
            a.rachete--;            // asteroidul mai are nevoie de o racheta mai putin

            if (a.rachete == 0)     // asteroidul este distrus
            {
                asteroizi.splice(j, 1);
                scor += 100;
                if (scor % 1000 == 0)   // la fiecare 1000 de puncte: o viata in plus
                {
                    vieti++;
                }
            }
            return;     // racheta a lovit deja ceva, ne oprim (ca la Puzzle)
        }
    }
}

// doi asteroizi care se ating isi schimba vitezele intre ei
function coliziuneAsteroizi()
{
    for (let i = 0; i < asteroizi.length; i++)
    {
        for (let j = i + 1; j < asteroizi.length; j++)
        {
            const a = asteroizi[i];
            const b = asteroizi[j];

            const seAting = distanta(a.x, a.y, b.x, b.y) < raza(a) + raza(b);
            // daca dupa urmatorul pas ar fi mai aproape, inseamna ca se apropie
            const seApropie = distanta(a.x + a.vx, a.y + a.vy, b.x + b.vx, b.y + b.vy) < distanta(a.x, a.y, b.x, b.y);

            if (seAting && seApropie)
            {
                const vx = a.vx, vy = a.vy;
                a.vx = b.vx;
                a.vy = b.vy;
                b.vx = vx;
                b.vy = vy;
            }
        }
    }
}

// nava atinsa de un asteroid: o viata mai putin
function coliziuneNava()
{
    for (const a of asteroizi)
    {
        if (distanta(nava.x, nava.y, a.x, a.y) < raza(a) + 15)
        {
            vieti--;
            if (vieti == 0)
            {
                sfarsitJoc();
            }
            else
            {
                pornireNivel();
            }
            return;
        }
    }
}


// Desfasurarea jocului
function startJoc()
{
    numeJucator = document.querySelector('#numeJucator').value;
    scor = 0;
    vieti = 3;
    jocPornit = true;
    pornireNivel();
}

function sfarsitJoc()
{
    jocPornit = false;
    salvareScor();
    afisareTop();
}


function actualizare()
{
    miscareNava();
    miscareAsteroizi();
    miscareRachete();

    for (let i = rachete.length - 1; i >= 0; i--)
    {
        lovireRacheta(i);
    }
    coliziuneAsteroizi();
    coliziuneNava();

    // toti asteroizii au fost distrusi: apar altii noi
    if (asteroizi.length == 0)
    {
        pornireNivel();
    }
}


// Top 5 scoruri (salvate in browser cu localStorage)
//localStorage e exact partea din Web Storage API care salveaza date în browser
// citeste lista salvata; daca nu exista inca, intoarce o lista goala
function citireTop()
{
    //localStorage.getItem('top') -> Citește informația salvată
    const text = localStorage.getItem('top');//browserul salveaza informatiile din localStorage sub formă de text (string)
    if (text == null)
    {
        return [];
    }
    return JSON.parse(text);//JSON.parse() transforma textul intr o structura de date JavaScript
}

// adauga scorul curent, sorteaza descrescator si pastreaza primele 5
function salvareScor()
{
    let top = citireTop();
    top.push({ nume: numeJucator, scor: scor });
    top.sort((a, b) => b.scor - a.scor);
    top = top.slice(0, 5);//selecteaza elementele de la indexul 0 pana la 4
    localStorage.setItem('top', JSON.stringify(top));//salveaza textul (transforma array ul js in text cu JSON.stringify) in browser sub cheia "top"
}


// 2. Afisare

// nava: un triunghi mutat cu translate si rotit cu rotate 
function desenareNava()
{
    context.save();
    context.translate(nava.x, nava.y);
    context.rotate(nava.unghi);

    context.beginPath();
    context.moveTo(20, 0);// varful navei
    context.lineTo(-12, -12);
    context.lineTo(-12, 12);
    context.closePath();
    context.fillStyle = 'white';
    context.fill();

    context.restore();
}

// asteroizii: cercuri colorate, cu numarul de rachete in mijloc
function desenareAsteroizi()
{
    for (const a of asteroizi)
    {
        context.beginPath();
        context.arc(a.x, a.y, raza(a), 0, 2 * Math.PI);//[0,360]=> se deseneaza un cerc complet
        context.fillStyle = culori[a.rachete];// se alege culoarea in fct de nr de rachete necesare pt distrugerea asteroidului
        context.fill();

        context.fillStyle = 'white';//stablieste culoarea textului
        context.fillText(a.rachete, a.x, a.y);//scrie textul la coordonatele indicate(in centrul asteroidului, a.rachete este nr ul afisat)
    }
}

// rachetele: cercuri mici portocalii
function desenareRachete()
{
    context.fillStyle = 'orange';
    for (const r of rachete)
    {
        context.beginPath();
        context.arc(r.x, r.y, 3, 0, 2 * Math.PI);
        context.fill();
    }
}

// tabelul cu cele mai bune 5 scoruri
function afisareTop()
{
    const tbody = document.querySelector('#topScoruri');
    tbody.innerHTML = '';

    const top = citireTop();

    for (let i = 0; i < top.length; i++) {
        const rand = document.createElement('tr');
        rand.innerHTML = `<td>${i + 1}</td><td>${top[i].nume}</td><td>${top[i].scor}</td>`;
        tbody.appendChild(rand);
    }
}

// apelata de 30 de ori pe secunda
function afisare()
{
    if (jocPornit)
    {
        actualizare();
    }

    context.drawImage(fundal, 0, 0, W, H);
    desenareAsteroizi();
    desenareRachete();


    if (jocPornit)
    {
        desenareNava();
    }
    else
    {
        context.fillStyle = 'white';
        context.fillText('Scrie-ți numele și apasă START', W / 2, H / 2);
    }

    document.querySelector('#scor').innerText = scor;
    document.querySelector('#vieti').innerText = vieti;
}


// 3. Event handlers

// o tasta a fost apasata
function tastaApasata(e)
{
    taste[e.key] = true;
    if (e.key == 'x') {
        lansareRacheta();
    }
}

// o tasta a fost eliberata
function tastaEliberata(e)
{
    taste[e.key] = false;
}


// 4. Initializarea
function aplicatie()
{
    canvas = document.querySelector('canvas');
    W = canvas.width; H = canvas.height;
    context = canvas.getContext('2d');

    // textul de pe canvas: scris o singura data, centrat
    context.font = 'bold 20px Tahoma';
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    document.addEventListener('keydown', tastaApasata);
    document.addEventListener('keyup', tastaEliberata);
    document.querySelector('#btnStart').addEventListener('click', startJoc);

    afisareTop();

    // desenarea porneste dupa ce s-a incarcat imaginea de fundal
    fundal = document.createElement('img');
    fundal.src = 'media/fundal.png';
    fundal.addEventListener('load', e => { setInterval(afisare, 1000 / 30); });//1000/30 = (aprox) 30 => fctia afisare() e apelata de 30 de ori pe secunda aprox
}

document.addEventListener('DOMContentLoaded', aplicatie);