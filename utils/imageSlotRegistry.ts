type ImageSlot = {
  key: string;
  isDirty: () => boolean;
  persistAndLock: () => Promise<void>;
};

const slots = new Map<string, ImageSlot>();

export function registerImageSlot(slot: ImageSlot): () => void {
  slots.set(slot.key, slot);
  return () => {
    const current = slots.get(slot.key);
    if (current === slot) slots.delete(slot.key);
  };
}

export function hasDirtyImageSlots(): boolean {
  for (const slot of slots.values()) {
    if (slot.isDirty()) return true;
  }
  return false;
}

export async function persistAllDirtyImageSlots(): Promise<void> {
  const dirty = [...slots.values()].filter((slot) => slot.isDirty());
  for (const slot of dirty) {
    await slot.persistAndLock();
  }
}
