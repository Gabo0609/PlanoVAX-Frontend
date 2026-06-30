import { db } from "./db";
import { addToSyncQueue } from "./syncQueue";

const API_URL = "";

export async function cargarAvanceTerrenoOfflineFirst() {
  try {
    const [catalogosRes, avancesRes] = await Promise.all([
      fetch(`${API_URL}/plan-semanal/catalogos`),
      fetch(`${API_URL}/avance-terreno`),
    ]);

    if (!catalogosRes.ok || !avancesRes.ok) {
      throw new Error("Error al cargar desde backend");
    }

    const catalogosJson = await catalogosRes.json();
    const avancesJson = await avancesRes.json();

    const actividades = catalogosJson.data.actividades || [];
    const proyectos = catalogosJson.data.proyectos || [];
    const avances = avancesJson.data || [];

    await db.actividades.clear();
    await db.actividades.bulkPut(actividades);

    await db.proyectos.clear();
    await db.proyectos.bulkPut(proyectos);

    await db.avancesTerreno.clear();
    await db.avancesTerreno.bulkPut(avances);

    return {
      source: "online" as const,
      actividades,
      proyectos,
      avances,
    };
  } catch {
    const [actividades, proyectos, avances] = await Promise.all([
      db.actividades.toArray(),
      db.proyectos.toArray(),
      db.avancesTerreno.toArray(),
    ]);

    return {
      source: "offline" as const,
      actividades,
      proyectos,
      avances,
    };
  }
}

export async function guardarAvanceTerrenoOfflineFirst(payload: any) {
  try {
    const response = await fetch(`${API_URL}/avance-terreno`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Error al guardar avance");
    }

    const data = await response.json();

    await db.avancesTerreno.put(data.data);

    return {
      source: "online" as const,
      data: data.data,
    };
  } catch {
    const actividad = await db.actividades.get(payload.actividadId);
    const proyecto = await db.proyectos.get(payload.proyectoId);

    const offlineId = `offline-${crypto.randomUUID()}`;

    const avanceOffline = {
      id: offlineId,
      ...payload,
      avance: payload.estado === "COMPLETADA" ? 100 : 0,
      actividad,
      proyecto,
      pendienteSync: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.avancesTerreno.put(avanceOffline);

    await addToSyncQueue({
      module: "avance-terreno",
      action: "CREATE",
      endpoint: "/avance-terreno",
      method: "POST",
      payload,
    });

    return {
      source: "offline" as const,
      data: avanceOffline,
    };
  }
}

export async function eliminarAvanceTerrenoOfflineFirst(id: string) {
  if (id.startsWith("offline-")) {
    await db.avancesTerreno.delete(id);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/avance-terreno/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Error al eliminar avance");
    }

    await db.avancesTerreno.delete(id);
  } catch {
    await addToSyncQueue({
      module: "avance-terreno",
      action: "DELETE",
      endpoint: `/avance-terreno/${id}`,
      method: "DELETE",
    });

    await db.avancesTerreno.delete(id);
  }
}