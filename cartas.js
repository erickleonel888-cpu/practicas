// Pon aquí las rutas de tus imágenes de Pokémon
const iconos = [
  'img/cha.png',
  'img/chi.png',
  'img/la.png',
  'img/gre.png',
  'img/um.jpg',
  'img/tot.png'
];

let cartasElegidas = [];
let intentos = 0;
let tiempo = 0;
let temporizador = null;

const tablero = document.querySelector('.tablero');
const intentosEl = document.getElementById('intentos');
const tiempoEl = document.getElementById('tiempo');
const reiniciarBtn = document.getElementById('reiniciar');

function mezclar(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function generarCartas() {
  const iconosDuplicados = mezclar([...iconos, ...iconos]);
  tablero.innerHTML = ''; 

  iconosDuplicados.forEach(icono => {
    const carta = document.createElement('div');
    carta.classList.add('carta');
    carta.dataset.value = icono; 

    carta.innerHTML = `
      <div class="carta-inner">
        <div class="carta-front"><img src="${icono}" alt="Pokémon"></div>
        <div class="carta-back"></div>
      </div>
    `;
    carta.addEventListener('click', () => voltearCarta(carta));
    tablero.appendChild(carta);
  });
}

function voltearCarta(carta) {
  if (!temporizador) iniciarTemporizador();

  if (cartasElegidas.length < 2 && !carta.classList.contains('volteada')) {
    carta.classList.add('volteada');
    cartasElegidas.push(carta);

    if (cartasElegidas.length === 2) {
      intentos++;
      intentosEl.textContent = `Intentos: ${intentos}`;
      verificarPareja();
    }
  }
}

function verificarPareja() {
  const [c1, c2] = cartasElegidas;
  if (c1.dataset.value === c2.dataset.value) {
    cartasElegidas = [];
    comprobarVictoria();
  } else {
    setTimeout(() => {
      c1.classList.remove('volteada');
      c2.classList.remove('volteada');
      cartasElegidas = [];
    }, 800);
  }
}

function comprobarVictoria() {
  const todasVolteadas = document.querySelectorAll('.carta.volteada').length;
  if (todasVolteadas === iconos.length * 2) {
    clearInterval(temporizador);
    alert(`¡Ganaste! Intentos: ${intentos}, Tiempo: ${tiempo}s`);
  }
}

function iniciarTemporizador() {
  temporizador = setInterval(() => {
    tiempo++;
    tiempoEl.textContent = `Tiempo: ${tiempo}s`;
  }, 1000);
}

reiniciarBtn.addEventListener('click', () => {
  clearInterval(temporizador);
  temporizador = null;
  intentos = 0;
  tiempo = 0;
  intentosEl.textContent = 'Intentos: 0';
  tiempoEl.textContent = 'Tiempo: 0s';
  cartasElegidas = [];
  generarCartas();
});

generarCartas();
