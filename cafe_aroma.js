document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');
  const modal = document.getElementById('modal');
  const subscribeBtn = document.getElementById('subscribeBtn');

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showError(input, errorElement, message) {
    errorElement.textContent = message;
    input.style.borderColor = message ? 'red' : '#ccc';
  }

  nameInput.addEventListener('input', () => {
    showError(nameInput, nameError, nameInput.value.trim() === '' ? 'El nombre es obligatorio' : '');
  });

  emailInput.addEventListener('input', () => {
    if (emailInput.value.trim() === '') {
      showError(emailInput, emailError, 'El email es obligatorio');
    } else if (!validateEmail(emailInput.value)) {
      showError(emailInput, emailError, 'Formato de email inválido');
    } else {
      showError(emailInput, emailError, '');
    }
  });

  messageInput.addEventListener('input', () => {
    showError(messageInput, messageError, messageInput.value.trim() === '' ? 'El mensaje es obligatorio' : '');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (
      nameInput.value.trim() !== '' &&
      validateEmail(emailInput.value) &&
      messageInput.value.trim() !== ''
    ) {
      showModalAndConfetti();
      form.reset();
    } else {
      nameInput.dispatchEvent(new Event('input'));
      emailInput.dispatchEvent(new Event('input'));
      messageInput.dispatchEvent(new Event('input'));
    }
  });

  subscribeBtn.addEventListener('click', () => {
    showModalAndConfetti();
  });

  function showModalAndConfetti() {
    modal.style.display = 'flex';
    createConfetti();
    setTimeout(() => { modal.style.display = 'none'; }, 3000);
  }

  function createConfetti() {
    for (let i = 0; i < 30; i++) {
      const confetti = document.createElement('div');
      confetti.classList.add('confetti');
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 70%, 50%)`;
      confetti.style.width = (Math.random() * 6 + 4) + 'px';
      confetti.style.height = confetti.style.width;
      confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), 4000);
    }
  }
});
