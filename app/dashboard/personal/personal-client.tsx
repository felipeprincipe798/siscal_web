"use client";

import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { GenericDataTable } from "@/components/generic-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Personal } from "./actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Power, PowerOff, Plus, KeyRound } from "lucide-react";

const defaultFormValues = {
  vDNI: "",
  vAPELLIDOS: "",
  vNOMBRES: "",
  vCONDICION_LABORAL: "",
  vCARGO: "",
  vDEPARTAMENTO: "",
  vSERVICIO: "",
};

export function PersonalClient() {
  const [personalList, setPersonalList] = useState<Personal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedPersonal, setSelectedPersonal] = useState<Personal | null>(null);
  const [formValues, setFormValues] = useState(defaultFormValues);
  const [isSaving, setIsSaving] = useState(false);

  const fetchPersonal = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/dashboard/personal", { cache: "no-store" });
      const result = await response.json();

      if (!result.success) {
        setError(result.error || "No se pudo cargar la lista de personal.");
        setPersonalList([]);
      } else {
        setPersonalList(result.data ?? []);
      }
    } catch (err) {
      console.error(err);
      setError("Error de conexión con el servidor.");
      setPersonalList([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPersonal();
  }, []);

  const openSheet = (personal?: Personal) => {
    if (personal) {
      setSelectedPersonal(personal);
      setFormValues({
        vDNI: personal.vDNI,
        vAPELLIDOS: personal.vAPELLIDOS,
        vNOMBRES: personal.vNOMBRES,
        vCONDICION_LABORAL: personal.vCONDICION_LABORAL,
        vCARGO: personal.vCARGO,
        vDEPARTAMENTO: personal.vDEPARTAMENTO,
        vSERVICIO: personal.vSERVICIO,
      });
    } else {
      setSelectedPersonal(null);
      setFormValues(defaultFormValues);
    }
    setSheetOpen(true);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setSelectedPersonal(null);
    setFormValues(defaultFormValues);
  };

  const handleChange = (field: keyof typeof defaultFormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggleStatus = async (dni: string, currentStatus: boolean) => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/dashboard/personal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni }),
      });
      const result = await response.json();

      if (!result.success) {
        const message = result.error || "No se pudo cambiar el estado.";
        setError(message);
        toast.error(message);
      } else {
        const successMessage = currentStatus ? "Personal desactivado correctamente." : "Personal activado correctamente.";
        toast.success(successMessage);
      }
    } catch (err) {
      console.error(err);
      const message = "Error al cambiar el estado.";
      setError(message);
      toast.error(message);
    } finally {
      await fetchPersonal();
    }
  };

  const handleResetPassword = async (dni: string) => {
    const confirmed = window.confirm(`Se reseteara la contraseña del usuario ${dni} al mismo DNI. ¿Desea continuar?`);
    if (!confirmed) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch("/api/dashboard/personal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni, operation: "reset-password" }),
      });

      const result = await response.json();
      if (!result.success) {
        const message = result.error || "No se pudo resetear la contraseña.";
        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Contraseña reseteada correctamente. La clave ahora es el DNI.");
    } catch (err) {
      console.error(err);
      const message = "Error al resetear la contraseña.";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePassword = async (dni: string) => {
    const newPassword = window.prompt(`Ingrese la nueva contraseña para ${dni}:`);
    if (newPassword === null) {
      return;
    }

    const password = newPassword.trim();
    if (!password) {
      toast.error("Debe ingresar una contraseña válida.");
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch("/api/dashboard/personal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni, operation: "update-password", password }),
      });

      const result = await response.json();
      if (!result.success) {
        const message = result.error || "No se pudo actualizar la contraseña.";
        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Contraseña actualizada correctamente.");
    } catch (err) {
      console.error(err);
      const message = "Error al actualizar la contraseña.";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePersonal = async () => {
    if (!formValues.vDNI || !formValues.vAPELLIDOS || !formValues.vNOMBRES) {
      setError("DNI, apellidos y nombres son obligatorios.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      const response = await fetch("/api/dashboard/personal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formValues,
          action: selectedPersonal ? "update" : "create",
          originalDni: selectedPersonal?.vDNI,
        }),
      });

      const result = await response.json();
      if (!result.success) {
        const message = result.error || "No se pudo guardar el personal.";
        setError(message);
        toast.error(message);
        return;
      }

      const successMessage = selectedPersonal ? "Personal actualizado correctamente." : "Personal creado correctamente.";
      toast.success(successMessage);
      closeSheet();
      await fetchPersonal();
    } catch (err) {
      console.error(err);
      setError("Error al guardar el personal.");
    } finally {
      setIsSaving(false);
    }
  };

  const columns = useMemo<ColumnDef<Personal>[]>(
    () => [
      {
        accessorKey: "vDNI",
        header: "DNI",
      },
      {
        accessorKey: "vNOMBRES",
        header: "Nombre Completo",
        cell: ({ row }) => `${row.original.vAPELLIDOS}, ${row.original.vNOMBRES}`,
      },
      {
        accessorKey: "vCARGO",
        header: "Cargo",
      },
      {
        accessorKey: "vDEPARTAMENTO",
        header: "Departamento",
      },
      {
        accessorKey: "bESTADO",
        header: "Estado",
        cell: ({ row }) => {
          const status = Boolean(row.getValue("bESTADO"));
          return (
            <Badge variant={status ? "default" : "destructive"}>
              {status ? "Activo" : "Inactivo"}
            </Badge>
          );
        },
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const personal = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Abrir menú</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => openSheet(personal)}>
                  <Edit className="mr-2 h-4 w-4" /> Editar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleToggleStatus(personal.vDNI, Boolean(personal.bESTADO))}
                  className={Boolean(personal.bESTADO) ? "text-destructive" : "text-green-600"}
                >
                  {Boolean(personal.bESTADO) ? (
                    <><PowerOff className="mr-2 h-4 w-4" /> Desactivar</>
                  ) : (
                    <><Power className="mr-2 h-4 w-4" /> Activar</>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleResetPassword(personal.vDNI)}>
                  <KeyRound className="mr-2 h-4 w-4" /> Resetear contraseña
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleUpdatePassword(personal.vDNI)}>
                  <KeyRound className="mr-2 h-4 w-4" /> Actualizar contraseña
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="flex min-h-full flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mantenimiento de Personal</h1>
          <p className="text-muted-foreground">
            Gestione el personal administrativo y asistencial del hospital.
          </p>
        </div>
        <Button onClick={() => openSheet()}>
          <Plus className="mr-2 h-4 w-4" /> Nuevo Personal
        </Button>
      </div>

      <div className="w-full space-y-4">
        <div className="rounded-lg border bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium">PERSONALES</p>
              <p className="text-3xl font-semibold">{personalList.length}</p>
            </div>
            <div className="text-sm text-muted-foreground">
              {isLoading ? "Cargando..." : "Datos actualizados"}
            </div>
          </div>
          {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
        </div>

        <div className="rounded-md border bg-white p-4 overflow-x-auto">
          <GenericDataTable columns={columns} data={personalList} searchKey="vDNI" />
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="max-w-md">
          <SheetHeader>
            <SheetTitle>{selectedPersonal ? "Editar Personal" : "Nuevo Personal"}</SheetTitle>
            <SheetDescription>
              Complete los datos y guarde los cambios. Los campos con * son obligatorios.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4">
            <div className="grid gap-3">
              <Label htmlFor="dni">DNI *</Label>
              <Input
                id="dni"
                value={formValues.vDNI}
                onChange={(event) => handleChange("vDNI", event.target.value)}
                placeholder="Ingrese DNI"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="apellidos">Apellidos *</Label>
              <Input
                id="apellidos"
                value={formValues.vAPELLIDOS}
                onChange={(event) => handleChange("vAPELLIDOS", event.target.value)}
                placeholder="Ingrese apellidos"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="nombres">Nombres *</Label>
              <Input
                id="nombres"
                value={formValues.vNOMBRES}
                onChange={(event) => handleChange("vNOMBRES", event.target.value)}
                placeholder="Ingrese nombres"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="cargo">Cargo</Label>
              <Input
                id="cargo"
                value={formValues.vCARGO}
                onChange={(event) => handleChange("vCARGO", event.target.value)}
                placeholder="Cargo"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="departamento">Departamento</Label>
              <Input
                id="departamento"
                value={formValues.vDEPARTAMENTO}
                onChange={(event) => handleChange("vDEPARTAMENTO", event.target.value)}
                placeholder="Departamento"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="servicio">Servicio</Label>
              <Input
                id="servicio"
                value={formValues.vSERVICIO}
                onChange={(event) => handleChange("vSERVICIO", event.target.value)}
                placeholder="Servicio"
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="condicion">Condición laboral</Label>
              <Input
                id="condicion"
                value={formValues.vCONDICION_LABORAL}
                onChange={(event) => handleChange("vCONDICION_LABORAL", event.target.value)}
                placeholder="Condición laboral"
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </div>

          <SheetFooter>
            <div className="flex items-center justify-end gap-2">
              <Button variant="secondary" onClick={closeSheet} type="button">
                Cancelar
              </Button>
              <Button onClick={handleSavePersonal} disabled={isSaving}>
                {selectedPersonal ? "Guardar cambios" : "Guardar nuevo"}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
