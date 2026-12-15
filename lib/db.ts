import Dexie, { type EntityTable } from 'dexie';

export interface CollectionItem {
  id?: number;
  tomicaNumber: number;
  variantId: string;
  addedAt: Date;
  notes?: string;
  // Set only for scanned cars that don't match the built-in catalog entry for this number
  name?: string;
  variantName?: string;
  series?: string;
  code?: string;
  // Small JPEG data URL of the user's own scan photo
  thumb?: string;
  // Copies of this variant owned; missing means 1
  qty?: number;
  condition?: Condition;
  // Purchase price per copy, NT$
  price?: number;
  // Where it's stored, e.g. "A 櫃第 2 層"
  location?: string;
}

export const CONDITIONS = ['未拆封', '已拆・盒車俱全', '展示中', '裸車無盒'] as const;
export type Condition = (typeof CONDITIONS)[number];

export function itemQty(item: CollectionItem): number {
  return item.qty ?? 1;
}

// JAN barcode (box bottom, 13 digits) the user linked to a catalog car or scanned car
export interface JanCode {
  jan: string;
  carId?: string;
  // Scanned cars that aren't in the catalog are linked by their collection variantId
  variantId?: string;
  addedAt: Date;
}

export interface WishlistItem {
  id?: number;
  tomicaNumber: number;
  variantId?: string;
  addedAt: Date;
}

// Thumbnail found for a catalog car that ships without an image (older releases)
export interface CarImage {
  carId: string;
  // Small JPEG data URL
  src: string;
  // Page/image URL it came from, or 'scan' when it's the user's own photo
  source: string;
  addedAt: Date;
}

// Owned record for a Tomica World building/playset (item data lives in data/tomica-world.json)
export interface WorldOwned {
  id: string;
  qty?: number;
  notes?: string;
  addedAt: Date;
}

const db = new Dexie('TomicaCatalogDB') as Dexie & {
  collection: EntityTable<CollectionItem, 'id'>;
  wishlist: EntityTable<WishlistItem, 'id'>;
  carImages: EntityTable<CarImage, 'carId'>;
  janCodes: EntityTable<JanCode, 'jan'>;
  worldItems: EntityTable<WorldOwned, 'id'>;
};

db.version(1).stores({
  collection: '++id, tomicaNumber, variantId, addedAt',
  wishlist: '++id, tomicaNumber, variantId, addedAt',
});

db.version(2).stores({
  carImages: 'carId',
});

db.version(3).stores({
  janCodes: 'jan, carId, variantId',
});

db.version(4).stores({
  worldItems: 'id',
});

// 2026-12 new releases reuse numbers 58/88/135: the new cars take the
// regular-58/88/135 car ids and the replaced cars become -g{gen} history
// entries. Collection rows key on variantId (old cars keep r58/r88/r135,
// new cars use r58g11/r88g8/r88g8f/r135g5), so they need no migration.
// But wishlist (variantId field holds a car id), carImages (carId) and
// janCodes (carId) reference cars by car id: rows written before this
// release point at the OLD cars and must move to their -g{gen} ids, or
// they would silently transfer to the new cars. This runs once, on first
// open of the updated app, when every existing row still means the old car.
const CAR_ID_MIGRATION_2026_12: Record<string, string> = {
  'regular-58': 'regular-58-g10',
  'regular-88': 'regular-88-g7',
  'regular-135': 'regular-135-g4',
};

db.version(5)
  .stores({})
  .upgrade(async (tx) => {
    const remap = (id: string | undefined) =>
      id ? (CAR_ID_MIGRATION_2026_12[id] ?? id) : id;
    await tx
      .table('wishlist')
      .toCollection()
      .modify((row: WishlistItem) => {
        row.variantId = remap(row.variantId);
      });
    await tx
      .table('janCodes')
      .toCollection()
      .modify((row: JanCode) => {
        row.carId = remap(row.carId);
      });
    // carImages is keyed by carId, so rows must be re-inserted under the
    // new key; an image already stored under the target id wins.
    const carImages = tx.table('carImages');
    for (const [from, to] of Object.entries(CAR_ID_MIGRATION_2026_12)) {
      const row = (await carImages.get(from)) as CarImage | undefined;
      if (!row) continue;
      await carImages.delete(from);
      if (!(await carImages.get(to))) {
        await carImages.put({ ...row, carId: to });
      }
    }
  });

export { db };
