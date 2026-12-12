window.REQUIREMENTS = [{"id":1,"text":"El sistema debe permitir crear y mantener un catálogo de artículos (repuestos, insumos) con proveedor y costo asociado."},{"id":2,"text":"El sistema debe permitir crear y mantener un catálogo de proveedores."},{"id":3,"text":"El sistema debe permitir crear bodegas virtuales donde se almacenan artículos."},{"id":4,"text":"El sistema debe registrar movimientos de inventario de tipo entrada, salida o consumo, cada uno valorizado en dinero (no solo en cantidad)."},{"id":5,"text":"El sistema debe permitir asociar una salida de inventario a un vehículo específico (por placa), dejando trazabilidad de qué artículo salió, hacia qué vehículo y por cuánto valor."},{"id":6,"text":"El sistema debe generar reportes de trazabilidad de movimientos de inventario por periodo."},{"id":7,"text":"El sistema debe permitir registrar vehículos con su ficha técnica, incluyendo el rendimiento teórico de combustible (km/ galón) declarado por el fabricante."},{"id":8,"text":"El sistema debe registrar el historial de mantenimientos (correctivos y preventivos) por vehículo, incluyendo repuestos usados y mano de obra (mecánico, eléctrico automotriz, latonería)."},{"id":9,"text":"El sistema debe generar alertas automáticas de próximo mantenimiento, calculadas por kilometraje recorrido o por tiempo transcurrido."},{"id":10,"text":"El sistema debe permitir crear proyectos especiales (tipo \"CAPES\", ej. restauración de un vehículo) con un presupuesto inicial, y comparar el gasto real acumulado contra ese presupuesto."},{"id":11,"text":"El sistema debe permitir registrar el kilometraje recorrido por vehículo (ingreso manual o, a futuro, vía integración con GPS)."},{"id":12,"text":"El sistema debe permitir registrar cada carga de combustible por vehículo (galones/litros, fecha, kilometraje en ese momento)."},{"id":13,"text":"El sistema debe calcular el rendimiento real de combustible (km recorridos / combustible consumido) y compararlo contra el rendimiento teórico de la ficha técnica."},{"id":14,"text":"El sistema debe generar una alerta cuando el rendimiento real se desvíe significativamente del rendimiento teórico."},{"id":15,"text":"El sistema debe permitir registrar conductores como un ítem/servicio, con un costo mensual todo incluido (salario + prestaciones sociales + parafiscales)."},{"id":16,"text":"El sistema debe prorratear diariamente el costo mensual del conductor, para poder calcular rentabilidad por día."},{"id":17,"text":"El sistema debe permitir asignar uno o más vehículos a un conductor (o viceversa, según la operación)."},{"id":18,"text":"El sistema debe generar alertas de seguimiento cuando un conductor presente comportamiento anómalo (ej. mantenimientos correctivos recurrentes con distintos vehículos), sin aplicar penalizaciones automáticas — solo dejar registro para análisis humano."},{"id":19,"text":"El sistema debe permitir calcular el porcentaje de participación del costo del conductor sobre los ingresos generados por su vehículo asignado (referencia del cliente: 40%– 45%)."},{"id":20,"text":"El sistema debe permitir crear cotizaciones de servicios."},{"id":21,"text":"El sistema debe permitir convertir una cotización aceptada en una remisión."},{"id":22,"text":"El sistema debe permitir generar una factura a partir de una remisión, asociándola al vehículo que ejecutó el servicio."},{"id":23,"text":"(a futuro, fuera del MVP): El sistema debe poder integrarse con la DIAN para el envío de la factura electrónica."},{"id":24,"text":"El sistema debe gestionar los viajes con identificador, origen y destino, conductor y vehículo asignados, uno o varios pedidos identificados, estados y marcas temporales de preparación, inicio, cierre o cancelación, documentos y referencias a sesiones de seguimiento. La creación y asignación mínima de viajes y pedidos es dependencia del seguimiento; no presupone construir un WMS completo. (RF-24 ampliado por CR-LOC-2026-11-17)."},{"id":25,"text":"(a futuro, dependiente de reunión con contabilidad): El sistema debe afectar automáticamente las cuentas por pagar a partir de las transacciones registradas (compras de repuestos, mano de obra, pagos a conductores, lavadas, etc.)."},{"id":26,"text":"El sistema debe exponer a contabilidad únicamente la información que afecte caja (transacciones monetarias), separada de la información puramente operativa."},{"id":27,"text":"El sistema debe calcular la rentabilidad por vehículo (ingresos − costos) por periodo."},{"id":28,"text":"El sistema debe generar un pareto de costos por vehículo/periodo, mostrando el porcentaje de participación de cada rubro de costo sobre el total."},{"id":29,"text":"El sistema debe generar un pareto de ingresos por vehículo/periodo."},{"id":30,"text":"El sistema debe generar reporte de consumo de combustible por vehículo y periodo."},{"id":31,"text":"El sistema debe generar reporte de kilómetros recorridos por vehículo y periodo, cruzado con consumo de combustible."},{"id":32,"text":"El sistema debe generar reporte de consumo de repuestos valorizado por vehículo y periodo."},{"id":33,"text":"El sistema debe generar reporte de comportamiento del conductor (tiempos sin actividad justificada, incidencias)."},{"id":34,"text":"El sistema debe generar reporte de facturas sin soporte válido."},{"id":35,"text":"El sistema debe generar reporte del plan de mantenimiento (programado vs. ejecutado)."},{"id":36,"text":"El sistema debe permitir a un rol administrador precargar catálogos maestros (tipos de vehículo, proveedores, artículos), para que otros roles solo seleccionen en lugar de digitar información completa."},{"id":37,"text":"El sistema debe restringir la edición de catálogos maestros únicamente al rol administrador/encargado."},{"id":38,"text":"Seguimiento constante por viaje y pedido El sistema debe iniciar una sesión de seguimiento al confirmar la preparación/inicio de un viaje asignado a un conductor y vehículo y asociado a uno o varios pedidos; debe capturar y transmitir posiciones periódicas mientras la sesión esté activa, y cesar nuevas capturas al cerrar o cancelar ese viaje. Un cierre de un pedido intermedio no termina el seguimiento si continúa el viaje."},{"id":39,"text":"Inicio controlado y excepciones Antes de activar la captura se verifican identidad autenticada, asignación vigente, viaje/pedidos, información sobre el tratamiento, base habilitante documentada y permisos técnicos. Si falta señal, permiso o fuente, se registra incidencia y se informa al conductor y al supervisor. Si la empresa permite salida excepcional, solo un supervisor autorizado la registra con motivo y auditoría; la excepción no habilita captura sin permisos ni base de tratamiento."},{"id":40,"text":"Consulta operativa El supervisor con permiso de monitoreo debe visualizar en mapa o vista accesible equivalente la última posición de cada sesión activa, conductor asignado, vehículo, viaje, pedidos, origen de la posición, precisión, fecha de captura y recepción, antigüedad y estado. No deben mostrarse ubicaciones antiguas como actuales. No se concede acceso por defecto a clientes finales ni a contabilidad."},{"id":41,"text":"Pérdida y recuperación Sin conexión de datos, el dispositivo debe conservar de forma protegida los puntos capturados, con identificador único y hora original, y sincronizarlos al recuperar conexión sin duplicarlos. Sin posición válida se registra ausencia de señal; no se inventan puntos. Los datos tardíos no reemplazan una última posición más reciente. Cola con capacidad provisional de 24 horas al intervalo de prueba; al agotarse, advertir y registrar la pérdida explícitamente."},{"id":42,"text":"Estados e incidencias Mostrar estados diferenciados: preparando, activo con datos recientes, desactualizado, sin posición, sin permiso y cerrado/cancelado. Tras el umbral de frescura sin punto nuevo, mostrar advertencia al monitoreo; no interpretar desconexión como inmovilidad, desvío, manipulación ni conducta culpable."},{"id":43,"text":"Historial y finalización El sistema debe permitir al rol autorizado consultar el recorrido del viaje dentro de la retención configurada, con puntos y vacíos distinguibles. Al cerrar/cancelar o retirar al conductor, detener la captura de esa sesión. Una reasignación crea o transfiere sesiones con marcas temporales sin atribuir puntos a personas incorrectas. Puntos offline capturados antes del cierre pueden sincronizarse después; se rechazan puntos capturados fuera de la ventana válida."},{"id":44,"text":"Visibilidad y auditoría El conductor debe ver cuándo el seguimiento está activo, por qué viaje y el estado de permisos/envío. Auditar inicio, cierre, excepciones, cambios de asignación, consultas de historial, exportaciones y cambios de parámetros. Controles por operación, pertenencia y asignación se aplican en servidor, no solo ocultando pantallas."}];
window.FlotipTrace = {
  "views": {
    "overview": [
      9,
      14,
      16,
      18,
      19,
      24,
      26,
      27,
      28,
      29,
      34,
      35,
      42
    ],
    "trips": [
      5,
      17,
      24,
      38,
      39,
      40,
      43,
      44
    ],
    "driver": [
      11,
      12,
      17,
      18,
      24,
      38,
      39,
      41,
      42,
      44
    ],
    "tracking": [
      18,
      24,
      38,
      39,
      40,
      41,
      42,
      43,
      44
    ],
    "vehicles": [
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      17,
      30,
      31,
      32,
      35
    ],
    "inventory": [
      1,
      2,
      3,
      4,
      5,
      6,
      24
    ],
    "maintenance": [
      4,
      5,
      8,
      9,
      10,
      32,
      35
    ],
    "drivers": [
      15,
      16,
      17,
      18,
      19,
      33
    ],
    "commercial": [
      20,
      21,
      22,
      23,
      24,
      26,
      34
    ],
    "reports": [
      6,
      13,
      16,
      19,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35
    ],
    "catalogs": [
      1,
      2,
      3,
      7,
      15,
      36,
      37
    ],
    "audit": [
      24,
      37,
      43,
      44
    ],
    "requirements": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      38,
      39,
      40,
      41,
      42,
      43,
      44
    ]
  },
  "actions": {
    "saveVehicleType": [
      7,
      36,
      37
    ],
    "saveItem": [
      1,
      36,
      37
    ],
    "saveSupplier": [
      2,
      36,
      37
    ],
    "saveWarehouse": [
      3,
      37
    ],
    "saveVehicle": [
      7,
      11
    ],
    "saveDriver": [
      15,
      16,
      19
    ],
    "assign": [
      17
    ],
    "movement": [
      4,
      5,
      6,
      8,
      32
    ],
    "assignCargo": [
      5,
      24
    ],
    "releaseCargo": [
      5,
      24
    ],
    "trip": [
      17,
      24
    ],
    "dispatch": [
      17,
      24,
      39
    ],
    "reassign": [
      17,
      24,
      43,
      44
    ],
    "selectTrip": [
      24,
      40,
      44
    ],
    "start": [
      24,
      38,
      39,
      42,
      44
    ],
    "point": [
      38,
      40,
      41,
      42
    ],
    "network": [
      41,
      42,
      43,
      44
    ],
    "permission": [
      39,
      42,
      44
    ],
    "signal": [
      39,
      41,
      42
    ],
    "stale": [
      40,
      42
    ],
    "end": [
      24,
      38,
      42,
      43,
      44
    ],
    "deliver": [
      24,
      38
    ],
    "document": [
      24
    ],
    "odometer": [
      11,
      13,
      31
    ],
    "fuel": [
      12,
      13,
      14,
      30,
      31
    ],
    "maintenance": [
      8,
      9,
      35
    ],
    "executeMaintenance": [
      8,
      35
    ],
    "project": [
      10
    ],
    "projectExpense": [
      4,
      10,
      32
    ],
    "incident": [
      18,
      24,
      33,
      42
    ],
    "reviewIncident": [
      18,
      33
    ],
    "quote": [
      20
    ],
    "acceptQuote": [
      20,
      21
    ],
    "remission": [
      21,
      24
    ],
    "invoice": [
      22,
      26,
      27,
      29
    ],
    "support": [
      26,
      34
    ],
    "settings": [
      41,
      42,
      43,
      44
    ],
    "exception": [
      39,
      44
    ],
    "fuecPreview": [
      24,
      44
    ],
    "fuecDownload": [
      24,
      44
    ],
    "fuecPrint": [
      24,
      44
    ]
  },
  "partial": {
    "12": "La demo registra galones.",
    "18": "Novedades y revisión humana. Detección automática de recurrencia pendiente.",
    "26": "Restricción simulada mediante vistas y permisos locales.",
    "33": "Consulta incidencias. Medición automática de tiempos sin actividad pendiente.",
    "38": "Captura simulada por viaje.",
    "39": "Controles y excepciones simulados con datos de prueba.",
    "40": "Mapa esquemático y datos de prueba.",
    "41": "Cola local simulada y sin cifrado.",
    "42": "Estados y antigüedad simulados.",
    "43": "Historial local. Aplicación de la política de retención pendiente.",
    "44": "Auditoría local y permisos simulados."
  },
  "future": [
    23,
    25
  ]
};
