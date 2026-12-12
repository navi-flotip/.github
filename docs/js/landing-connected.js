(function(){'use strict';function connect(){const D=window.FlotipDemo,M=window.FlotipModel;if(!D||!M)return;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),short=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',notation:'compact',maximumFractionDigits:1}).format(n);function trip(){return D.state.trips.find(t=>t.id===D.state.selectedTrip)||D.state.trips[0]}views.operacion.html=()=>{const s=D.state,t=trip(),v=s.vehicles.find(v=>v.id===t.vehicleId),d=s.drivers.find(d=>d.id===t.driverId);return `<div class="miniMetrics">${metric('VEHÍCULOS',s.vehicles.length,'Registros de la demo')}${metric('PEDIDOS',t.orders.length,'Del viaje seleccionado')}${metric('ESTADO',esc(t.status),'Mismo viaje del panel')}</div><div class="miniRoute"><div class="routeHeader"><strong>${esc(t.code+' / '+d.name)}</strong><span class="routeState">${esc(M.sessionState(s,t))}</span></div><div class="routePath"><span class="routeStop"><i></i>Salida</span><span class="routeStop"><i></i>${esc(d.name)}</span><span class="routeStop"><i></i>Entrega</span></div><div class="routeFoot"><span>${esc(v.plate)}</span><span>${t.orders.length} pedidos asociados</span></div></div><a class="moduleLink" href="${document.querySelector('[data-panel-link]').getAttribute('href')}?module=viajes">Ver este viaje en el panel</a><p class="interactionHint">Los cambios del panel se reflejan en esta vista. Posiciones simuladas.</p>`};views.costos.html=()=>{const s=D.state,t=trip(),n=M.totals(s,t.vehicleId);return `<div class="miniMetrics">${metric('INGRESOS',esc(short(n.income)),'Facturas de la demo')}${metric('COSTOS',esc(short(n.cost)),'Registros asociados')}${metric('RESULTADO',esc(short(n.profit)),'Del mismo vehículo')}</div><div class="costChart">${Object.entries(n.costs).map(([k,v])=>`<div><div class="costRow"><span>${esc(k)}</span><span>${esc(short(v))}</span></div><div class="costBar"><i style="width:${n.cost?v/n.cost*100:0}%"></i></div></div>`).join('')}</div><p class="interactionHint">Datos conectados con el panel; la calculadora inferior sigue siendo un escenario independiente.</p>`};views.cuidado.html=()=>{const s=D.state,list=s.maintenances.filter(m=>m.vehicleId===trip().vehicleId);return `<div class="miniMetrics">${metric('PROGRAMADOS',list.filter(x=>x.status==='Programado').length,'Mismo vehículo')}${metric('EJECUTADOS',list.filter(x=>x.status==='Ejecutado').length,'Registros de la demo')}${metric('CONTROL','km','Y fecha')}</div>${list.length?list.slice(-3).map(m=>`<div class="careItem"><div>${esc(m.description)}<small>${esc(m.dueDate)}</small></div><b>${esc(m.status)}</b></div>`).join(''):'<p class="interactionHint">Programa un mantenimiento desde el panel para verlo aquí.</p>'}`};function refresh(){const key=document.querySelector('[data-preview][aria-selected="true"]')?.dataset.preview||'operacion';preview(key)}D.subscribe(refresh);refresh();connectCorridors(D,M)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',connect);else connect();})();

function connectCorridors(demo, model) {
  const map = document.querySelector('#corridorMap');
  const stats = document.querySelector('#corridorStats');
  const pause = document.querySelector('#pauseCorridors');
  const controls = document.querySelectorAll('[data-corridor]');
  const routes = {
    pacifico: { origin: 'Bogotá', destination: 'Buenaventura', loads: 8, alerts: 1 },
    caribe: { origin: 'Bucaramanga', destination: 'Barranquilla', loads: 5, alerts: 0 }
  };
  let selected = 'pacifico';
  let ticks = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function refreshStats() {
    const route = routes[selected];
    const matches = demo.state.trips.filter(trip =>
      trip.origin.toLocaleLowerCase('es-CO').includes(route.origin.toLocaleLowerCase('es-CO')) &&
      trip.destination.toLocaleLowerCase('es-CO').includes(route.destination.toLocaleLowerCase('es-CO')));
    const active = matches.filter(model.active);
    const loads = matches.length ? active.length : route.loads + Math.floor(ticks / 2) % 3;
    const alerts = matches.length
      ? active.filter(trip => ['Desactualizado', 'Sin conexión', 'Sin permiso', 'Sin posición'].includes(model.sessionState(demo.state, trip))).length
      : route.alerts;
    stats.innerHTML = [
      metric('EN TRÁNSITO', loads, matches.length ? 'Viajes en el panel' : 'Cargas simuladas'),
      metric('ALERTAS', alerts, 'Seguimiento'),
      metric('ESTADO', alerts ? 'Atención' : 'Operativo', route.origin + ' → ' + route.destination)
    ].join('');
    stats.dataset.status = alerts ? 'warning' : 'ok';
  }
  controls.forEach(control => {
    function select() {
      selected = control.dataset.corridor;
      controls.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.corridor === selected)));
      refreshStats();
    }
    control.addEventListener('click', select);
    if (control.namespaceURI === 'http://www.w3.org/2000/svg') {
      control.addEventListener('keydown', event => {
        if (!['Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        select();
      });
    }
  });
  function setPaused(paused) {
    if (paused) map.pauseAnimations();
    else map.unpauseAnimations();
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? 'Reanudar pulsos' : 'Pausar pulsos';
  }
  pause.addEventListener('click', () => setPaused(!map.animationsPaused()));
  reducedMotion.addEventListener('change', event => setPaused(event.matches));
  setPaused(reducedMotion.matches);
  demo.subscribe(refreshStats);
  setInterval(() => {
    if (document.hidden) return;
    ticks++;
    refreshStats();
  }, 4000);
  refreshStats();
}
