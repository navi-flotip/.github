(function () {
  'use strict';

  const demo = window.FlotipDemo;
  const model = window.FlotipModel;
  const monitor = window.FlotipMonitor;
  const select = selector => document.querySelector(selector);
  const advance = select('#horacio-advance');
  const panel = select('#horacio-reset');
  const update = select('#horacio-update');

  function render() {
    const view = monitor.snapshot(demo.state, model);
    const { trip, driver, progress, position, status, incidents } = view;
    select('#horacio-map-marker').setAttribute('transform', 'translate(' + position.join(' ') + ')');
    select('#horacio-route-progress').setAttribute('d', view.path);
    select('#horacio-map-marker text').textContent = driver.name;
    select('.people-map-head h3').textContent = 'El recorrido de ' + driver.name;
    select('.driver-avatar').textContent = driver.name.slice(0, 1);
    select('.driver-summary strong').textContent = driver.name + ' · Conductor de ejemplo';
    select('#horacio-place').textContent = trip.code + ' · ' + trip.origin + ' → ' + trip.destination;
    select('#horacio-trip-state').textContent = status;
    select('#horacio-marker-label').textContent = status;
    const latest = incidents.at(-1);
    update.textContent = progress.checkpoint + ' · ' + progress.percent + '% · '
      + view.queue + ' puntos en cola · ' + incidents.length + ' novedades'
      + (latest ? ' · Última: ' + latest.description : '');
    advance.textContent = model.active(trip) ? 'Simular avance' : 'Iniciar simulación';
    advance.disabled = !view.canAdvance;
    panel.textContent = 'Abrir viaje en el panel';
    select('#horacio-map-title').textContent = 'Ruta ilustrativa · ' + trip.code;
  }

  advance.addEventListener('click', () => {
    const { trip } = monitor.snapshot(demo.state, model);
    try {
      demo.dispatch(model.active(trip) ? 'point' : 'start',
        { tripId: trip.id, identity: 'Sí', basis: 'Sí', permission: 'Sí' },
        { role: 'driver', driverId: trip.driverId });
    } catch (error) {
      update.textContent = error.message;
    }
  });

  panel.addEventListener('click', () => {
    const href = select('[data-panel-link]').getAttribute('href');
    location.href = href + '?module=viajes&role=supervisor';
  });

  demo.subscribe(render);
  render();
})();
