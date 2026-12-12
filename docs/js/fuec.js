(function (window) {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[char]);
  const pending = 'Sin dato en la demo';
  const style = `
    .fuec-sheet { box-sizing:border-box; max-width:190mm; margin:auto; padding:8mm; background:#fff; color:#111827; font:12px/1.4 Arial,sans-serif; border:1px solid #526071; }
    .fuec-sheet h3,.fuec-sheet p,.fuec-sheet dl { margin:0; }
    .fuec-sheet p { color:inherit; }
    .fuec-sheet .fuec-masthead { text-align:center; padding-bottom:10px; border-bottom:2px solid #202a37; margin-bottom:12px; }
    .fuec-sheet .fuec-masthead h3 { font-size:15px; margin:6px auto; max-width:38em; }
    .fuec-sheet .fuec-notice { font-weight:bold; border:2px solid currentColor; margin-bottom:10px; padding:5px; }
    .fuec-sheet .fuec-block { break-inside:avoid; margin:0 0 9px; }
    .fuec-sheet .fuec-block h4 { font-size:11px; margin:0; padding:4px 6px; border:1px solid #526071; }
    .fuec-sheet dl { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); border-left:1px solid #526071; }
    .fuec-sheet dl > div { border-right:1px solid #526071; border-bottom:1px solid #526071; padding:4px 6px; overflow-wrap:anywhere; }
    .fuec-sheet dt { font-size:10px; font-weight:bold; text-transform:uppercase; }
    .fuec-sheet dd { margin:2px 0 0; }
    .fuec-sheet .fuec-footnote { font-size:10px; }
    @media print {
      @page { size:A4; margin:12mm; }
      .fuec-sheet { max-width:none; padding:0; border:0; }
    }
  `;

  function snapshot(state, tripId) {
    const trip = state.trips.find(entry => entry.id === tripId);
    if (!trip) return null;
    const vehicle = state.vehicles.find(entry => entry.id === trip.vehicleId);
    const driver = state.drivers.find(entry => entry.id === trip.driverId);
    if (!vehicle || !driver) return null;
    return { trip, vehicle, driver };
  }

  function block(title, fields) {
    return '<section class="fuec-block"><h4>' + escape(title) + '</h4><dl>' +
      fields.map(([label, value]) => '<div><dt>' + escape(label) + '</dt><dd>' +
        escape(value || pending) + '</dd></div>').join('') + '</dl></section>';
  }

  function sheet({trip, vehicle, driver}) {
    const contract = trip.contract || {};
    const company = contract.company || {};
    const contact = contract.contact || {};
    return '<article class="fuec-sheet"><div class="fuec-masthead">' +
      '<p class="fuec-notice">BORRADOR DE DEMOSTRACIÓN · SIN VALIDEZ OFICIAL</p>' +
      '<h3>Formato Único de Extracto del Contrato (FUEC)</h3>' +
      '<p>Servicio Público de Transporte Terrestre Automotor Especial</p>' +
      '<p>Referencia interna del viaje ' + escape(trip.code) + ' · Fecha operativa ' + escape(trip.date) + '</p></div>' +
      block('Empresa y contrato', [
        ['Consecutivo oficial','Sin expedir'], ['Razón social',company.name], ['NIT',company.taxId],
        ['Número del contrato',contract.number], ['Contratante',contract.customer], ['NIT o cédula del contratante',contract.customerId],
        ['Objeto del contrato',contract.object], ['Convenio de colaboración',contract.agreement]
      ]) +
      block('Trayecto y vigencia contractual', [
        ['Origen',trip.origin], ['Destino',trip.destination], ['Fecha inicial del contrato',contract.startDate],
        ['Fecha de vencimiento del contrato',contract.endDate]
      ]) +
      block('Características del vehículo', [
        ['Placa',vehicle.plate], ['Clase',vehicle.type], ['Modelo',vehicle.model], ['Marca',vehicle.brand],
        ['Número interno',vehicle.fleetNumber], ['Tarjeta de operación',vehicle.operationCard]
      ]) +
      block('Datos del conductor asignado', [
        ['Nombres y apellidos',driver.name], ['Cédula',driver.documentId], ['Licencia de conducción',driver.license],
        ['Vigencia de la licencia',driver.licenseUntil]
      ]) +
      block('Responsable del contratante y firma', [
        ['Nombre del responsable',contact.name], ['Cédula',contact.documentId],
        ['Teléfono',contact.phone], ['Dirección',contact.address],
        ['Firma del gerente','Sin firma'], ['Contacto de la transportadora',company.contact]
      ]) +
      '<p class="fuec-footnote">Modelo de demostración basado en la ficha técnica de la Resolución 6652 de 2019. ' +
      'Los datos proceden del viaje de prueba. Este borrador no acredita habilitación ni ampara un servicio de transporte.</p></article>';
  }

  function exportHtml(data) {
    return '<!doctype html><html lang="es"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Borrador FUEC ' +
      escape(data.trip.code) + '</title><style>' + style +
      'body{margin:1rem;background:#fff}@media print{body{margin:0}}</style></head><body>' +
      sheet(data) + '</body></html>';
  }

  function download(data) {
    const blob = new Blob([exportHtml(data)], {type:'text/html;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'FUEC-borrador-' + data.trip.code.replace(/[^a-z0-9-]/gi,'-') + '.html';
    document.body.append(link);
    try { link.click(); }
    finally {
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    }
  }

  window.FlotipFuec = {snapshot, sheet, style, exportHtml, download};
})(window);
