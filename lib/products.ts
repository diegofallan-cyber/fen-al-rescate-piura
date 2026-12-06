// El peso relativo describe disponibilidad en la simulación.
export const PRODUCTS = ([
  ["arroz", "Arroz", "Blanco o integral", 1.40],
  ["pastas", "Fideos / pastas", "Tallarín, espagueti o pasta para sopa", 1.32],
  ["avena", "Avena", "En hojuelas", 0.87],
  ["harina", "Harina", "De trigo o maíz", 0.85],
  ["semola", "Sémola", "Sémola", 0.61],
  ["quinua", "Quinua", "Quinua", 0.60],
  ["lentejas", "Lentejas", "Lentejas", 0.95],
  ["menestras", "Frijoles / menestras", "Canario, negro, caballero o alverja partida", 1.07],
  ["garbanzos", "Garbanzos", "Garbanzos", 0.65],
  ["aceite", "Aceite vegetal", "Aceite vegetal", 1.35],
  ["azucar", "Azúcar", "Rubia o blanca", 1.19],
  ["sal", "Sal", "De mesa o yodada", 1.48],
  ["tomate-salsa", "Salsa o puré de tomate", "Salsa o puré de tomate", 0.70],
  ["condimentos", "Vinagre, sillao o condimentos", "Comino, ajo, pimienta, vinagre o sillao", 0.81],
  ["leche", "Leche", "Evaporada, fresca o en polvo", 0.80],
  ["huevos", "Huevos", "Huevos", 0.83],
  ["pollo", "Pollo", "Pollo", 0.71],
  ["res", "Carne de res", "Carne de res", 0.42],
  ["pescado", "Pescado fresco", "Pescado fresco", 0.55],
  ["conserva", "Conserva de pescado", "Atún o sardina", 0.95],
  ["queso", "Queso", "Queso", 0.51],
  ["mantequilla", "Mantequilla o margarina", "Mantequilla o margarina", 0.59],
  ["papa", "Papa", "Papa", 1.03],
  ["camote-yuca", "Camote o yuca", "Camote o yuca", 0.88],
  ["cebolla", "Cebolla", "Cebolla", 1.04],
  ["tomate", "Tomate", "Tomate", 0.78],
  ["zanahoria", "Zanahoria", "Zanahoria", 0.81],
  ["verduras", "Choclo o verduras de estación", "Choclo, zapallo, vainita o arveja verde", 0.81],
  ["limon", "Limón", "Limón", 1.05],
  ["platano", "Plátano", "Plátano", 0.99],
  ["frutas", "Frutas de estación", "Naranja, manzana o papaya", 0.79],
  ["pan", "Pan", "Francés o de molde", 0.95],
  ["agua", "Agua embotellada o filtrada", "Agua embotellada o filtrada", 0.39],
  ["infusiones", "Café, té o infusiones", "Café, té o infusiones", 0.91],
  ["jabon", "Jabón", "De tocador o ropa", 1.12],
  ["pasta-dental", "Pasta dental", "Pasta dental", 0.86],
  ["champu", "Champú", "Champú", 0.68],
  ["papel", "Papel higiénico", "Papel higiénico", 0.90],
  ["detergente", "Detergente", "Detergente", 0.83],
  ["desinfectante", "Lejía, desinfectante o lavavajillas", "Lejía, desinfectante o lavavajillas", 0.64],
] as const).map(([id, name, description, weight]) => ({ id, name, description, weight }));

export const MIN_PRODUCTS = 10;

export const meetsProductMinimum = (productCount: number) => productCount >= MIN_PRODUCTS;

export function evaluateAvailability(available: ReadonlySet<string>) {
  const missing = PRODUCTS.filter(({ id }) => !available.has(id));
  const availableCount = PRODUCTS.length - missing.length;
  return {
    availableCount,
    missing,
    meetsMinimum: meetsProductMinimum(availableCount),
    shortfall: Math.max(0, MIN_PRODUCTS - availableCount),
  };
}
