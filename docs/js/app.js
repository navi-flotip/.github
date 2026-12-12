(function (window) {
  'use strict';

  const successMessages = {
    assignCargo: 'Carga asignada al manifiesto. Existencias y capacidad actualizadas.',
    releaseCargo: 'Carga devuelta a las existencias de bodega.',
    dispatch: 'Viaje despachado. El conductor puede preparar e iniciar el recorrido.',
    incident: 'Novedad de ruta registrada para revisión de operación.'
  };

  function form(action, { state, trip, model, field, vehicle, driver, dateField }) {
    switch (action) {
      case 'dispatch':
        return {
          title: 'Despachar nuevo viaje',
          description: 'Verifica el vehículo y el conductor. El seguimiento comienza cuando se confirma el inicio del viaje.',
          fields: [
            field('origin', 'Origen', 'text', 'Bogotá'),
            field('destination', 'Destino', 'text', 'Buenaventura'),
            driver, vehicle,
            field('orders', 'Pedidos separados por coma', 'text', 'P-103, P-104'),
            dateField
          ]
        };
      case 'assignCargo': {
        const trips = state.trips.filter(model.loadable);
        const stock = state.cargoStock.filter(item => model.cargoAvailable(state, item.id) > 0);
        if (!trips.length || !stock.length) throw Error('Se necesita un viaje pendiente de iniciar y mercancía disponible.');
        return {
          title: 'Asignar carga al manifiesto',
          description: 'Las unidades se reservan en bodega y se verifica la capacidad del camión en peso y volumen.',
          fields: [
            field('tripId', 'Viaje y camión', 'select', trip?.id, trips.map(entry => [
              entry.id, entry.code + ' · ' + state.vehicles.find(item => item.id === entry.vehicleId)?.plate
            ])),
            field('cargoId', 'Mercancía y bodega', 'select', stock[0].id, stock.map(item => [
              item.id, item.name + ' · ' + state.warehouses.find(warehouse => warehouse.id === item.warehouseId)?.name
                + ' · ' + model.cargoAvailable(state, item.id) + ' disponibles'
            ])),
            field('quantity', 'Unidades a asignar', 'number', 1)
          ]
        };
      }
      case 'incident':
        return {
          title: 'Reportar novedad en ruta',
          description: 'La novedad queda asociada al viaje y a su último punto de control recibido.',
          fields: [
            field('type', 'Tipo de novedad', 'select', 'Vía', model.incidentTypes.map(type => [type, type])),
            field('description', 'Descripción para revisión', 'text', ''),
            dateField
          ]
        };
      default:
        return null;
    }
  }

  window.FlotipOperationalForms = { form, successMessages };
})(window);
