import Dexie, { type Table } from "dexie";

export type OfflineSyncItem = {
  id?: number;
  module: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "UPLOAD";
  endpoint: string;
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  payload?: any;
  fileId?: string;
  createdAt: string;
};

export type PlanSemanalAdjuntoOffline = {
  id: string;
  planSemanalId: string;
  nombreArchivo: string;
  tipoArchivo: string;
  archivo: Blob;
  urlLocal: string;
  pendienteSync: boolean;
  createdAt: string;
};

export class PlanoVaxDB extends Dexie {
  avancesTerreno!: Table<any, string>;
  actividades!: Table<any, string>;
  proyectos!: Table<any, string>;
  tiposCnc!: Table<any, string>;
  planesSemanales!: Table<any, string>;
  planSemanalAdjuntos!: Table<PlanSemanalAdjuntoOffline, string>;
  syncQueue!: Table<OfflineSyncItem, number>;

  constructor() {
    super("PlanoVaxOfflineDB");

    this.version(3).stores({
      avancesTerreno: "id, actividadId, proyectoId, estado",
      actividades: "id, nombre",
      proyectos: "id, nombre",
      tiposCnc: "id, nombre",
      planesSemanales: "id, semana, actividadId, proyectoId, estado",
      planSemanalAdjuntos:
        "id, planSemanalId, nombreArchivo, tipoArchivo, pendienteSync, createdAt",
      syncQueue: "++id, module, action, endpoint, fileId, createdAt",
    });
  }
}

export const db = new PlanoVaxDB();