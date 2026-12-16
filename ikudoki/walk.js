(() => {
  const hours = [...document.querySelectorAll('.hour')];
  const weather = document.querySelector('.weather');
  const button = document.querySelector('.start button');
  const demo = document.getElementById('demo');
  const symbols = document.querySelectorAll('article svg');
  const labels = demo.dataset;
  const actions = [button.textContent, labels.save, labels.reset];
  let selected = 0;
  let step = 0;
  const time = () => hours[selected].firstChild.textContent.trim();
  function forecast() {
    weather.querySelector('small').textContent = time() + ' · ' + labels.forecast;
    const sky = selected < 3 ? labels.sunny : labels.cloudy;
    const chance = [10, 10, 20, 30, 30][selected];
    weather.querySelector('span').textContent = sky + ' · ' + labels.rain + ' ' + chance + '%';
  }
  forecast();
  hours.forEach((hour, index) => {
    hour.addEventListener('click', () => {
      selected = index;
      hours.forEach(item => item.setAttribute('aria-pressed', String(hour === item)));
      weather.querySelector('svg').replaceWith(hour.querySelector('svg').cloneNode(true));
      weather.querySelector('strong').textContent = hour.lastChild.textContent.trim();
      forecast();
    });
  });
  button.addEventListener('click', () => {
    step = (step + 1) % 3;
    hours.forEach(hour => (hour.disabled = step !== 0));
    button.textContent = actions[step];
    demo.replaceChildren();
    if (step === 1) {
      demo.append(symbols[1].cloneNode(true), [time(), labels.walk, labels.duration, '450 m'].join(' · '));
    } else if (step === 2) {
      demo.append(symbols[0].cloneNode(true), labels.welcome);
    }
  });
})();
