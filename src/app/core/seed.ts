import { CategoryId, Product } from './models';

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'bebidas', label: 'Bebidas' },
  { id: 'abarrotes', label: 'Abarrotes' },
  { id: 'lacteos', label: 'Lácteos' },
  { id: 'pan', label: 'Pan' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'limpieza', label: 'Limpieza' },
  { id: 'cigarros', label: 'Cigarros' },
  { id: 'recargas', label: 'Recargas' },
];

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id;
}

function item(
  id: string,
  sku: string,
  name: string,
  price: number,
  category: CategoryId,
  stock: number,
  favorite = false,
): Product {
  return { id, sku, name, price, category, stock, favorite };
}

export function seedProducts(): Product[] {
  return [
    item('coca-15', 'BEB-CC15', 'Coca-Cola 1.5 L', 1990, 'bebidas', 24, true),
    item('coca-591', 'BEB-CC591', 'Coca-Cola 591 ml', 1390, 'bebidas', 36),
    item('bilz', 'BEB-BILZ', 'Bilz 1.5 L', 1690, 'bebidas', 18),
    item('kem', 'BEB-KEM', 'Kem 1.5 L', 1690, 'bebidas', 16),
    item('agua', 'BEB-AGUA', 'Cachantun 1.6 L', 990, 'bebidas', 30),
    item('cristal', 'BEB-CRI', 'Cristal lata 470', 1290, 'bebidas', 48),
    item('escudo', 'BEB-ESC', 'Escudo lata 470', 1290, 'bebidas', 36),
    item('arroz', 'ABA-ARR', 'Arroz 1 kg', 1490, 'abarrotes', 20),
    item('aceite', 'ABA-ACE', 'Aceite 1 L', 2790, 'abarrotes', 5),
    item('azucar', 'ABA-AZU', 'Azúcar 1 kg', 1390, 'abarrotes', 16),
    item('fideos', 'ABA-FID', 'Fideos 400 g', 890, 'abarrotes', 24),
    item('atun', 'ABA-ATU', 'Atún en agua', 1290, 'abarrotes', 18),
    item('sal', 'ABA-SAL', 'Sal 1 kg', 590, 'abarrotes', 10),
    item('lentejas', 'ABA-LEN', 'Lentejas 1 kg', 1890, 'abarrotes', 8),
    item('harina', 'ABA-HAR', 'Harina 1 kg', 1190, 'abarrotes', 9),
    item('leche', 'LAC-LEC', 'Leche 1 L', 1290, 'lacteos', 20, true),
    item('huevos', 'LAC-HUE', 'Huevos 12 un', 3490, 'lacteos', 4),
    item('mantequilla', 'LAC-MAN', 'Mantequilla 250 g', 2490, 'lacteos', 6),
    item('yogurt', 'LAC-YOG', 'Yogurt 125 g', 490, 'lacteos', 16),
    item('marraqueta', 'PAN-MAR', 'Marraqueta', 250, 'pan', 40, true),
    item('hallulla', 'PAN-HAL', 'Hallulla', 300, 'pan', 28, true),
    item('molde', 'PAN-MOL', 'Pan de molde', 1890, 'pan', 3),
    item('galletas', 'SNK-GAL', 'Galletas', 990, 'snacks', 14),
    item('ramitas', 'SNK-RAM', 'Ramitas', 790, 'snacks', 18),
    item('super8', 'SNK-S8', 'Super 8', 390, 'snacks', 30),
    item('cafe', 'SNK-CAF', 'Café 50 g', 2490, 'snacks', 8),
    item('te', 'SNK-TE', 'Té 20 bolsas', 990, 'snacks', 10),
    item('detergente', 'LIM-DET', 'Detergente 1 kg', 3990, 'limpieza', 8),
    item('cloro', 'LIM-CLO', 'Cloro 1 L', 990, 'limpieza', 0),
    item('papel', 'LIM-PAP', 'Papel higiénico 4 un', 1890, 'limpieza', 12),
    item('jabon', 'LIM-JAB', 'Jabón barra', 590, 'limpieza', 16),
    item('cigarros', 'CIG-20', 'Cigarros 20', 4500, 'cigarros', 20, true),
    item('encendedor', 'CIG-ENC', 'Encendedor', 700, 'cigarros', 14),
    item('recarga-1', 'REC-1000', 'Recarga $1.000', 1000, 'recargas', 99),
    item('recarga-2', 'REC-2000', 'Recarga $2.000', 2000, 'recargas', 99, true),
    item('recarga-5', 'REC-5000', 'Recarga $5.000', 5000, 'recargas', 99),
    item('recarga-10', 'REC-10000', 'Recarga $10.000', 10000, 'recargas', 99),
  ];
}
