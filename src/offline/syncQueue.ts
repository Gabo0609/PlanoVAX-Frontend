import { db } from "./db";

const API_URL = "";

export async function addToSyncQueue(item: {
  module: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "UPLOAD";
  endpoint: string;
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  payload?: any;
  fileId?: string;
}) {
  await db.syncQueue.add({
    ...item,
    createdAt: new Date().toISOString(),
  });
}

export async function syncPendingItems() {
  const pendientes = await db.syncQueue.orderBy("createdAt").toArray();

  for (const item of pendientes) {
    try {
      let response: Response;

      if (item.action === "UPLOAD" && item.fileId) {
        const adjunto = await db.planSemanalAdjuntos.get(item.fileId);

        if (!adjunto) {
          if (item.id) await db.syncQueue.delete(item.id);
          continue;
        }

        const formData = new FormData();
        formData.append("archivo", adjunto.archivo, adjunto.nombreArchivo);

        response = await fetch(`${API_URL}${item.endpoint}`, {
          method: item.method,
          body: formData,
        });

        if (!response.ok) {
          throw new Error("No se pudo sincronizar archivo");
        }

        await db.planSemanalAdjuntos.update(adjunto.id, {
          pendienteSync: false,
        });
      } else {
        response = await fetch(`${API_URL}${item.endpoint}`, {
          method: item.method,
          headers: {
            "Content-Type": "application/json",
          },
          body: item.payload ? JSON.stringify(item.payload) : undefined,
        });

        if (!response.ok) {
          throw new Error("No se pudo sincronizar");
        }
      }

      if (item.id) {
        await db.syncQueue.delete(item.id);
      }
    } catch {
      break;
    }
  }
}

export async function getPendingSyncCount() {
  return db.syncQueue.count();
}