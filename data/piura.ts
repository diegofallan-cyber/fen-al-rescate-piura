// Catálogo territorial: PCM y anexo del D. S. N.º 149-2026-PCM.
export const DEPARTMENT = "Piura";

export const PIURA = [
  { province: "Piura", city: "Piura", weight: 34, severity: 0.64, districts: ["Piura", "Castilla", "Catacaos", "Cura Mori", "El Tallán", "La Arena", "La Unión", "Las Lomas", "Tambogrande", "Veintiséis de Octubre"] },
  { province: "Ayabaca", city: "Ayabaca", weight: 9, severity: 0.76, districts: ["Ayabaca", "Frías", "Jililí", "Lagunas", "Montero", "Pacaipampa", "Paimas", "Sapillica", "Sícchez", "Suyo"] },
  { province: "Huancabamba", city: "Huancabamba", weight: 9, severity: 0.69, districts: ["Huancabamba", "Canchaque", "El Carmen de la Frontera", "Huarmaca", "Lalaquiz", "San Miguel de El Faique", "Sóndor", "Sondorillo"] },
  { province: "Morropón", city: "Chulucanas", weight: 10, severity: 0.60, districts: ["Chulucanas", "Buenos Aires", "Chalaco", "La Matanza", "Morropón", "Salitral", "San Juan de Bigote", "Santa Catalina de Mossa", "Santo Domingo", "Yamango"] },
  { province: "Paita", city: "Paita", weight: 7, severity: 0.50, districts: ["Paita", "Amotape", "Arenal", "Colán", "La Huaca", "Tamarindo", "Vichayal"] },
  { province: "Sechura", city: "Sechura", weight: 7, severity: 0.67, districts: ["Sechura", "Bellavista de la Unión", "Bernal", "Cristo Nos Valga", "Vice", "Rinconada Llícuar"] },
  { province: "Sullana", city: "Sullana", weight: 16, severity: 0.57, districts: ["Sullana", "Bellavista", "Ignacio Escudero", "Lancones", "Marcavelica", "Miguel Checa", "Querecotillo", "Salitral"] },
  { province: "Talara", city: "Talara", weight: 8, severity: 0.49, districts: ["Pariñas", "El Alto", "La Brea", "Lobitos", "Los Órganos", "Máncora"] },
] as const;

export const districtKey = (province: string, district: string) => `${province}/${district}`;
