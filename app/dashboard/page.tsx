export default function Page() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Panel Principal</h1>
        <p className="text-muted-foreground">
          Bienvenido al sistema SISCAL_WEB. Use la barra lateral para gestionar el personal y configurar el sistema.
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Aquí puedes añadir tarjetas de resumen reales más adelante */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="text-sm font-medium text-muted-foreground text-center">Módulo de Personal</div>
          <div className="mt-2 text-2xl font-bold text-center">Activo</div>
        </div>
      </div>
    </div>
  )
}
