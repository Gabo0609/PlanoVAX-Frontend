import { db } from "./db";
import { addToSyncQueue } from "./syncQueue";

const API_URL = "";

function calcularAvanceSemanal(avanceProgramado: number, avanceReal: number) {
  if (!avanceProgramado || avanceProgramado <= 0) return 0;

  const porcentaje = Math.round((avanceReal / avanceProgramado) * 100);

  return porcentaje > 100 ? 100 : porcentaje;
}

function calcularEstado(avanceProgramado: number, avanceReal: number) {
  if (avanceProgramado > 0 && avanceReal >= avanceProgramado) {
    return "COMPLETADA";
  }

  if (avanceReal > 0 && avanceReal < avanceProgramado) {
    return "EN_PROCESO";
  }

  return "NO_INICIADA";
}

export async function cargarPlanSemanalOfflineFirst() {
  try {
    const [catalogosRes, planesRes] = await Promise.all([
      fetch(`${API_URL}/plan-semanal/catalogos`),
      fetch(`${API_URL}/plan-semanal`),
    ]);

    if (!catalogosRes.ok || !planesRes.ok) {
      throw new Error("Error al cargar desde backend");
    }

    const catalogosJson = await catalogosRes.json();
    const planesJson = await planesRes.json();

    const actividades = catalogosJson.data.actividades || [];
    const proyectos = catalogosJson.data.proyectos || [];
    const tiposCnc = catalogosJson.data.tiposCnc || [];
    const planes = planesJson.data || [];

    await db.actividades.clear();
    await db.actividades.bulkPut(actividades);

    await db.proyectos.clear();
    await db.proyectos.bulkPut(proyectos);

    await db.tiposCnc.clear();
    await db.tiposCnc.bulkPut(tiposCnc);

    await db.planesSemanales.clear();
    await db.planesSemanales.bulkPut(planes);

    return {
      source: "online" as const,
      actividades,
      proyectos,
      tiposCnc,
      planes,
    };
  } catch {
    const [actividades, proyectos, tiposCnc, planes] = await Promise.all([
      db.actividades.toArray(),
      db.proyectos.toArray(),
      db.tiposCnc.toArray(),
      db.planesSemanales.toArray(),
    ]);

    return {
      source: "offline" as const,
      actividades,
      proyectos,
      tiposCnc,
      planes,
    };
  }
}

export async function guardarPlanSemanalOfflineFirst(payload: any) {
  try {
    const response = await fetch(`${API_URL}/plan-semanal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Error al guardar plan semanal");
    }

    const data = await response.json();

    await db.planesSemanales.put(data.data);

    return {
      source: "online" as const,
      data: data.data,
    };
  } catch {
    const actividad = await db.actividades.get(payload.actividadId);
    const proyecto = await db.proyectos.get(payload.proyectoId);
    const tipoCnc = payload.tipoCncId
      ? await db.tiposCnc.get(payload.tipoCncId)
      : null;

    const offlineId = `offline-plan-${crypto.randomUUID()}`;
    const avanceReal = Number(payload.avanceReal || 0);
    const avanceProgramado = Number(payload.avanceProgramado || 0);

    const planOffline = {
      id: offlineId,
      ...payload,
      avanceProgramado,
      avanceReal,
      actividad,
      proyecto,
      tipoCnc,
      avanceSemanal: calcularAvanceSemanal(avanceProgramado, avanceReal),
      estado: calcularEstado(avanceProgramado, avanceReal),
      totalAdjuntos: 0,
      pendienteSync: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.planesSemanales.put(planOffline);

    await addToSyncQueue({
      module: "plan-semanal",
      action: "CREATE",
      endpoint: "/plan-semanal",
      method: "POST",
      payload,
    });

    return {
      source: "offline" as const,
      data: planOffline,
    };
  }
}

export async function actualizarAvancePlanSemanalOfflineFirst(
  planId: string,
  avanceReal: number
) {
  const plan = await db.planesSemanales.get(planId);

  if (plan) {
    const avanceSemanal = calcularAvanceSemanal(
      plan.avanceProgramado,
      avanceReal
    );

    await db.planesSemanales.update(planId, {
      avanceReal,
      avanceSemanal,
      estado: calcularEstado(plan.avanceProgramado, avanceReal),
      pendienteSync: true,
      updatedAt: new Date().toISOString(),
    });
  }

  if (planId.startsWith("offline-plan-")) return;

  try {
    const response = await fetch(`${API_URL}/plan-semanal/${planId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ avanceReal }),
    });

    if (!response.ok) {
      throw new Error("Error al actualizar avance");
    }
  } catch {
    await addToSyncQueue({
      module: "plan-semanal",
      action: "UPDATE",
      endpoint: `/plan-semanal/${planId}`,
      method: "PUT",
      payload: { avanceReal },
    });
  }
}

export async function eliminarPlanSemanalOfflineFirst(planId: string) {
  await db.planesSemanales.delete(planId);

  if (planId.startsWith("offline-plan-")) return;

  try {
    const response = await fetch(`${API_URL}/plan-semanal/${planId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Error al eliminar plan");
    }
  } catch {
    await addToSyncQueue({
      module: "plan-semanal",
      action: "DELETE",
      endpoint: `/plan-semanal/${planId}`,
      method: "DELETE",
    });
  }
}

export async function guardarFotoPlanSemanalOfflineFirst(
  planSemanalId: string,
  archivo: File
) {
  const id = `foto-plan-${crypto.randomUUID()}`;
  const urlLocal = URL.createObjectURL(archivo);

  await db.planSemanalAdjuntos.put({
    id,
    planSemanalId,
    nombreArchivo: archivo.name,
    tipoArchivo: archivo.type,
    archivo,
    urlLocal,
    pendienteSync: true,
    createdAt: new Date().toISOString(),
  });

  const plan = await db.planesSemanales.get(planSemanalId);

  if (plan) {
    await db.planesSemanales.update(planSemanalId, {
      totalAdjuntos: (plan.totalAdjuntos ?? 0) + 1,
      pendienteSync: true,
      updatedAt: new Date().toISOString(),
    });
  }

  if (!planSemanalId.startsWith("offline-plan-")) {
    await addToSyncQueue({
      module: "plan-semanal",
      action: "UPLOAD",
      endpoint: `/plan-semanal/${planSemanalId}/adjuntos`,
      method: "POST",
      fileId: id,
    });
  }

  return {
    id,
    urlLocal,
  };
}