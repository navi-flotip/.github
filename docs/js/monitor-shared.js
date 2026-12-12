(function (window) {
  'use strict';

  function snapshot(state, model) {
    const trip = state.trips.find(entry => entry.id === state.selectedTrip) || state.trips[0];
    const session = model.latestSession(trip);
    const driver = state.drivers.find(entry => entry.id === trip.driverId);
    const progress = model.routeProgress(trip);
    return {
      trip,
      driver,
      progress,
      position: model.route[progress.index],
      path: model.route.slice(0, progress.index + 1)
        .map(([x, y], index) => (index ? 'L' : 'M') + x + ' ' + y).join(' '),
      status: model.sessionState(state, trip),
      queue: session?.queue.length || 0,
      incidents: state.incidents.filter(entry => entry.tripId === trip.id),
      canAdvance: ['Asignado','Despachado'].includes(trip.status) ||
        (model.active(trip) && progress.index < model.route.length - 1)
    };
  }

  window.FlotipMonitor = { snapshot };
})(window);
