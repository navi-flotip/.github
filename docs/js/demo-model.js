(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FlotipModel=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const route=[[132,320],[256,320],[256,240],[388,240],[388,150],[500,150],[500,108],[600,108]];
const checkpoints=['Punto de salida','Salida del patio','Corredor principal','Punto de control 1','Tramo intermedio','Punto de control 2','Tramo hacia entrega','En destino'];
const conditions=['Operativo','Requiere revisión','Fuera de servicio'];
const incidentTypes=['Tráfico','Vía','Mecánica','Carga','Seguridad','Otra'];
const now=()=>new Date().toISOString(),day=()=>now().slice(0,10),clone=o=>JSON.parse(JSON.stringify(o));
function initial(){const date=day();return migrate({version:2,seq:20,vehicleTypes:[{id:'vt1',name:'Tractocamión'},{id:'vt2',name:'Camión rígido'}],vehicles:[{id:'v1',plate:'TJK-482',type:'Tractocamión',theory:8,km:128450},{id:'v2',plate:'WPL-916',type:'Camión rígido',theory:12,km:84920},{id:'v3',plate:'SRT-305',type:'Tractocamión',theory:8.5,km:162300}],drivers:[{id:'d1',name:'Horacio',monthly:4500000},{id:'d2',name:'Laura Méndez',monthly:3800000},{id:'d3',name:'Diego Castro',monthly:4700000}],assignments:[{id:'a1',driverId:'d1',vehicleId:'v1',date},{id:'a2',driverId:'d2',vehicleId:'v2',date},{id:'a3',driverId:'d3',vehicleId:'v3',date}],suppliers:[{id:'p1',name:'Repuestos de ejemplo',reference:'PROV-001'}],warehouses:[{id:'w1',name:'Principal'},{id:'w2',name:'Taller'}],items:[{id:'i1',name:'Filtro de aceite',supplierId:'p1',cost:85000},{id:'i2',name:'Llanta',supplierId:'p1',cost:1200000}],movements:[{id:'m1',date,type:'Entrada',itemId:'i1',warehouseId:'w1',qty:20,cost:85000,value:1700000},{id:'m2',date,type:'Entrada',itemId:'i2',warehouseId:'w1',qty:6,cost:1200000,value:7200000}],trips:[{id:'t1',code:'VJ-001',origin:'Bogotá · despacho de ejemplo',destination:'Bogotá · entrega de ejemplo',driverId:'d1',vehicleId:'v1',date,status:'Asignado',orders:[{id:'P-101',delivered:false},{id:'P-102',delivered:false}],documents:[],sessions:[],events:[],routeIndex:0}],manifests:[{id:'MC-001',tripId:'t1',vehicleId:'v1',lines:[{cargoId:'carga1',warehouseId:'w1',quantity:2,kg:800,litres:1800}]}],selectedTrip:'t1',quotes:[],remissions:[],invoices:[],fuel:[],maintenances:[],projects:[],incidents:[],audit:[],settings:{staleSeconds:120,retentionDays:null,intervalSeconds:30}})}
function demoCargo(){
  return [
    {id:'carga1',name:'Pallet de alimentos',warehouseId:'w1',quantity:24,kg:800,litres:1800},
    {id:'carga2',name:'Pallet de insumos',warehouseId:'w1',quantity:36,kg:450,litres:1200},
    {id:'carga3',name:'Cajón industrial',warehouseId:'w2',quantity:15,kg:1200,litres:2400}
  ];
}
function futureDate(days){
  return new Date(Date.now()+days*86400000).toISOString().slice(0,10);
}
function migrate(state){
  state.vehicleTypes??=[{id:'vt1',name:'Tractocamión'},{id:'vt2',name:'Camión rígido'}];
  state.cargoStock??=demoCargo();
  state.manifests??=[];
  for(const vehicle of state.vehicles){
    vehicle.plate=vehicle.plate.replace(/^([A-Z]{3})(\d{3})$/,'$1-$2');
    const rigid=vehicle.type==='Camión rígido';
    vehicle.capacityKg??=rigid?10000:30000;
    vehicle.capacityLitres??=rigid?35000:75000;
    vehicle.mechanics??={brakes:'Operativo',tires:'Operativo',oil:'Operativo'};
    vehicle.soatUntil??=futureDate(180);
    vehicle.rtmUntil??=futureDate(120);
  }
  return state;
}
function vehicleBlocks(vehicle,date=day()){
  const blocks=[];
  if(!vehicle.soatUntil || vehicle.soatUntil<date)blocks.push('SOAT vencido o sin vigencia');
  if(!vehicle.rtmUntil || vehicle.rtmUntil<date)blocks.push('RTM vencida o sin vigencia');
  if(Object.values(vehicle.mechanics).includes('Fuera de servicio'))blocks.push('Componente mecánico fuera de servicio');
  return blocks;
}
function manifestFor(state,tripId){
  return state.manifests.find(manifest=>manifest.tripId===tripId);
}
function cargoAvailable(state,cargoId){
  const cargo=find(state.cargoStock,cargoId,'Mercancía');
  const assigned=state.manifests.reduce((sum,manifest)=>sum+manifest.lines
    .filter(line=>line.cargoId===cargoId).reduce((qty,line)=>qty+line.quantity,0),0);
  return cargo.quantity-assigned;
}
function cargoLoad(manifest){
  return (manifest?.lines||[]).reduce((load,line)=>({
    kg:load.kg+line.kg*line.quantity,
    litres:load.litres+line.litres*line.quantity
  }),{kg:0,litres:0});
}
function checkCapacity(vehicle,load){
  if(load.kg>vehicle.capacityKg || load.litres>vehicle.capacityLitres)
    throw Error('La carga supera la capacidad del vehículo en toneladas o m³.');
}
function ensureRoadworthy(vehicle,date=day()){
  const blocks=vehicleBlocks(vehicle,date);
  if(blocks.length)throw Error(vehicle.plate+' bloqueado. '+blocks.join(' · ')+'.');
}
function routeProgress(trip){
  const index=Math.min(route.length-1,Math.max(0,latestSession(trip)?.last?.index??trip.routeIndex??0));
  return {index,percent:Math.round(index*100/(route.length-1)),checkpoint:checkpoints[index]};
}
function loadable(trip){return ['Asignado','Despachado'].includes(trip.status)&&!trip.started;}
const rules={fuecPreview:['admin','supervisor','auditor'],fuecDownload:['admin','supervisor','auditor'],fuecPrint:['admin','supervisor','auditor'],assignCargo:['admin','supervisor'],releaseCargo:['admin','supervisor'],dispatch:['admin','supervisor'],saveVehicleType:['admin'],saveItem:['admin'],saveSupplier:['admin'],saveWarehouse:['admin'],saveVehicle:['admin','supervisor'],saveDriver:['admin'],assign:['admin','supervisor'],movement:['admin','supervisor'],trip:['admin','supervisor'],reassign:['admin','supervisor'],selectTrip:['admin','supervisor','driver'],start:['admin','supervisor','driver'],point:['admin','supervisor','driver'],network:['admin','supervisor','driver'],permission:['admin','supervisor','driver'],signal:['admin','supervisor','driver'],stale:['admin','supervisor'],end:['admin','supervisor','driver'],deliver:['admin','supervisor','driver'],document:['admin','supervisor'],odometer:['admin','supervisor','driver'],fuel:['admin','supervisor','driver'],maintenance:['admin','supervisor'],executeMaintenance:['admin','supervisor'],project:['admin','supervisor'],projectExpense:['admin','supervisor'],incident:['admin','supervisor','driver'],reviewIncident:['admin','supervisor'],quote:['admin'],acceptQuote:['admin'],remission:['admin'],invoice:['admin','accountant'],support:['admin','accountant'],settings:['admin'],exception:['admin','supervisor']};
function allowed(role,action){return (rules[action]||[]).includes(role)}
function required(v,name){v=String(v??'').trim();if(!v)throw Error('Falta '+name+'.');if(v.length>200)throw Error(name+': máximo 200 caracteres.');return v}
function num(v,name,min=0){const n=Number(v);if(v===''||v==null||!Number.isFinite(n)||n<min)throw Error(name+' debe ser un número válido mayor o igual a '+min+'.');return n}
function dateValue(v){v=String(v||day());if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||Number.isNaN(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw Error('Fecha no válida.');return v}
function find(list,id,label){const o=list.find(o=>o.id===id);if(!o)throw Error((label||'Registro')+' no encontrado.');return o}
function stock(s,item,warehouse){return s.movements.filter(m=>m.itemId===item&&m.warehouseId===warehouse).reduce((a,m)=>a+(m.type==='Entrada'?m.qty:-m.qty),0)}
function latestSession(t){return t.sessions[t.sessions.length-1]||null}
function active(t){return ['Preparando','En viaje'].includes(t.status)}
function sessionState(s,t){const v=latestSession(t);if(!v)return t.status;if(!active(t))return t.status;if(!v.permission)return 'Sin permiso';if(!v.signal)return 'Sin posición';if(!v.last||v.age>s.settings.staleSeconds)return 'Desactualizado';return v.network?'Activo':'Sin conexión'}
function range(date,f={}){return (!f.from||date>=f.from)&&(!f.to||date<=f.to)}
function vehicleCosts(s,id,f={}){
 const consumptions=s.movements.filter(m=>m.vehicleId===id&&range(m.date,f)),fuel=s.fuel.filter(m=>m.vehicleId===id&&range(m.date,f)),maintenance=s.maintenances.filter(m=>m.vehicleId===id&&m.status==='Ejecutado'&&range(m.executedDate||m.date,f));
 const driverDays=new Map();s.trips.filter(t=>t.started&&range(t.date,f)).forEach(t=>t.sessions.forEach(v=>{const key=v.driverId+'|'+t.date;if(!driverDays.has(key))driverDays.set(key,{driverId:v.driverId,date:t.date,monthly:v.monthly??t.driverMonthly,vehicles:new Set()});driverDays.get(key).vehicles.add(v.vehicleId)}));
 const staff=[...driverDays.values()].filter(x=>x.vehicles.has(id)).reduce((sum,x)=>{const d=find(s.drivers,x.driverId);const date=new Date(x.date+'T12:00:00Z');return sum+(x.monthly??d.monthly)/new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate()/x.vehicles.size},0);
 return {Combustible:fuel.reduce((a,x)=>a+x.total,0),Repuestos:consumptions.reduce((a,x)=>a+x.value,0),'Mano de obra':maintenance.reduce((a,x)=>a+x.labor,0),Conductor:staff};
}
function totals(s,id,f={}){const income=s.invoices.filter(x=>x.vehicleId===id&&range(x.date,f)).reduce((a,x)=>a+x.amount,0),costs=vehicleCosts(s,id,f),cost=Object.values(costs).reduce((a,b)=>a+b,0);return {income,cost,costs,profit:income-cost}}
function matchingTrips(s,role,driverId){return s.trips.filter(t=>role!=='driver'||t.driverId===driverId)}
function reduce(previous,action,p={},ctx={role:'admin',driverId:'d1'}){
 if(!allowed(ctx.role,action))throw Error('La vista de rol no permite esta acción.');const s=migrate(clone(previous));const id=prefix=>prefix+(++s.seq);const dt=dateValue(p.date);let result={};
 const trip=()=>{const t=find(s.trips,p.tripId||s.selectedTrip,'Viaje');if(ctx.role==='driver'&&t.driverId!==ctx.driverId)throw Error('Ese viaje no está asignado a este conductor.');return t};
 const checkBusy=(vehicleId,driverId,except)=>{if(s.trips.some(t=>t.id!==except&&(active(t)||t.status==='Despachado')&&(t.vehicleId===vehicleId||t.driverId===driverId)))throw Error('El vehículo o conductor ya tiene un viaje activo.');};
 const event=(t,text)=>t.events.unshift({at:now(),text});
 const point=(t,v)=>{if(!active(t))throw Error('El viaje no admite nuevas capturas.');if(!v.permission||!v.signal)throw Error('No se captura sin permiso y posición válida.');const time=p.capturedAt||now();if(Date.parse(time)<Date.parse(v.started)||Number.isNaN(Date.parse(time)))throw Error('Punto fuera de la ventana de seguimiento.');const pointId=p.pointId||id('pt');if(v.points.some(x=>x.id===pointId)||v.queue.some(x=>x.id===pointId))return;const pt={id:pointId,capture:time,received:null,index:Math.min(Math.max(t.routeIndex,v.queue.at(-1)?.index??0)+1,route.length-1),source:v.source,precision:25};if(v.network){pt.received=now();v.points.push(pt);if(!v.last||pt.capture>=v.last.capture){v.last=pt;v.age=0;t.routeIndex=pt.index}}else{if(v.queue.length>=2880)throw Error('Cola de prueba llena: pérdida de captura registrada en la demo al reintentar.');v.queue.push(pt)}event(t,v.network?'Posición simulada recibida':'Posición simulada pendiente en cola');};
 switch(action){
 case 'saveVehicleType':case 'saveSupplier':case 'saveWarehouse':case 'saveItem':case 'saveVehicle':case 'saveDriver':{
  const type={saveVehicleType:'vehicleTypes',saveSupplier:'suppliers',saveWarehouse:'warehouses',saveItem:'items',saveVehicle:'vehicles',saveDriver:'drivers'}[action];const list=s[type];let o=p.id?find(list,p.id):{id:id(type[0])};
  if(action==='saveVehicle'){
    const raw=required(p.plate,'placa').toUpperCase();
    if(!/^[A-Z]{3}-?\d{3}$/.test(raw))throw Error('Placa de ejemplo: ABC-123.');
    const plate=raw.replace(/^([A-Z]{3})(\d{3})$/,'$1-$2');
    if(list.some(v=>v.id!==o.id&&v.plate===plate))throw Error('La placa ya existe.');
    const km=num(p.km,'Kilometraje');
    if(p.id&&km<o.km)throw Error('El kilometraje no puede retroceder.');
    const typeName=required(p.type,'tipo');
    const mechanics={};
    for(const key of ['brakes','tires','oil']){
      const condition=p[key]??o.mechanics?.[key]??'Operativo';
      if(!conditions.includes(condition))throw Error('Estado mecánico no válido.');
      mechanics[key]=condition;
    }
    const defaults=typeName==='Camión rígido'?[10000,35000]:[30000,75000];
    const capacityKg=p.capacityTons===undefined?o.capacityKg??defaults[0]:Math.round(num(p.capacityTons,'Capacidad en toneladas',.001)*1000);
    const capacityLitres=p.capacityM3===undefined?o.capacityLitres??defaults[1]:Math.round(num(p.capacityM3,'Capacidad en m³',.001)*1000);
    if(!Number.isSafeInteger(capacityKg)||!Number.isSafeInteger(capacityLitres))throw Error('Capacidad fuera de rango.');
    const soatUntil=dateValue(p.soatUntil??o.soatUntil??futureDate(180));
    const rtmUntil=dateValue(p.rtmUntil??o.rtmUntil??futureDate(120));
    const next={plate,type:typeName,theory:num(p.theory,'Rendimiento',.01),km,capacityKg,capacityLitres,mechanics,soatUntil,rtmUntil};
    for(const t of s.trips.filter(t=>t.vehicleId===o.id&&!['Cerrado','Cancelado'].includes(t.status))){
      checkCapacity(next,cargoLoad(manifestFor(s,t.id)));
    }
    Object.assign(o,next);
  }
  else if(action==='saveDriver')Object.assign(o,{name:required(p.name,'nombre'),monthly:num(p.monthly,'Costo mensual')});
  else{const name=required(p.name,'nombre');if(list.some(x=>x.id!==o.id&&x.name.toLowerCase()===name.toLowerCase()))throw Error('Ya existe un registro con ese nombre.');o.name=name;if(action==='saveSupplier')o.reference=required(p.reference,'referencia');if(action==='saveItem'){find(s.suppliers,p.supplierId,'Proveedor');o.supplierId=p.supplierId;o.cost=num(p.cost,'Costo unitario',.01)}}
  if(!p.id)list.push(o);result.id=o.id;break;
 }
 case 'assign':{find(s.drivers,p.driverId,'Conductor');find(s.vehicles,p.vehicleId,'Vehículo');if(s.assignments.some(a=>a.driverId===p.driverId&&a.vehicleId===p.vehicleId&&!a.end))throw Error('La asignación ya existe.');s.assignments.push({id:id('a'),driverId:p.driverId,vehicleId:p.vehicleId,date:dt});break}
 case 'movement':{find(s.warehouses,p.warehouseId,'Bodega');const item=find(s.items,p.itemId,'Artículo');if(!['Entrada','Salida','Consumo'].includes(p.type))throw Error('Tipo de movimiento no válido.');const qty=num(p.qty,'Cantidad',.01),cost=p.type==='Entrada'?num(p.cost,'Costo unitario',.01):item.cost;if(p.type!=='Entrada'&&stock(s,item.id,p.warehouseId)<qty)throw Error('Existencias insuficientes en la bodega seleccionada.');if(p.type!=='Entrada')find(s.vehicles,p.vehicleId,'Vehículo');if(p.tripId){const t=find(s.trips,p.tripId);if(t.vehicleId!==p.vehicleId)throw Error('El consumo y viaje deben usar el mismo vehículo.')}s.movements.push({id:id('m'),date:dt,type:p.type,itemId:item.id,warehouseId:p.warehouseId,qty,cost,value:qty*cost,vehicleId:p.type==='Entrada'?null:p.vehicleId,tripId:p.tripId||null});break}
 case 'assignCargo':{
   const t=trip();
   if(!loadable(t))throw Error('La carga solo se ajusta antes de iniciar el recorrido.');
   const vehicle=find(s.vehicles,t.vehicleId,'Vehículo');
   ensureRoadworthy(vehicle,t.date>day()?t.date:day());
   const cargo=find(s.cargoStock,p.cargoId,'Mercancía');
   const quantity=num(p.quantity,'Unidades',1);
   if(!Number.isSafeInteger(quantity))throw Error('Usa un número entero de unidades.');
   if(quantity>cargoAvailable(s,cargo.id))throw Error('Mercancía insuficiente en la bodega.');
   let manifest=manifestFor(s,t.id);
   if(!manifest){
     manifest={id:id('MC-'),tripId:t.id,vehicleId:t.vehicleId,lines:[]};
     s.manifests.push(manifest);
   }
   const line=manifest.lines.find(line=>line.cargoId===cargo.id);
   if(line)line.quantity+=quantity;
   else manifest.lines.push({cargoId:cargo.id,warehouseId:cargo.warehouseId,quantity,kg:cargo.kg,litres:cargo.litres});
   checkCapacity(vehicle,cargoLoad(manifest));
   event(t,quantity+' × '+cargo.name+' asignados al manifiesto '+manifest.id);
   result.id=manifest.id;
   break;
 }
 case 'releaseCargo':{
   const t=trip();
   if(!loadable(t))throw Error('La carga ya salió de bodega.');
   const manifest=manifestFor(s,t.id);
   if(!manifest?.lines.some(line=>line.cargoId===p.cargoId))throw Error('La línea de carga no existe.');
   manifest.lines=manifest.lines.filter(line=>line.cargoId!==p.cargoId);
   if(!manifest.lines.length)s.manifests=s.manifests.filter(entry=>entry.id!==manifest.id);
   event(t,'Carga liberada y devuelta a existencias disponibles.');
   break;
 }
 case 'trip':case 'dispatch':{
   find(s.drivers,p.driverId,'Conductor');const vehicle=find(s.vehicles,p.vehicleId,'Vehículo');
   if(action==='dispatch'){ensureRoadworthy(vehicle,dt>day()?dt:day());checkBusy(p.vehicleId,p.driverId);}
const orders=required(p.orders,'pedidos').split(',').map(x=>x.trim()).filter(Boolean);if(!orders.length)throw Error('Indica al menos un pedido.');if(new Set(orders).size!==orders.length)throw Error('Los pedidos deben ser distintos.');const t={id:id('t'),code:'VJ-'+String(s.seq).padStart(3,'0'),origin:required(p.origin,'origen'),destination:required(p.destination,'destino'),driverId:p.driverId,vehicleId:p.vehicleId,date:dt,status:action==='dispatch'?'Despachado':'Asignado',dispatchedAt:action==='dispatch'?now():null,orders:orders.map(x=>({id:x,delivered:false})),documents:[],sessions:[],events:[],routeIndex:0};if(t.dispatchedAt)event(t,'Despacho registrado; pendiente de inicio por el conductor.');s.trips.push(t);s.selectedTrip=t.id;result.id=t.id;break}
 case 'selectTrip':{const t=trip();s.selectedTrip=t.id;break}
 case 'start':{const t=trip();if(active(t))throw Error('La sesión ya está activa; no se crea otra.');if(!['Asignado','Despachado'].includes(t.status))throw Error('Solo se inicia un viaje asignado o despachado.');checkBusy(t.vehicleId,t.driverId,t.id);const vehicle=find(s.vehicles,t.vehicleId,'Vehículo');ensureRoadworthy(vehicle,t.date>day()?t.date:day());checkCapacity(vehicle,cargoLoad(manifestFor(s,t.id)));if(p.permission!=='Sí'||p.basis!=='Sí'||p.identity!=='Sí')throw Error('Faltan permiso, información/base habilitante o identidad verificada en la simulación.');t.status='En viaje';t.preparedAt=now();t.started=t.preparedAt;t.driverMonthly=find(s.drivers,t.driverId).monthly;t.sessions.push({id:id('s'),started:t.started,ended:null,source:id('dispositivo-'),driverId:t.driverId,vehicleId:t.vehicleId,monthly:t.driverMonthly,permission:true,signal:true,network:true,age:0,points:[],queue:[],last:null});point(t,latestSession(t));event(t,'Inicio confirmado con pedidos y permisos de prueba');break}
 case 'point':{const t=trip(),v=latestSession(t);if(!v)throw Error('Prepara e inicia el viaje primero.');point(t,v);break}
 case 'network':case 'permission':case 'signal':case 'stale':{const t=trip(),v=p.sessionId?find(t.sessions,p.sessionId,'Sesión'):latestSession(t);if(!v||(!active(t)&&action!=='network'))throw Error('Se necesita una sesión activa.');if(action==='network'){v.network=!v.network;if(v.network){for(const pt of v.queue){if(v.ended&&Date.parse(pt.capture)>Date.parse(v.ended)){event(t,'Punto descartado: captura posterior al cierre');continue}if(!v.points.some(x=>x.id===pt.id)){pt.received=now();v.points.push(pt);if(!v.last||pt.capture>=v.last.capture){v.last=pt;if(v===latestSession(t))t.routeIndex=pt.index}}}v.queue=[]}}if(action==='permission')v.permission=!v.permission;if(action==='signal')v.signal=!v.signal;if(action==='stale')v.age=s.settings.staleSeconds+1;event(t,'Cambio simulado: '+action+' · '+sessionState(s,t));break}
 case 'deliver':{const t=trip();if(!active(t))throw Error('El viaje debe estar en ejecución.');find(t.orders,p.orderId,'Pedido').delivered=true;event(t,'Pedido '+p.orderId+' entregado; el seguimiento continúa hasta el cierre del viaje');break}
 case 'end':{const t=trip();if(p.status==='Cancelado'&&loadable(t)&&ctx.role!=='driver'){s.manifests=s.manifests.filter(m=>m.tripId!==t.id);t.status='Cancelado';t.ended=now();event(t,'Despacho cancelado; carga liberada a bodega.');break}if(!active(t))throw Error('No hay un viaje activo para cerrar.');if(!['Cerrado','Cancelado'].includes(p.status))throw Error('Estado final inválido.');t.status=p.status;t.ended=now();latestSession(t).ended=t.ended;event(t,'Fin de captura: '+p.status);break}
 case 'reassign':{const t=trip();if(['Cerrado','Cancelado'].includes(t.status))throw Error('El viaje finalizado conserva sus asignaciones históricas.');find(s.drivers,p.driverId);const vehicle=find(s.vehicles,p.vehicleId,'Vehículo');checkBusy(p.vehicleId,p.driverId,t.id);ensureRoadworthy(vehicle,t.date>day()?t.date:day());const manifest=manifestFor(s,t.id);checkCapacity(vehicle,cargoLoad(manifest));if(manifest)manifest.vehicleId=vehicle.id;if(active(t)){latestSession(t).ended=now();t.status='Asignado'}t.driverId=p.driverId;t.vehicleId=p.vehicleId;event(t,'Reasignación: fuente anterior cerrada; exige un nuevo inicio controlado');break}
 case 'fuecPreview':case 'fuecDownload':case 'fuecPrint':{trip();break}
 case 'document':{const t=trip();t.documents.push({id:id('doc'),name:required(p.name,'nombre de soporte'),reference:required(p.reference,'referencia de soporte'),date:dt});event(t,'Documento de ejemplo asociado al viaje');break}
 case 'odometer':{const v=find(s.vehicles,p.vehicleId);if(ctx.role==='driver'&&!s.trips.some(t=>t.driverId===ctx.driverId&&t.vehicleId===v.id&&active(t)))throw Error('Vehículo fuera de tu viaje activo.');const km=num(p.km,'Kilometraje');if(km<v.km)throw Error('El kilometraje no puede retroceder.');v.km=km;break}
 case 'fuel':{const t=trip(),v=find(s.vehicles,t.vehicleId);if(ctx.role==='driver'&&!active(t))throw Error('Registra combustible durante tu viaje activo.');const km=num(p.km,'Kilometraje');if(km<v.km)throw Error('El kilometraje no puede retroceder.');const gallons=num(p.gallons,'Galones',.01),total=num(p.total,'Valor pagado',.01);s.fuel.push({id:id('f'),date:dt,tripId:t.id,vehicleId:v.id,driverId:t.driverId,gallons,total,km,distance:km-v.km});v.km=km;break}
 case 'maintenance':{find(s.vehicles,p.vehicleId);if(!['Preventivo','Correctivo'].includes(p.type))throw Error('Tipo de mantenimiento inválido.');s.maintenances.push({id:id('mt'),vehicleId:p.vehicleId,date:dt,dueDate:dateValue(p.dueDate),dueKm:num(p.dueKm,'Kilometraje objetivo'),type:p.type,description:required(p.description,'descripción'),status:'Programado',labor:0});break}
 case 'executeMaintenance':{const m=find(s.maintenances,p.id);if(m.status==='Ejecutado')throw Error('Mantenimiento ya ejecutado.');m.status='Ejecutado';m.executedDate=dt;m.labor=num(p.labor,'Mano de obra');break}
 case 'project':{find(s.vehicles,p.vehicleId);s.projects.push({id:id('cap'),vehicleId:p.vehicleId,name:required(p.name,'proyecto'),budget:num(p.budget,'Presupuesto',.01),expenses:[]});break}
 case 'projectExpense':{const pr=find(s.projects,p.id),movement=find(s.movements,p.movementId,'Consumo');if(movement.type==='Entrada'||movement.vehicleId!==pr.vehicleId)throw Error('Selecciona un consumo del vehículo del proyecto.');if(pr.expenses.includes(movement.id))throw Error('Ese consumo ya está asociado al proyecto.');pr.expenses.push(movement.id);break}
 case 'incident':{
   const t=trip();
   if(!active(t))throw Error('Reporta la novedad durante un viaje activo.');
   const type=p.type??'Otra';
   if(!incidentTypes.includes(type))throw Error('Tipo de novedad no válido.');
   const description=required(p.description,'novedad'), checkpoint=routeProgress(t).checkpoint;
   s.incidents.push({id:id('inc'),tripId:t.id,driverId:t.driverId,vehicleId:t.vehicleId,date:dt,at:now(),type,checkpoint,description,status:'Pendiente de revisión',review:null});
   event(t,'Novedad de '+type+' en '+checkpoint+': '+description);
   break;
 }
 case 'reviewIncident':{const i=find(s.incidents,p.id);i.status='Revisado';i.review=required(p.review,'análisis humano');break}
 case 'quote':{const t=trip();s.quotes.push({id:id('cot'),tripId:t.id,vehicleId:t.vehicleId,service:required(p.service,'servicio'),amount:num(p.amount,'Valor del servicio',.01),status:'Pendiente',date:dt});break}
 case 'acceptQuote':{const q=find(s.quotes,p.id);q.status='Aceptada';break}
 case 'remission':{const q=find(s.quotes,p.id);if(q.status!=='Aceptada')throw Error('Primero acepta la cotización.');const existing=s.remissions.find(x=>x.quoteId===q.id);if(existing){result.id=existing.id;break}s.remissions.push({id:id('rem'),quoteId:q.id,tripId:q.tripId,vehicleId:q.vehicleId,amount:q.amount,date:dt});break}
 case 'invoice':{const rem=find(s.remissions,p.id);const existing=s.invoices.find(x=>x.remissionId===rem.id);if(existing){result.id=existing.id;break}s.invoices.push({id:id('fac'),remissionId:rem.id,tripId:rem.tripId,vehicleId:rem.vehicleId,amount:rem.amount,date:dt,support:null});break}
 case 'support':{const invoice=find(s.invoices,p.id);invoice.support=required(p.reference,'soporte');break}
 case 'settings':{s.settings.intervalSeconds=num(p.intervalSeconds,'Intervalo',10);s.settings.staleSeconds=num(p.staleSeconds,'Umbral de frescura',30);s.settings.retentionDays=p.retentionDays?num(p.retentionDays,'Días de retención',1):null;break}
 case 'exception':{const t=trip();event(t,'Salida excepcional documentada sin habilitar captura: '+required(p.reason,'motivo'));break}
 default:throw Error('Acción no implementada.');
 }
 s.audit.unshift({id:id('audit'),at:now(),role:ctx.role,action,detail:JSON.stringify(p)});return {state:s,result};
}
return {initial,reduce,allowed,stock,totals,vehicleCosts,latestSession,sessionState,active,matchingTrips,route,day,now,migrate,conditions,incidentTypes,vehicleBlocks,manifestFor,cargoAvailable,cargoLoad,routeProgress,loadable};
});
