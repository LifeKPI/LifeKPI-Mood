interface ConfettiParticle {
  color: string;
  x: number;
  y: number;
  diameter: number;
  tilt: number;
  tiltAngleIncrement: number;
  tiltAngle: number;
  particleSpeed: number;
  waveAngle: number;
}

// Оптимизированные цвета конфетти
const colors = [
  '#1677FF', // основной синий
  '#4096FF', // светло-синий
  '#BAE0FF', // очень светлый синий
  '#E6F4FF', // нежно-голубой
  '#91CAFF', // средний синий
  '#F5F5F5', // белый
];

export function createConfettiEffect() {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const context = canvas.getContext('2d')!;
  let particles: ConfettiParticle[] = [];
  let animationFrameId: number;
  
  // Оптимизация размера канваса
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Создание частицы конфетти
  function createParticle(): ConfettiParticle {
    return {
      color: colors[Math.floor(Math.random() * colors.length)],
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      diameter: Math.random() * 6 + 4, // Оптимизированный размер
      tilt: 0,
      tiltAngleIncrement: Math.random() * 0.1 + 0.05,
      tiltAngle: 0,
      particleSpeed: Math.random() * 2 + 1,
      waveAngle: 0
    };
  }

  // Инициализация конфетти
  function initConfetti() {
    particles = [];
    // Оптимизированное количество частиц в зависимости от размера экрана
    const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 20000), 150);
    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle());
    }
  }

  // Отрисовка частицы
  function drawParticle(particle: ConfettiParticle) {
    context.beginPath();
    context.lineWidth = particle.diameter;
    context.strokeStyle = particle.color;
    context.moveTo(particle.x + particle.tilt + (particle.diameter / 2), particle.y);
    context.lineTo(particle.x + particle.tilt, particle.y + particle.tilt + (particle.diameter / 2));
    context.stroke();
  }

  // Анимация конфетти
  function updateConfetti() {
    let remainingParticles = 0;
    context.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
      const particle = particles[i];
      particle.tiltAngle += particle.tiltAngleIncrement;
      particle.y += particle.particleSpeed;
      particle.tilt = Math.sin(particle.tiltAngle) * 15;

      if (particle.y <= canvas.height) {
        remainingParticles++;
        drawParticle(particle);
      }
    }

    if (remainingParticles === 0) {
      stopConfetti();
    } else {
      animationFrameId = requestAnimationFrame(updateConfetti);
    }
  }

  // Запуск анимации
  function startConfetti() {
    initConfetti();
    animationFrameId = requestAnimationFrame(updateConfetti);
    
    // Автоматическая очистка через 2.5 секунды
    setTimeout(() => {
      stopConfetti();
    }, 2500);
  }

  // Остановка анимации
  function stopConfetti() {
    cancelAnimationFrame(animationFrameId);
    context.clearRect(0, 0, canvas.width, canvas.height);
    document.body.removeChild(canvas);
    window.removeEventListener('resize', resizeCanvas);
  }

  startConfetti();
} 