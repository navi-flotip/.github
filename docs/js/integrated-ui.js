'use strict';
const M=window.FlotipModel,D=window.FlotipDemo,forms=window.FlotipOperationalForms,trace=window.FlotipTrace,F=window.FlotipFuec,$=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),COP=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(n),N=n=>new Intl.NumberFormat('es-CO',{maximumFractionDigits:2}).format(n);
const navs=[['overview','Resumen'],['trips','Viajes y pedidos'],['driver','Vista del conductor'],['tracking','Monitoreo'],['vehicles','Vehículos'],['inventory','Inventario'],['maintenance','Mantenimiento / CAPES'],['drivers','Conductores'],['commercial','Comercial y soportes'],['reports','Rentabilidad y reportes'],['catalogs','Catálogos'],['audit','Auditoría'],['requirements','RF-01 a RF-44']];
let fuecTripId=null;
let role='admin',driverId='d1',page='overview',formAction=null,formPayload={},filters={from:'',to:'',vehicleId:'',driverId:''},chosenVehicle='v1',reportId='27',catalogType='item';
const S=()=>D.state,ctx=()=>({role,driverId}),V=id=>S().vehicles.find(v=>v.id===id),P=id=>S().drivers.find(d=>d.id===id),name=(list,id,key='name')=>E(list.find(x=>x.id===id)?.[key]||'Sin referencia'),can=a=>M.allowed(role,a),btn=(a,label,p={})=>can(a)?`<button type="button" data-action="${a}"${traceAttributes(trace.actions[a])} data-payload="${E(JSON.stringify(p))}">${E(label)}</button>`:'',link=(view,text)=>`<button type="button" data-view="${view}"${traceAttributes(trace.views[view])}>${E(text)}</button>`;
function allowedViews(){if(role==='driver')return ['driver','requirements'];if(role==='accountant')return ['overview','commercial','reports','requirements'];if(role==='auditor')return ['audit','requirements'];if(role==='supervisor')return ['overview','trips','tracking','vehicles','inventory','maintenance','drivers','requirements'];return navs.map(n=>n[0])}
function trips(){return M.matchingTrips(S(),role,driverId)}function current(){return trips().find(t=>t.id===S().selectedTrip)||trips()[0]||null}
function head(title,sub,actions=''){return `<div class="pageHead"><div><span class="eyebrow">OPERACIÓN CONECTADA · DEMOSTRACIÓN</span><h1>${E(title)}</h1><p>${E(sub)}</p></div><div class="headActions">${actions}</div></div>`}
function panel(title,html){return `<section class="panel connected-panel"><h2>${E(title)}</h2>${html}</section>`}
function empty(message){return `<p class="empty">${E(message)}</p>`}function badge(s){
  const tones={'Despachado':'ok','Bloqueado':'danger','En viaje':'ok','Reciente':'ok','Activo':'ok','Sin permiso':'danger','Sin posición':'danger','Sin conexión':'warning','Operativo':'ok','Cerrado':'ok','Entregado':'ok','Preparando':'warning','Desactualizado':'warning','Sin señal':'danger','Cancelado':'danger','Permiso revocado':'danger'};
  return `<span class="status" data-tone="${tones[s]||''}">${E(s)}</span>`;
}function metric(label,value){return `<div class="metric"><span>${E(label)}</span><strong>${E(value)}</strong></div>`}
function table(headers,rows){return rows.length?`<div class="tableWrap"><table><thead><tr>${headers.map(h=>`<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(c=>`<tr>${c.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:empty('Sin registros para esta selección.')}
function tripSelect(){const t=current();return `<label class="trip-picker">Viaje seleccionado<select id="selectedTrip">${trips().map(x=>`<option value="${x.id}" ${t?.id===x.id?'selected':''}>${E(x.code+' · '+P(x.driverId)?.name+' · '+x.status)}</option>`).join('')}</select></label>`}
function summary(t){if(!t)return empty('Crea y asigna un viaje para comenzar.');return `<div class="trip-summary"><h2>${E(t.code)} ${badge(t.status)}</h2><p><strong>${E(t.origin)}</strong> — ${E(t.destination)}</p><div class="trackDetails"><div><small>Conductor</small>${E(P(t.driverId)?.name)}</div><div><small>Vehículo</small>${E(V(t.vehicleId)?.plate)}</div><div><small>Fecha operativa</small>${E(t.date)}</div><div><small>Pedidos</small>${E(t.orders.map(x=>x.id).join(', '))}</div><div><small>Progreso recibido</small>${M.routeProgress(t).percent}% · ${E(M.routeProgress(t).checkpoint)}</div></div></div>`}
function guide(){const t=current(),q=S().quotes.find(x=>x.tripId===t?.id),rem=S().remissions.find(x=>x.tripId===t?.id),inv=S().invoices.find(x=>x.tripId===t?.id);const steps=[['Viaje asignado',!!t,'trips'],['Inicio desde conductor',!!t?.started,'driver'],['Consumos registrados',S().fuel.some(x=>x.tripId===t?.id)||S().movements.some(x=>x.tripId===t?.id),'inventory'],['Cotización aceptada',q?.status==='Aceptada','commercial'],['Remisión generada',!!rem,'commercial'],['Factura y rentabilidad',!!inv,'reports']];return panel('Un recorrido, los mismos registros',`<p>Selecciona un viaje y recórrelo desde la asignación hasta su resultado. Los cambios se reflejan en los módulos relacionados.</p>${tripSelect()}<div class="journey-steps">${steps.map(([title,done,v])=>`<button data-view="${v}" ${allowedViews().includes(v)?'':'disabled'}><span>${done?'✓':'○'}</span>${E(title)}</button>`).join('')}</div>`)}
function loadUnits(load){return N(load.kg/1000)+' t · '+N(load.litres/1000)+' m³'}
function manifestPanel(t){
  if(!t)return '';
  const manifest=M.manifestFor(S(),t.id),v=V(t.vehicleId),load=M.cargoLoad(manifest);
  const controls=M.loadable(t)?btn('assignCargo','Asignar carga',{tripId:t.id})+' '+btn('end','Cancelar despacho',{tripId:t.id,status:'Cancelado'}):'';
  return panel('Manifiesto de carga',`<p>${E(manifest?.id||'Sin manifiesto')} · ${E(v.plate)} · ${E(loadUnits(load))} de ${E(loadUnits({kg:v.capacityKg,litres:v.capacityLitres}))}</p><div class="headActions">${controls}</div>`+
    table(['Mercancía','Bodega','Unidades','Carga','Acciones'],(manifest?.lines||[]).map(line=>[
      name(S().cargoStock,line.cargoId),name(S().warehouses,line.warehouseId),N(line.quantity),
      E(loadUnits({kg:line.kg*line.quantity,litres:line.litres*line.quantity})),
      M.loadable(t)?btn('releaseCargo','Liberar línea',{tripId:t.id,cargoId:line.cargoId}):''
    ])));
}
function operationsMetrics(){
  const s=S();
  const reserved=s.manifests.filter(m=>s.trips.some(t=>t.id===m.tripId&&M.loadable(t)));
  return '<div class="metrics">'+
    metric('Mercancía disponible',N(s.cargoStock.reduce((total,item)=>total+M.cargoAvailable(s,item.id),0))+' unidades')+
    metric('Manifiestos por salir',reserved.length)+
    metric('Viajes en curso',s.trips.filter(M.active).length)+
    metric('Novedades pendientes',s.incidents.filter(i=>!i.review).length)+
    '</div>';
}
function routeDetails(t){
  const progress=M.routeProgress(t),incidents=S().incidents.filter(i=>i.tripId===t.id);
  return panel('Progreso y novedades',`<p><strong>${E(progress.checkpoint)}</strong> · ${progress.percent}%</p><progress aria-label="Avance del recorrido" value="${progress.percent}" max="100">${progress.percent}%</progress><div class="headActions">${M.active(t)?btn('incident','Reportar novedad',{tripId:t.id}):''}</div>`+
    table(['Fecha','Punto de control','Novedad','Estado'],incidents.map(i=>[
      E(i.date),E(i.checkpoint||'Sin punto registrado'),E((i.type||'Otra')+' · '+i.description),E(i.status)
    ])));
}
function overview(){const ts=S().vehicles.map(v=>M.totals(S(),v.id)),income=ts.reduce((a,t)=>a+t.income,0),cost=ts.reduce((a,t)=>a+t.cost,0);return head('Tu operación, conectada.','Viajes, registros e importes comparten una misma fuente de demostración.',btn('dispatch','Despachar nuevo viaje'))+(role==='accountant'?'':operationsMetrics())+`<div class="metrics">${metric('Vehículos',S().vehicles.length)}${metric('Ingresos facturados',COP(income))}${metric('Costos registrados',COP(cost))}${metric('Resultado',COP(income-cost))}</div>`+(role==='accountant'?'':guide())+panel('Resultado por vehículo',vehicleRows())+panel('Pendientes para revisar',alerts())}
function vehicleRows(){return table(['Vehículo','Ingresos','Costos','Resultado','Detalle'],S().vehicles.map(v=>{const t=M.totals(S(),v.id);return [E(v.plate),COP(t.income),COP(t.cost),COP(t.profit),role==='accountant'?E('Vista monetaria'):`<button data-vehicle="${v.id}">Ver ficha</button>`]}))}
function tripPage(){const t=current();return head('Viajes y pedidos','Despacha, asigna mercancía y consulta el avance del recorrido.',btn('dispatch','Despachar nuevo viaje')+btn('trip','Planificar viaje'))+panel('Viajes registrados',table(['Viaje','Recorrido','Asignación','Estado','Acciones'],trips().map(t=>[E(t.code),E(t.origin+' / '+t.destination),E(P(t.driverId)?.name+' · '+V(t.vehicleId)?.plate),badge(t.status),`<button data-trip="${t.id}" data-target="tracking">Seleccionar</button>`+btn('reassign','Reasignar',{tripId:t.id})])))+panel('Detalle del viaje',summary(t)+tripSelect()+tripDocuments(t))+manifestPanel(t)+(t?routeDetails(t):'')}
function tripDocuments(t){if(!t)return '';return `<div class="headActions">${btn('document','Añadir referencia de soporte',{tripId:t.id})}${btn('fuecPreview','Vista previa FUEC',{tripId:t.id})}${btn('exception','Documentar excepción',{tripId:t.id})}</div>`+table(['Documento de ejemplo','Referencia','Fecha'],t.documents.map(x=>[E(x.name),E(x.reference),E(x.date)]))+`<h3>Pedidos del viaje</h3>`+table(['Pedido','Entrega','Acción'],t.orders.map(o=>[E(o.id),badge(o.delivered?'Entregado':'Pendiente'),!o.delivered&&M.active(t)?btn('deliver','Marcar entrega',{tripId:t.id,orderId:o.id}):'']))}
function driverPage(){const t=current(),ses=t&&M.latestSession(t);return head('Mi recorrido','Vista web del conductor. El selector de identidad es parte de la simulación.')+tripSelect()+panel('Viaje asignado',summary(t)+(t?`<div class="note">Seguimiento: <strong>${E(M.sessionState(S(),t))}</strong>. ${M.active(t)?'Captura simulada activa solo para este viaje.':'No hay captura activa para este viaje.'}</div><div class="headActions">${btn('start','Preparar / iniciar',{tripId:t.id})}${btn('fuel','Registrar combustible',{tripId:t.id})}${btn('odometer','Registrar kilometraje',{vehicleId:t.vehicleId})}${M.active(t)?btn('end','Cerrar viaje',{tripId:t.id,status:'Cerrado'})+btn('end','Cancelar viaje',{tripId:t.id,status:'Cancelado'}):''}</div>${tripDocuments(t)}${ses?`<p>Permiso: ${ses.permission?'concedido':'revocado'} · red: ${ses.network?'conectada':'sin conexión'} · puntos pendientes: ${ses.queue.length}</p>`:''}`:''))+(t?routeDetails(t):'')}
function map(t){const ses=M.latestSession(t),idx=M.routeProgress(t).index,[x,y]=M.route[idx];return `<div class="connected-map"><svg viewBox="0 0 720 430" role="img" aria-label="Mapa conceptual del viaje ${E(t.code)}. Ubicación simulada de ${E(P(t.driverId)?.name)}; no es cartografía real."><defs><pattern id="grid" width="132" height="88" patternUnits="userSpaceOnUse"><rect width="132" height="88" fill="#082e50"/><rect x="9" y="9" width="110" height="65" rx="7" fill="#123e5c"/></pattern></defs><rect width="720" height="430" fill="url(#grid)"/><path d="M132 320H256V240H388V150H500V108H600" stroke="#9fcef0" stroke-width="7" stroke-dasharray="9 9" fill="none"/><path d="${M.route.slice(0,idx+1).map(([a,b],i)=>(i?'L':'M')+a+' '+b).join(' ')}" stroke="#83dfff" stroke-width="7" fill="none"/><circle cx="132" cy="320" r="10" fill="#d4f5ff"/><circle cx="600" cy="108" r="10" fill="#d4f5ff"/><g transform="translate(${x} ${y})"><circle r="23" fill="#6ed9ff33"/><circle r="10" fill="#d4f5ff" stroke="#1378b1" stroke-width="3"/><rect x="-95" y="-86" width="190" height="58" rx="7" fill="#e6f6ff"/><text x="0" y="-61" text-anchor="middle" fill="#06345c" font-size="18">${E(P(t.driverId)?.name)}</text><text x="0" y="-40" text-anchor="middle" fill="#365875" font-size="13">${E(M.sessionState(S(),t))}</text></g></svg><small>Mapa conceptual · puntos ficticios · sin GPS real</small></div>`}
function tracking(){const t=current();if(!t)return head('Monitoreo','Sin viajes asignados.')+link('trips','Crear un viaje');const ses=M.latestSession(t);return head('Monitoreo por viaje','La landing y el panel comparten el conductor y viaje seleccionados en este navegador.')+tripSelect()+`<div class="grid"><section class="panel">${summary(t)}${map(t)}<div class="headActions">${btn('start','Preparar / iniciar',{tripId:t.id})}${M.active(t)?btn('point','Simular posición',{tripId:t.id})+btn('stale','Simular dato antiguo',{tripId:t.id})+btn('network',ses?.network?'Perder red':'Recuperar red',{tripId:t.id})+btn('permission',ses?.permission?'Revocar permiso':'Restaurar permiso',{tripId:t.id})+btn('signal',ses?.signal?'Perder posición':'Recuperar posición',{tripId:t.id})+btn('end','Cerrar viaje',{tripId:t.id,status:'Cerrado'}):''}</div></section><section class="panel"><h2>Calidad y estado del dato</h2>${ses?`<div class="trackDetails"><div><small>Estado</small>${E(M.sessionState(S(),t))}</div><div><small>Fuente</small>${E(ses.source)}</div><div><small>Precisión ilustrativa</small>${ses.last?'25 m':'Sin posición'}</div><div><small>Antigüedad simulada</small>${ses.age} s</div><div><small>Captura original</small>${E(ses.last?.capture||'Sin dato')}</div><div><small>Recepción</small>${E(ses.last?.received||'Sin dato')}</div><div><small>Cola pendiente</small>${ses.queue.length} puntos</div><div><small>Sesiones conservadas</small>${t.sessions.length}</div></div>`:empty('Pendiente de inicio controlado.')}<p>La cola, las posiciones y los permisos son simulados. La fuente real y la retención siguen pendientes de validación.</p>${(ses?.queue.length&&!M.active(t)?btn('network','Sincronizar cola anterior al cierre',{tripId:t.id}):'')+btn('reassign','Reasignar conductor / vehículo',{tripId:t.id})}</section></div>`+routeDetails(t)+panel('Historial y ventanas de seguimiento',table(['Instante','Evento'],t.events.map(e=>[E(e.at),E(e.text)]))+table(['Sesión / conductor','Inicio','Fin','Puntos / cola'],t.sessions.map(v=>[E(v.id+' · '+P(v.driverId)?.name),E(v.started),E(v.ended||'Activa'),v.points.length+' / '+v.queue.length])))}
function inventory(){const s=S();return head('Inventario y carga','Consulta mercancía disponible por bodega y controla las reservas de cada manifiesto.',btn('assignCargo','Asignar carga')+btn('movement','Registrar movimiento'))+
  operationsMetrics()+panel('Mercancía de transporte',table(['Mercancía','Bodega','Disponibles','Asignadas o expedidas','Peso y volumen por unidad'],s.cargoStock.map(item=>[
    E(item.name),name(s.warehouses,item.warehouseId),N(M.cargoAvailable(s,item.id)),N(item.quantity-M.cargoAvailable(s,item.id)),
    E(loadUnits(item))
  ])))+panel('Manifiestos registrados',table(['Manifiesto','Viaje / camión','Estado del viaje','Carga'],s.manifests.map(m=>{
    const t=s.trips.find(trip=>trip.id===m.tripId);
    return [E(m.id),E(t?.code+' / '+V(m.vehicleId)?.plate),badge(t?.status||'Sin viaje'),E(loadUnits(M.cargoLoad(m)))];
  })))+panel('Existencias por bodega',table(['Artículo','Bodega','Cantidad','Costo unitario vigente'],S().items.flatMap(i=>S().warehouses.map(w=>[E(i.name),E(w.name),N(M.stock(S(),i.id,w.id)),COP(i.cost)]))))+panel('Trazabilidad de movimientos',table(['Fecha','Tipo / artículo','Bodega','Cantidad / valor','Destino / viaje'],S().movements.map(m=>[E(m.date),E(m.type+' · '+S().items.find(i=>i.id===m.itemId)?.name),name(S().warehouses,m.warehouseId),N(m.qty)+' · '+COP(m.value),E((V(m.vehicleId)?.plate||'Ingreso a bodega')+' / '+(S().trips.find(t=>t.id===m.tripId)?.code||'Sin viaje'))]))) }
function vehicles(){const v=V(chosenVehicle)||S().vehicles[0],blocks=M.vehicleBlocks(v),fuel=S().fuel.filter(f=>f.vehicleId===v.id),cost=M.totals(S(),v.id);return head('Ficha integral del vehículo','Historial y costos conectados con los registros de la demostración.',btn('saveVehicle','Registrar vehículo'))+`<div class="filters"><label>Vehículo<select id="vehiclePicker">${S().vehicles.map(x=>`<option value="${x.id}" ${v.id===x.id?'selected':''}>${E(x.plate)}</option>`).join('')}</select></label></div>`+panel(v.plate,`<div class="trackDetails"><div><small>Tipo</small>${E(v.type)}</div><div><small>Kilometraje</small>${N(v.km)} km</div><div><small>Capacidad</small>${E(loadUnits({kg:v.capacityKg,litres:v.capacityLitres}))}</div><div><small>Despacho</small>${blocks.length?badge('Bloqueado'):badge('Operativo')}</div><div><small>Rendimiento teórico</small>${N(v.theory)} km/gal</div><div><small>Resultado acumulado</small>${COP(cost.profit)}</div></div><div class="headActions">${btn('saveVehicle','Editar ficha',{id:v.id})}${btn('odometer','Actualizar kilometraje',{vehicleId:v.id})}</div>`)+panel('Estado mecánico y documentos',
  (blocks.length?'<p class="note">'+E(blocks.join(' · '))+'</p>':'')+
  table(['Control','Estado o vigencia'],[
    ['Frenos',E(v.mechanics.brakes)],['Llantas',E(v.mechanics.tires)],['Aceite',E(v.mechanics.oil)],
    ['SOAT',E(v.soatUntil)],['RTM',E(v.rtmUntil)]
  ]))+panel('Combustible y rendimiento',table(['Fecha','Distancia registrada','Galones','Real / teórico','Costo'],fuel.map(f=>[E(f.date),N(f.distance)+' km',N(f.gallons),N(f.distance/f.gallons)+' / '+N(v.theory)+' km/gal',COP(f.total)])))+panel('Mantenimientos',maintenanceTable(v.id))+panel('Asignaciones registradas',table(['Conductor','Fecha de asignación'],S().assignments.filter(a=>a.vehicleId===v.id).map(a=>[name(S().drivers,a.driverId),E(a.date)])))+panel('Desglose de costos',table(['Rubro','Importe'],Object.entries(cost.costs).map(([k,n])=>[E(k),COP(n)])))}
function maintenanceTable(vehicleId){return table(['Vehículo','Tipo / trabajo','Programado','Estado / ejecución','Acción'],S().maintenances.filter(m=>!vehicleId||m.vehicleId===vehicleId).map(m=>[E(V(m.vehicleId)?.plate),E(m.type+' · '+m.description),E(m.dueDate)+' / '+N(m.dueKm)+' km',badge(m.status)+(m.status==='Ejecutado'?'<small>'+E(m.executedDate)+' · mano de obra '+COP(m.labor)+'</small>':''),m.status!=='Ejecutado'?btn('executeMaintenance','Registrar ejecución',{id:m.id}):'']))}
function maintenance(){return head('Mantenimiento y CAPES','Programa el cuidado del vehículo y relaciona gastos con sus proyectos.',btn('maintenance','Programar mantenimiento')+btn('project','Crear CAPES'))+panel('Plan de mantenimiento',maintenanceTable())+panel('Proyectos especiales',table(['Proyecto / vehículo','Presupuesto','Gasto vinculado','Saldo','Acción'],S().projects.map(p=>{const cost=p.expenses.reduce((a,id)=>a+(S().movements.find(m=>m.id===id)?.value||0),0);return [E(p.name)+'<small>'+E(V(p.vehicleId)?.plate)+'</small>',COP(p.budget),COP(cost),COP(p.budget-cost),btn('projectExpense','Vincular consumo',{id:p.id})]})))+panel('Repuestos y mano de obra',`<p>Los repuestos se registran como consumos de inventario y la ejecución agrega únicamente mano de obra. Vincular un consumo a CAPES no vuelve a cargar su costo.</p>${link('inventory','Registrar consumo de repuestos')}`)}
function drivers(){return head('Conductores y asignaciones','Costo mensual todo incluido; prorrateo por días reales del mes del viaje.',btn('saveDriver','Registrar conductor')+btn('assign','Asignar vehículo'))+panel('Conductores',table(['Conductor','Costo mensual','Vehículos asignados','Acción'],S().drivers.map(d=>[E(d.name),COP(d.monthly),E(S().assignments.filter(a=>a.driverId===d.id&&!a.end).map(a=>V(a.vehicleId)?.plate).join(', ')||'Sin asignación'),btn('saveDriver','Editar',{id:d.id})])))+panel('Incidencias para análisis humano',table(['Fecha / conductor','Viaje / vehículo','Novedad','Estado / análisis','Acción'],S().incidents.map(i=>[E(i.date+' · '+P(i.driverId)?.name),E(S().trips.find(t=>t.id===i.tripId)?.code+' / '+V(i.vehicleId)?.plate),E(i.description),E(i.status)+(i.review?'<small>'+E(i.review)+'</small>':''),i.status!=='Revisado'?btn('reviewIncident','Revisar',{id:i.id}):''])))}
function commercial(){const adminControls=role!=='accountant';return head('Del servicio al ingreso','Cotización, remisión y factura conservan el mismo viaje y vehículo.',btn('quote','Nueva cotización'))+(adminControls?tripSelect():'')+panel('Cotizaciones',table(['Referencia','Viaje / vehículo','Servicio','Valor','Estado','Acciones'],S().quotes.map(q=>[E(q.id),E(S().trips.find(t=>t.id===q.tripId)?.code+' / '+V(q.vehicleId)?.plate),E(q.service),COP(q.amount),badge(q.status),(q.status!=='Aceptada'?btn('acceptQuote','Aceptar',{id:q.id}):btn('remission','Generar remisión',{id:q.id}))])))+panel('Remisiones',table(['Referencia','Cotización','Vehículo','Valor','Acción'],S().remissions.map(r=>[E(r.id),E(r.quoteId),E(V(r.vehicleId)?.plate),COP(r.amount),S().invoices.some(i=>i.remissionId===r.id)?badge('Facturada'):btn('invoice','Generar factura',{id:r.id})])))+panel('Facturas y soportes',table(['Factura','Remisión / vehículo','Fecha','Valor','Soporte','Acción'],S().invoices.map(i=>[E(i.id),E(i.remissionId+' / '+V(i.vehicleId)?.plate),E(i.date),COP(i.amount),E(i.support||'Pendiente'),btn('support','Registrar soporte',{id:i.id})])))+`<div class="note">RF-23: conexión DIAN futura. RF-25: cuentas por pagar pendientes de definición. Estas facturas son documentos de ejemplo, sin validez fiscal ni transmisión oficial.</div>`}
function filterBar(){return `<div class="filters"><label>Desde<input type="date" id="filterFrom" value="${filters.from}"></label><label>Hasta<input type="date" id="filterTo" value="${filters.to}"></label><label>Vehículo<select id="filterVehicle"><option value="">Todos</option>${S().vehicles.map(v=>`<option value="${v.id}" ${filters.vehicleId===v.id?'selected':''}>${E(v.plate)}</option>`).join('')}</select></label>${role!=='accountant'?`<label>Conductor<select id="filterDriver"><option value="">Todos</option>${S().drivers.map(d=>`<option value="${d.id}" ${filters.driverId===d.id?'selected':''}>${E(d.name)}</option>`).join('')}</select></label>`:''}<button id="applyFilters">Aplicar filtros</button></div>`}
function reportRows(){const s=S(),inRange=d=>(!filters.from||d>=filters.from)&&(!filters.to||d<=filters.to),ids=s.vehicles.filter(v=>(!filters.vehicleId||v.id===filters.vehicleId)&&(!filters.driverId||s.trips.some(t=>t.vehicleId===v.id&&t.driverId===filters.driverId))).map(v=>v.id);const selected=r=>ids.includes(r.vehicleId)&&inRange(r.date)&&(!filters.driverId||!r.driverId||r.driverId===filters.driverId);let headers=[],rows=[];const r=Number(reportId);
 if(r===27){headers=['Vehículo','Ingresos facturados','Costos','Resultado','Costo conductor / ingresos'];rows=ids.map(id=>{const t=M.totals(s,id,filters);return [E(V(id)?.plate),COP(t.income),COP(t.cost),COP(t.profit),t.income?N(t.costs.Conductor/t.income*100)+'%':'Sin ingresos']})}
 else if(r===28||r===29){headers=['Rubro / vehículo','Importe','Participación','Acumulado'];const values=r===28?Object.entries(ids.reduce((a,id)=>{for(const [k,v]of Object.entries(M.vehicleCosts(s,id,filters)))a[k]=(a[k]||0)+v;return a},{})):ids.map(id=>[V(id)?.plate,M.totals(s,id,filters).income]);values.sort((a,b)=>b[1]-a[1]);const total=values.reduce((a,x)=>a+x[1],0);let acc=0;rows=values.map(([k,v])=>{const pct=total?v/total*100:0;acc+=pct;return[E(k),COP(v),N(pct)+'%',N(acc)+'%']})}
 else if(r===6||r===32){headers=['Fecha','Artículo','Movimiento','Vehículo','Cantidad','Valor'];rows=s.movements.filter(m=>inRange(m.date)&&(r!==32||m.type!=='Entrada')&&(!filters.vehicleId||m.vehicleId===filters.vehicleId)&&(!filters.driverId||s.trips.some(t=>t.id===m.tripId&&t.driverId===filters.driverId))).map(m=>[E(m.date),name(s.items,m.itemId),E(m.type),E(V(m.vehicleId)?.plate||'Bodega'),N(m.qty),COP(m.value)])}
 else if(r===30||r===31){headers=['Fecha','Vehículo','Km registrados','Galones','Rendimiento real','Costo'];rows=s.fuel.filter(selected).map(f=>[E(f.date),E(V(f.vehicleId)?.plate),N(f.distance),N(f.gallons),N(f.distance/f.gallons)+' km/gal',COP(f.total)])}
 else if(r===33){headers=['Fecha','Conductor','Vehículo','Incidencia','Revisión'];rows=s.incidents.filter(selected).map(i=>[E(i.date),name(s.drivers,i.driverId),E(V(i.vehicleId)?.plate),E(i.description),E(i.review||i.status)])}
 else if(r===34){headers=['Factura','Fecha','Vehículo','Importe','Soporte'];rows=s.invoices.filter(i=>selected(i)&&!i.support).map(i=>[E(i.id),E(i.date),E(V(i.vehicleId)?.plate),COP(i.amount),'Pendiente'])}
 else if(r===35){headers=['Vehículo','Trabajo','Programado','Ejecutado','Estado'];rows=s.maintenances.filter(m=>ids.includes(m.vehicleId)&&inRange(m.dueDate)).map(m=>[E(V(m.vehicleId)?.plate),E(m.description),E(m.dueDate),E(m.executedDate||'—'),E(m.status)])}
 return {headers,rows};}
function reports(){const labels={6:'Trazabilidad de inventario',27:'Rentabilidad por vehículo',28:'Pareto de costos',29:'Pareto de ingresos',30:'Combustible',31:'Kilometraje y combustible',32:'Repuestos valorizados',33:'Incidencias del conductor',34:'Facturas sin soporte',35:'Plan de mantenimiento'};const out=reportRows();return head('Reportes con trazabilidad','Los resultados se calculan desde los registros guardados en esta demo.')+filterBar()+`<label class="trip-picker">Reporte<select id="reportPicker">${Object.entries(labels).filter(([id])=>role!=='accountant'||!['6','33'].includes(id)).map(([id,text])=>`<option value="${id}" ${id===reportId?'selected':''}>RF-${id} · ${text}</option>`).join('')}</select></label>`+panel(labels[reportId],table(out.headers,out.rows))+`<p>El filtro por conductor selecciona sus vehículos para rentabilidad; combustible e incidencias conservan además la atribución del registro. RF-35 usa fecha programada. La captura de combustible aproxima consumo por diferencia de odómetro; no representa una medición de tanque validada.</p>`}
function alerts(){const s=S(),items=[];if(role!=='accountant')s.vehicles.forEach(v=>M.vehicleBlocks(v).forEach(block=>items.push(['Bloqueo de despacho',v.plate+' · '+block])));s.maintenances.filter(m=>m.status==='Programado').forEach(m=>{if(V(m.vehicleId)?.km>=m.dueKm-500||m.dueDate<=new Date(Date.now()+7*86400000).toISOString().slice(0,10))items.push(['Mantenimiento',V(m.vehicleId)?.plate+' · '+m.description])});s.fuel.forEach(f=>{const theory=V(f.vehicleId)?.theory;if(f.distance>0&&Math.abs(f.distance/f.gallons-theory)/theory>.15)items.push(['Combustible',V(f.vehicleId)?.plate+' · desviación de prueba superior al 15%'])});if(role!=='accountant')s.incidents.filter(i=>!i.review).forEach(i=>items.push(['Revisión humana',i.description]));s.invoices.filter(i=>!i.support).forEach(i=>items.push(['Soporte',i.id+' pendiente']));return items.length?table(['Tipo','Pendiente'],items.map(row=>row.map(E))):empty('Sin alertas con los datos actuales. Las reglas de 500 km y 15% son parámetros de prueba.');}
function catalogs(){return head('Catálogos compartidos','Crear y editar actualiza las opciones utilizadas por los demás módulos.',btn('saveVehicleType','Nuevo tipo de vehículo')+btn('saveSupplier','Nuevo proveedor')+btn('saveWarehouse','Nueva bodega')+btn('saveItem','Nuevo artículo'))+panel('Tipos de vehículo',table(['Tipo','Acción'],(S().vehicleTypes||[]).map(t=>[E(t.name),btn('saveVehicleType','Editar',{id:t.id})])))+panel('Artículos',table(['Artículo','Proveedor','Costo vigente','Acción'],S().items.map(i=>[E(i.name),name(S().suppliers,i.supplierId),COP(i.cost),btn('saveItem','Editar',{id:i.id})])))+panel('Proveedores',table(['Proveedor','Referencia','Acción'],S().suppliers.map(p=>[E(p.name),E(p.reference),btn('saveSupplier','Editar',{id:p.id})])))+panel('Bodegas',table(['Bodega','Acción'],S().warehouses.map(w=>[E(w.name),btn('saveWarehouse','Editar',{id:w.id})])))}
function auditPage(){if(role==='auditor')return fuecPage();return head('Auditoría de la demostración','Registro local de acciones y cambios; no es una auditoría de servidor.',btn('settings','Parámetros de prueba')+btn('fuecPreview','Vista previa FUEC'))+panel('Acciones registradas',auditRows(S().audit.slice(0,100)))}
const rfCode=id=>'RF-'+String(id).padStart(2,'0');
const rfKey=id=>'RF_'+String(id).padStart(2,'0');

function traceAttributes(ids=[]){
  return ids.length ? ' data-rf-ids="'+ids.map(rfKey).join(' ')+'" title="'+ids.map(rfCode).join(', ')+'"' : '';
}
function rfRefs(ids=[]){
  return ids.map(id=>'<button class="rf-ref" type="button" data-requirement="'+id+'">'+rfCode(id)+'</button>').join(' ');
}
function renderTrace(){
  const ids=trace.views[page]||[];
  $('#moduleTrace').hidden=page==='requirements'||!ids.length;
  $('#moduleTraceSummary').textContent='Requisitos · '+ids.length;
  $('#moduleTraceItems').innerHTML=rfRefs(ids);
}
function showRequirement(id){
  if(!window.REQUIREMENTS.some(requirement=>requirement.id===id))return;
  $('#moduleTrace').open=false;
  go('requirements');
  const card=$('#'+rfKey(id));
  card?.focus();
  card?.scrollIntoView?.({block:'start'});
}
function rfPage(){
  const description='Consulta el requisito, sus módulos asociados y el estado de la demostración.';
  const cards=window.REQUIREMENTS.map(requirement=>{
    const {id,text}=requirement;
    const future=trace.future.includes(id);
    const modules=navs.filter(([view])=>view!=='requirements'&&trace.views[view]?.includes(id));
    const status=future?'Futuro · fuera del alcance operativo de la demo':trace.partial[id]||'Escenario disponible en la demo';
    const links=modules.map(([view,label])=>allowedViews().includes(view)&&!future
      ?link(view,label)
      :'<span class="badge">'+E(label)+'</span>').join('');
    return '<article class="reqCard" id="'+rfKey(id)+'" tabindex="-1" data-search="'+E((rfCode(id)+' '+rfKey(id)+' '+text).toLowerCase())+
      '"><span class="badge">'+rfCode(id)+'</span><p>'+E(text)+'</p><p class="rf-status">'+E(status)+
      '</p><div class="rf-module-links">'+links+'</div></article>';
  }).join('');
  return head('RF-01 a RF-44',description)+'<input id="rfSearch" type="search" aria-label="Buscar requisito" placeholder="Buscar RF o texto">'+
    '<div class="requirementGrid" id="rfCards">'+cards+'</div>';
}
function auditRows(entries){
  const labels={fuecPreview:'Vista previa FUEC',fuecDownload:'Descarga HTML FUEC',fuecPrint:'Solicitud de impresión FUEC'};
  return table(['Instante','Rol','Acción','Referencias','Requisitos'],entries.map(entry=>[
    E(entry.at),E(entry.role),E(labels[entry.action]||entry.action),E(entry.detail),rfRefs(trace.actions[entry.action])
  ]));
}
function renderFuec(){
  const data=F.snapshot(S(),fuecTripId);
  const savedChoice=data?.trip.id;
  $('#fuecTrip').innerHTML=S().trips.map(t=>'<option value="'+E(t.id)+'"'+(t.id===savedChoice?' selected':'')+'>'+
    E(t.code+' · '+V(t.vehicleId)?.plate+' · '+P(t.driverId)?.name)+'</option>').join('');
  $('#fuecPreview').innerHTML=data?'<style>'+F.style+'</style>'+F.sheet(data):empty('Selecciona un viaje con vehículo y conductor.');
  for(const action of ['fuecDownload','fuecPrint']){
    const control=$('#'+action);
    control.disabled=!data||!can(action);
    control.setAttribute('data-rf-ids',trace.actions[action].map(rfKey).join(' '));
    control.setAttribute('title',trace.actions[action].map(rfCode).join(', '));
  }
}
function openFuec(tripId){
  fuecTripId=tripId||current()?.id;
  if(!can('fuecPreview')||!F.snapshot(S(),fuecTripId))throw Error('Selecciona un viaje con vehículo y conductor.');
  D.dispatch('fuecPreview',{tripId:fuecTripId},ctx());
  renderFuec();
  $('#fuecStatus').textContent='El documento usa la asignación del viaje seleccionado. Los campos contractuales faltantes quedan identificados.';
  if(!$('#fuecDrawer').open)$('#fuecDrawer').showModal();
}
function exportFuec(action){
  const data=F.snapshot(S(),fuecTripId);
  if(!data||!can(action))return;
  D.dispatch(action,{tripId:fuecTripId},ctx());
  if(action==='fuecPrint')window.print();
  else {
    F.download(data);
    $('#fuecStatus').textContent='Descarga iniciada. Puedes abrir e imprimir el HTML sin conexión.';
  }
}

function showToast(message){$('#toast').textContent=message;$('#toast').style.display='block';clearTimeout(window.toastTimeout);window.toastTimeout=setTimeout(()=>$('#toast').style.display='none',6000)}
function render(){if(!allowedViews().includes(page))page=D.profile.roles[role];$('#role').value=role;$('#reset').hidden=role!=='admin';$('#nav').innerHTML=navs.filter(([v])=>allowedViews().includes(v)).map(([v,label])=>`<button data-view="${v}" class="${page===v?'active':''}" ${page===v?'aria-current="page"':''}>${E(label)}</button>`).join('');$('#breadcrumb').textContent=navs.find(n=>n[0]===page)?.[1]||'';$('#driverIdentity').hidden=role!=='driver';$('#driverIdentity').innerHTML=`<label>Conductor de prueba<select id="driverPicker">${S().drivers.map(d=>`<option value="${d.id}" ${d.id===driverId?'selected':''}>${E(d.name)}</option>`).join('')}</select></label>`;const views={overview,trips:tripPage,driver:driverPage,tracking,vehicles,inventory,maintenance,drivers,commercial,reports,catalogs,audit:auditPage,requirements:rfPage};$('#content').innerHTML=(D.warning?`<p class="note">${E(D.warning)}</p>`:'')+views[page]();renderTrace();if($('#fuecDrawer').open&&can('fuecPreview'))renderFuec();}
function go(next){page=next;render();$('aside').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');$('#content').focus();window.scrollTo(0,0)}
const opt=(list,label='name')=>list.map(o=>[o.id,o[label]]),field=(key,label,type='text',value='',options=null)=>({key,label,type,value,options});
function openForm(action,payload={}){if(action==='fuecPreview'){openFuec(payload.tripId);return}if(!can(action)){showToast('Esta vista de rol no permite la acción.');return}formAction=action;formPayload=payload;const s=S(),t=s.trips.find(t=>t.id===(payload.tripId||s.selectedTrip))||current(),v=V(payload.vehicleId||t?.vehicleId)||s.vehicles[0];let f=[],title='',desc='Los cambios quedan en este navegador. No se envían a un servicio real.';const dateField=field('date','Fecha operativa','date',M.day()),vehicle=field('vehicleId','Vehículo','select',v.id,opt(s.vehicles,'plate')),driver=field('driverId','Conductor','select',payload.driverId||t?.driverId||s.drivers[0].id,opt(s.drivers)),tr=field('tripId','Viaje','select',t?.id||'',trips().map(x=>[x.id,x.code+' · '+P(x.driverId)?.name]));
 const operation=forms.form(action,{state:s,trip:t,model:M,field,vehicle,driver,dateField});
 if(operation){({title,description:desc,fields:f}=operation)}
 else switch(action){
 case 'saveVehicleType':{const o=(s.vehicleTypes||[]).find(x=>x.id===payload.id);title='Tipo de vehículo';f=[field('name','Tipo','text',o?.name||'')];break}
 case 'saveItem':{const o=s.items.find(x=>x.id===payload.id);title=o?'Editar artículo':'Crear artículo';f=[field('name','Artículo','text',o?.name||''),field('supplierId','Proveedor','select',o?.supplierId||s.suppliers[0]?.id,opt(s.suppliers)),field('cost','Costo unitario COP','number',o?.cost||85000)];break}
 case 'saveSupplier':{const o=s.suppliers.find(x=>x.id===payload.id);title='Proveedor';f=[field('name','Nombre','text',o?.name||''),field('reference','Referencia','text',o?.reference||'')];break}
 case 'saveWarehouse':{const o=s.warehouses.find(x=>x.id===payload.id);title='Bodega';f=[field('name','Nombre de bodega','text',o?.name||'')];break}
 case 'saveVehicle':{const o=s.vehicles.find(x=>x.id===payload.id);title='Ficha del vehículo';f=[field('plate','Placa','text',o?.plate||''),field('type','Tipo de vehículo','select',o?.type||'Tractocamión',(s.vehicleTypes||[]).map(x=>[x.name,x.name])),field('theory','Rendimiento teórico km/gal','number',o?.theory||8),field('km','Kilometraje','number',o?.km||0),field('capacityTons','Capacidad en toneladas','number',o?o.capacityKg/1000:30),field('capacityM3','Capacidad en m³','number',o?o.capacityLitres/1000:75),...Object.entries({brakes:'Frenos',tires:'Llantas',oil:'Aceite'}).map(([key,label])=>field(key,label,'select',o?.mechanics[key]||'Operativo',M.conditions.map(value=>[value,value]))),field('soatUntil','SOAT vigente hasta','date',o?.soatUntil||M.day()),field('rtmUntil','RTM vigente hasta','date',o?.rtmUntil||M.day())];break}
 case 'saveDriver':{const o=s.drivers.find(x=>x.id===payload.id);title='Conductor';f=[field('name','Nombre','text',o?.name||''),field('monthly','Costo mensual todo incluido COP','number',o?.monthly||4500000)];break}
 case 'assign':title='Asignar vehículo a conductor';f=[driver,vehicle,dateField];break;
 case 'trip':title='Crear viaje con pedidos';f=[field('origin','Origen','text','Bogotá · despacho de ejemplo'),field('destination','Destino','text','Bogotá · entrega de ejemplo'),driver,vehicle,field('orders','Identificadores de pedidos separados por coma','text','P-103, P-104'),dateField];break;
 case 'reassign':title='Reasignar viaje';desc='Se cierra la fuente de seguimiento anterior y se exige iniciar una nueva sesión con la asignación actualizada.';f=[driver,vehicle];break;
 case 'start':title='Preparar e iniciar viaje';desc='Confirma las condiciones de este ejemplo. No solicita permisos reales del dispositivo.';f=[field('identity','Identidad y asignación verificadas','select','Sí',[['Sí','Sí'],['No','No']]),field('basis','Información y base habilitante verificadas en demo','select','Sí',[['Sí','Sí'],['No','No']]),field('permission','Permiso técnico de ejemplo concedido','select','Sí',[['Sí','Sí'],['No','No']])];break;
 case 'movement':title='Movimiento de inventario';f=[field('type','Tipo','select','Consumo',[['Entrada','Entrada'],['Salida','Salida'],['Consumo','Consumo']]),field('itemId','Artículo','select',s.items[0]?.id,opt(s.items)),field('warehouseId','Bodega','select',s.warehouses[0]?.id,opt(s.warehouses)),field('qty','Cantidad','number',1),field('cost','Costo unitario para entradas COP','number',s.items[0]?.cost||0),vehicle,field('tripId','Asociar viaje (opcional)','select',t?.id||'',[['','Sin viaje'],...s.trips.map(x=>[x.id,x.code+' · '+V(x.vehicleId)?.plate])]),dateField];break;
 case 'fuel':title='Registrar combustible del viaje';f=[field('gallons','Galones','number',60),field('total','Valor pagado COP','number',900000),field('km','Kilometraje actual','number',v.km+480),dateField];break;
 case 'odometer':title='Kilometraje del vehículo';f=[field('km','Kilometraje','number',v.km+100)];break;
 case 'maintenance':title='Programar mantenimiento';f=[vehicle,field('type','Tipo','select','Preventivo',[['Preventivo','Preventivo'],['Correctivo','Correctivo']]),field('description','Trabajo','text','Cambio de aceite'),field('dueDate','Fecha programada','date',M.day()),field('dueKm','Kilometraje objetivo','number',v.km+500)];break;
 case 'executeMaintenance':title='Registrar ejecución de mantenimiento';f=[field('labor','Mano de obra COP','number',180000),dateField];desc='Los repuestos se registran como consumos de inventario del vehículo para evitar duplicar su costo.';break;
 case 'project':title='Proyecto CAPES';f=[field('name','Proyecto','text','Restauración de cabina'),vehicle,field('budget','Presupuesto COP','number',5000000)];break;
 case 'projectExpense':{const pr=s.projects.find(x=>x.id===payload.id);title='Vincular gasto a CAPES';f=[field('movementId','Consumo del vehículo','select','',s.movements.filter(m=>m.vehicleId===pr.vehicleId&&m.type!=='Entrada').map(m=>[m.id,m.id+' · '+s.items.find(i=>i.id===m.itemId)?.name+' · '+COP(m.value)]))];desc='Vincula un gasto existente. No lo duplica en rentabilidad.';break}
 case 'reviewIncident':title='Revisión humana de incidencia';f=[field('review','Análisis y acción acordada','text','Revisar con operación; sin penalización automática')];break;
 case 'quote':title='Cotizar servicio del viaje';f=[tr,field('service','Servicio','text','Transporte de mercancía'),field('amount','Valor del servicio COP','number',3500000),dateField];break;
 case 'document':title='Referencia documental del viaje';f=[field('name','Nombre del soporte','text','Remisión de ejemplo'),field('reference','Referencia de ejemplo','text','REF-001'),dateField];desc='Solo registra referencias simuladas; no carga archivos ni valida documentos reales.';break;
 case 'support':title='Soporte de factura';f=[field('reference','Referencia validada en la demo','text','SOPORTE-DEMO-001')];break;
 case 'settings':title='Parámetros de prueba';f=[field('intervalSeconds','Intervalo de captura simulado (segundos)','number',s.settings.intervalSeconds),field('staleSeconds','Umbral de dato antiguo (segundos)','number',s.settings.staleSeconds),field('retentionDays','Retención propuesta, no aprobada (días)','number',s.settings.retentionDays||'')];desc='Los puntos se simulan manualmente. La retención configurada aquí es una propuesta y no ejecuta una política real de eliminación.';break;
 case 'exception':title='Salida excepcional sin captura';f=[field('reason','Motivo de la excepción','text','Fuente de posición no disponible')];break;
 default:try{D.dispatch(action,payload,ctx());showToast(forms.successMessages[action]||'Acción registrada y vistas actualizadas.')}catch(e){showToast(e.message)}return;
 }
 $('#modalTitle').textContent=title;$('#modalDesc').textContent=desc;$('#modalRF').textContent=(trace.actions[action]||[]).map(rfCode).join(' · ');$('#fields').innerHTML=f.map(x=>`<label>${E(x.label)}${x.type==='select'?`<select name="${x.key}" ${x.key==='tripId'?'':'required'}>${(x.options||[]).map(([k,label])=>`<option value="${E(k)}" ${String(x.value)===String(k)?'selected':''}>${E(label)}</option>`).join('')}</select>`:`<input name="${x.key}" type="${x.type}" value="${E(x.value)}" ${x.key==='retentionDays'?'':'required'} ${x.type==='number'?'min="0" step="any"':''} maxlength="200">`}</label>`).join('');$('#formResult').textContent='';$('#submitDemo').hidden=false;$('#submitDemo').textContent='Guardar en la demo';$('#modal').showModal();
}
document.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;if(b.dataset.requirement){showRequirement(Number(b.dataset.requirement));return}if(b.dataset.fuecAction){try{exportFuec(b.dataset.fuecAction)}catch(error){$('#fuecStatus').textContent=error.message}return}if(b.dataset.view)go(b.dataset.view);if(b.dataset.vehicle){chosenVehicle=b.dataset.vehicle;go('vehicles')}if(b.dataset.trip){try{D.dispatch('selectTrip',{tripId:b.dataset.trip},ctx());go(b.dataset.target||'tracking')}catch(e){showToast(e.message)}}if(b.dataset.action){try{openForm(b.dataset.action,JSON.parse(b.dataset.payload||'{}'))}catch(e){showToast(e.message)}}if(b.id==='applyFilters'){const next={from:$('#filterFrom').value,to:$('#filterTo').value,vehicleId:$('#filterVehicle').value,driverId:$('#filterDriver')?.value||''};if(next.from&&next.to&&next.from>next.to){showToast('La fecha inicial debe ser anterior a la final.');return}filters=next;render()}});
document.addEventListener('change',event=>{const e=event.target;if(e.id==='fuecTrip'){try{openFuec(e.value)}catch(error){$('#fuecStatus').textContent=error.message}return}if(e.id==='selectedTrip'){try{D.dispatch('selectTrip',{tripId:e.value},ctx())}catch(err){showToast(err.message)}}if(e.id==='vehiclePicker'){chosenVehicle=e.value;render()}if(e.id==='reportPicker'){reportId=e.value;render()}if(e.id==='driverPicker'){driverId=e.value;render()}});
document.addEventListener('input',event=>{if(event.target.id==='rfSearch'){const q=event.target.value.toLowerCase();document.querySelectorAll('#rfCards article').forEach(a=>a.hidden=!a.dataset.search.includes(q))}});
$('#demoForm').addEventListener('submit',event=>{event.preventDefault();const data=Object.fromEntries(new FormData(event.target));try{D.dispatch(formAction,{...formPayload,...data},ctx());$('#modal').close();showToast(forms.successMessages[formAction]||'Registro guardado; módulos relacionados actualizados.')}catch(e){$('#formResult').textContent=e.message}});
$('#closeModal').onclick=$('#cancelModal').onclick=()=>$('#modal').close();function changeRole(next){
  if(!Object.hasOwn(D.profile.roles,next))return;
  if($('#modal').open)$('#modal').close();
  if($('#fuecDrawer').open)$('#fuecDrawer').close();
  fuecTripId=null;
  formAction=null;
  formPayload={};
  role=D.profile.choose(next);
  const url=new URL(location.href);
  url.searchParams.set('role',role);
  url.searchParams.delete('module');
  try { history.replaceState(null,'',url); } catch {}
  reportId='27';
  filters.driverId='';
  go(D.profile.roles[role]);
}
const topline=document.querySelector('.topline');
if(topline && typeof ResizeObserver==='function'){
  new ResizeObserver(()=>{
    document.documentElement.style.setProperty('--topline-height',topline.offsetHeight+'px');
  }).observe(topline);
}
$('#role').onchange=event=>changeRole(event.target.value);
$('#menu').onclick=()=>{const open=$('aside').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open))};$('#reset').onclick=()=>{if(role!=='admin')return;D.reset();showToast('Datos de demostración restaurados.')};
function mode(m){document.body.classList.toggle('mobilePreview',m);$('#webMode').setAttribute('aria-pressed',String(!m));$('#mobileMode').setAttribute('aria-pressed',String(m))}$('#webMode').onclick=()=>mode(false);$('#mobileMode').onclick=()=>mode(true);
D.subscribe(render);
const params=new URLSearchParams(location.search);
const moduleView={viajes:'tracking',vehiculos:'vehicles',inventario:'inventory',finanzas:'reports',conductor:'driver'}[params.get('module')];
role=D.profile.choose(params.get('role'),moduleView==='driver'?'driver':null);
page=moduleView||D.profile.roles[role];
render();

function fuecPage(){
  const documents=S().trips.flatMap(trip=>trip.documents
    .filter(doc=>/fuec/i.test(doc.name))
    .map(doc=>[E(trip.code),E(trip.origin+' → '+trip.destination),E(doc.name),E(doc.reference)]));
  return head('Auditoría FUEC','Consulta documental de los viajes de demostración.',btn('fuecPreview','Vista previa FUEC'))
    +panel('Referencias FUEC',documents.length
      ?table(['Viaje','Corredor','Documento','Referencia'],documents)
      :'<p>No hay referencias FUEC registradas.</p>')
    +panel('Trazabilidad documental',auditRows(S().audit.filter(entry=>
      ['fuecPreview','fuecDownload','fuecPrint'].includes(entry.action)||
      (entry.action==='document'&&/fuec/i.test(entry.detail))).slice(0,100)));
}
