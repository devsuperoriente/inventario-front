export const permissionGroups = [
  {
    label: "Lotes",
    permissions: [
      { id: "lotes:read", label: "Consultar lotes" },
      { id: "lotes:create", label: "Crear lotes" },
      { id: "lotes:update", label: "Modificar lotes" },
      { id: "lotes:delete", label: "Eliminar lotes" },
    ],
  },
  {
    label: "Lotes terminados",
    permissions: [
      { id: "lotes-terminados:read", label: "Consultar lotes terminados" },
      { id: "lotes-terminados:create", label: "Crear lotes terminados" },
      { id: "lotes-terminados:update", label: "Modificar lotes terminados" },
      { id: "lotes-terminados:delete", label: "Eliminar lotes terminados" },
    ],
  },
  {
    label: "Pedidos",
    permissions: [
      { id: "pedidos:read", label: "Consultar pedidos" },
      { id: "pedidos:create", label: "Crear pedidos" },
      { id: "pedidos:update", label: "Modificar pedidos" },
      { id: "pedidos:delete", label: "Eliminar pedidos" },

    ],
  },
  {
    label: "Detalle de pedidos",
    permissions: [
      { id: "detalle-pedidos:read", label: "Consultar detalle de pedidos" },
      { id: "detalle-pedidos:create", label: "Crear detalle de pedidos" },
      { id: "detalle-pedidos:update", label: "Modificar detalle de pedidos" },
      { id: "detalle-pedidos:delete", label: "Eliminar detalle de pedidos" },
    ],
  },
  {
    label: "Producción",
    permissions: [
      { id: "ordenes-produccion:create", label: "Crear órdenes de producción" },
      { id: "ordenes-produccion:read",label: "Consultar órdenes de producción" },
      { id: "ordenes-produccion:update", label: "Modificar órdenes de producción"},
      { id: "ordenes-produccion:delete", label: "Eliminar órdenes de producción"},
    ],
  },
  {
    label: "Productos",
    permissions: [
      { id: "productos:read", label: "Consultar productos" },
      { id: "productos:create", label: "Crear productos" },
      { id: "productos:update", label: "Modificar productos" },
      { id: "productos:delete", label: "Eliminar productos" },
    ],
  },
  {
    label: "Materia prima",
    permissions: [
      { id: "materia-prima:read", label: "Consultar materia prima" },
      { id: "materia-prima:create", label: "Crear materia prima" },
      { id: "materia-prima:update", label: "Modificar materia prima" },
      { id: "materia-prima:delete", label: "Eliminar materia prima" },
    ],
  },
  {
    label: "Recetas",
    permissions: [
      { id: "recetas:read", label: "Consultar recetas" },
      { id: "recetas:create", label: "Crear recetas" },
      { id: "recetas:update", label: "Modificar recetas" },
      { id: "recetas:delete", label: "Eliminar recetas" },
    ],
  },
  {
    label: "Detalle de receta",
    permissions: [
      { id: "detalle-receta:read", label: "Consultar detalle de receta" },
      { id: "detalle-receta:create", label: "Crear detalle de receta" },
      { id: "detalle-receta:update", label: "Modificar detalle de receta" },
      { id: "detalle-receta:delete", label: "Eliminar detalle de receta" },
    ],
  },
  {
    label: "Configuración",
    permissions: [
      { id: "siesa:read", label: "Configuración de SIESA" },
      { id: "siesa:create", label: "Crear configuración de SIESA" },
      { id: "siesa:update", label: "Modificar configuración de SIESA" },
      { id: "siesa:delete", label: "Eliminar configuración de SIESA" },
    ],
  },
];

export const permissionLabels = Object.fromEntries([
  ["*", "Todos los permisos"],
  ...permissionGroups.flatMap((group) =>
    group.permissions.map(({ id, label }) => [id, label]),
  ),
]);
