const contactForm = document.querySelector('.contact-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const subjectInput = document.getElementById('subject');
const messageInput = document.getElementById('message');

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const recaptchaToken = grecaptcha.getResponse();
  if (!recaptchaToken) {
    alert('Por favor, complete o reCAPTCHA.');
    return;
  }

  const formData = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    subject: subjectInput.value.trim(),
    message: messageInput.value.trim(),
    'g-recaptcha-response': recaptchaToken
  };

  try {
    const response = await fetch('/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    const result = await response.json();

    if (!response.ok || result.status !== 'success') {
      alert(`Falha ao enviar mensagem: ${result.message || 'Erro desconhecido'}`);
      grecaptcha.reset();
      return;
    }

    alert('Email enviado com sucesso!');
    nameInput.value = '';
    emailInput.value = '';
    subjectInput.value = '';
    messageInput.value = '';
    grecaptcha.reset();
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro de rede ou não foi possível conectar ao servidor.');
  }
});