import {
  ItemDefinition,
  InventoryItem,
  GatherSpot,
  GatherResult,
  DisplayMessage,
  GatherDrop,
  WeatherState,
} from './types';
import { TextProvider } from './texts';

export class ResourceManager {
  private items: Map<string, ItemDefinition> = new Map();
  private inventory: InventoryItem[] = [];
  private gatherSpots: Map<string, GatherSpot> = new Map();
  private gatherCooldowns: Map<string, number> = new Map();
  private textProvider: TextProvider;
  private currentTick: number = 0;
  private itemsGatheredCount: number = 0;
  private itemsCollected: Record<string, number> = {};

  constructor(textProvider: TextProvider) {
    this.textProvider = textProvider;
  }

  getItemsCollected(): Record<string, number> {
    return { ...this.itemsCollected };
  }

  getItemsGatheredCount(): number {
    return this.itemsGatheredCount;
  }

  registerItem(definition: ItemDefinition): void {
    if (this.items.has(definition.id)) {
      throw new Error(`Item with id "${definition.id}" already registered.`);
    }
    this.items.set(definition.id, { ...definition });
  }

  registerItems(definitions: ItemDefinition[]): void {
    definitions.forEach((def) => this.registerItem(def));
  }

  getItemDefinition(id: string): ItemDefinition | undefined {
    return this.items.get(id);
  }

  getAllItemDefinitions(): ItemDefinition[] {
    return Array.from(this.items.values());
  }

  getInventory(): Readonly<InventoryItem[]> {
    return [...this.inventory];
  }

  getInventoryItem(itemId: string): InventoryItem | undefined {
    return this.inventory.find((i) => i.itemId === itemId);
  }

  getInventoryQuantity(itemId: string): number {
    const item = this.inventory.find((i) => i.itemId === itemId);
    return item ? item.quantity : 0;
  }

  addItem(itemId: string, quantity: number = 1): InventoryItem | null {
    const definition = this.items.get(itemId);
    if (!definition) {
      throw new Error(`Unknown item id: "${itemId}"`);
    }

    this.itemsCollected[itemId] = (this.itemsCollected[itemId] || 0) + quantity;
    this.itemsGatheredCount += quantity;

    if (definition.stackable) {
      const maxStack = definition.maxStack || 99;
      const existing = this.inventory.find((i) => i.itemId === itemId);

      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty <= maxStack) {
          existing.quantity = newQty;
          return { ...existing };
        } else {
          existing.quantity = maxStack;
          const remaining = newQty - maxStack;
          const newItem: InventoryItem = {
            itemId,
            quantity: remaining,
            currentDurability: definition.maxDurability,
            currentFreshness: definition.decayRatePerTick !== undefined ? 100 : undefined,
            createdAtTick: this.currentTick,
          };
          this.inventory.push(newItem);
          return { ...newItem };
        }
      }
    }

    const newItem: InventoryItem = {
      itemId,
      quantity,
      currentDurability: definition.maxDurability,
      currentFreshness: definition.decayRatePerTick !== undefined ? 100 : undefined,
      createdAtTick: this.currentTick,
    };
    this.inventory.push(newItem);
    return { ...newItem };
  }

  removeItem(itemId: string, quantity: number = 1): boolean {
    const totalAvailable = this.getInventoryQuantity(itemId);
    if (totalAvailable < quantity) {
      return false;
    }

    let remaining = quantity;
    for (let i = this.inventory.length - 1; i >= 0 && remaining > 0; i--) {
      const item = this.inventory[i];
      if (item.itemId === itemId) {
        const toRemove = Math.min(item.quantity, remaining);
        item.quantity -= toRemove;
        remaining -= toRemove;
        if (item.quantity <= 0) {
          this.inventory.splice(i, 1);
        }
      }
    }

    return true;
  }

  hasItems(requirements: { itemId: string; quantity: number }[]): boolean {
    return requirements.every((req) => this.getInventoryQuantity(req.itemId) >= req.quantity);
  }

  consumeItems(requirements: { itemId: string; quantity: number }[]): boolean {
    if (!this.hasItems(requirements)) {
      return false;
    }
    requirements.forEach((req) => this.removeItem(req.itemId, req.quantity));
    return true;
  }

  useItem(itemId: string): { item: ItemDefinition | null; messages: DisplayMessage[] } {
    const messages: DisplayMessage[] = [];
    const definition = this.items.get(itemId);
    if (!definition) {
      return { item: null, messages };
    }

    const inventoryItem = this.inventory.find((i) => i.itemId === itemId);
    if (!inventoryItem || inventoryItem.quantity <= 0) {
      return { item: null, messages };
    }

    if (definition.maxDurability !== undefined) {
      if (inventoryItem.currentDurability !== undefined) {
        inventoryItem.currentDurability--;
      }
    }

    if (
      definition.category === 'food' ||
      definition.category === 'water' ||
      definition.category === 'medicine'
    ) {
      this.removeItem(itemId, 1);
    }

    return { item: definition, messages };
  }

  registerGatherSpot(spot: GatherSpot): void {
    if (this.gatherSpots.has(spot.id)) {
      throw new Error(`Gather spot with id "${spot.id}" already registered.`);
    }
    this.gatherSpots.set(spot.id, { ...spot });
  }

  registerGatherSpots(spots: GatherSpot[]): void {
    spots.forEach((spot) => this.registerGatherSpot(spot));
  }

  getGatherSpot(id: string): GatherSpot | undefined {
    return this.gatherSpots.get(id);
  }

  getAllGatherSpots(): GatherSpot[] {
    return Array.from(this.gatherSpots.values());
  }

  gather(spotId: string, stamina: number, toolId?: string): GatherResult {
    const messages: DisplayMessage[] = [];
    const spot = this.gatherSpots.get(spotId);

    if (!spot) {
      return {
        success: false,
        itemsGathered: [],
        staminaUsed: 0,
        messages: [
          {
            id: `gather-unknown-${this.currentTick}`,
            text: 'Unknown gather location.',
            type: 'danger',
            timestamp: Date.now(),
            category: 'crafting',
          },
        ],
      };
    }

    const cooldown = this.gatherCooldowns.get(spotId) || 0;
    if (this.currentTick < cooldown) {
      messages.push({
        id: `gather-cooldown-${this.currentTick}`,
        text: this.textProvider.get('gather.fail.cooldown'),
        type: 'warning',
        timestamp: Date.now(),
        category: 'crafting',
      });
      return {
        success: false,
        itemsGathered: [],
        staminaUsed: 0,
        messages,
      };
    }

    if (stamina < spot.staminaCost) {
      messages.push({
        id: `gather-stamina-${this.currentTick}`,
        text: this.textProvider.get('gather.fail.stamina'),
        type: 'warning',
        timestamp: Date.now(),
        category: 'crafting',
      });
      return {
        success: false,
        itemsGathered: [],
        staminaUsed: 0,
        messages,
      };
    }

    const gathered: InventoryItem[] = [];

    for (const drop of spot.drops) {
      if (drop.requiredTool && drop.requiredTool !== toolId) {
        const toolDef = toolId ? this.items.get(toolId) : undefined;
        if (!toolDef || toolDef.toolPower === undefined) {
          continue;
        }
      }

      if (Math.random() < drop.chance) {
        let quantity =
          Math.floor(Math.random() * (drop.maxQuantity - drop.minQuantity + 1)) + drop.minQuantity;

        if (drop.bonusWithTool && toolId) {
          const toolDef = this.items.get(toolId);
          if (toolDef && toolDef.toolPower) {
            quantity = Math.floor(quantity * (1 + drop.bonusWithTool * toolDef.toolPower));
          }
        }

        const item = this.addItem(drop.itemId, quantity);
        if (item) {
          gathered.push(item);
          const itemDef = this.items.get(drop.itemId);
          messages.push({
            id: `gather-item-${this.currentTick}-${drop.itemId}`,
            text: this.textProvider.get('gather.success', {
              itemName: itemDef?.name || drop.itemId,
              quantity,
            }),
            type: 'success',
            timestamp: Date.now(),
            category: 'crafting',
          });
        }
      }
    }

    this.gatherCooldowns.set(spotId, this.currentTick + spot.cooldownTicks);

    const dangerTriggered: GatherResult['dangerTriggered'] = undefined;
    if (Math.random() < spot.dangerLevel * 0.1) {
      messages.push({
        id: `gather-danger-${this.currentTick}`,
        text: 'Something dangerous is approaching...',
        type: 'danger',
        timestamp: Date.now(),
        category: 'event',
      });
    }

    return {
      success: gathered.length > 0,
      itemsGathered: gathered,
      staminaUsed: spot.staminaCost,
      dangerTriggered,
      messages,
    };
  }

  tick(weather: WeatherState, preservationRate: number = 1): {
    decayed: InventoryItem[];
    broken: InventoryItem[];
    messages: DisplayMessage[];
  } {
    this.currentTick++;
    const decayed: InventoryItem[] = [];
    const broken: InventoryItem[] = [];
    const messages: DisplayMessage[] = [];

    let decayMultiplier = 1;
    if (weather.temperature > 30) decayMultiplier *= 1.5;
    if (weather.temperature > 35) decayMultiplier *= 2;
    if (weather.temperature < 5) decayMultiplier *= 0.5;
    if (weather.type === 'rain' || weather.type === 'storm') decayMultiplier *= 1.2;

    decayMultiplier /= preservationRate;

    for (let i = this.inventory.length - 1; i >= 0; i--) {
      const invItem = this.inventory[i];
      const definition = this.items.get(invItem.itemId);
      if (!definition) continue;

      if (definition.decayRatePerTick !== undefined && invItem.currentFreshness !== undefined) {
        invItem.currentFreshness -= definition.decayRatePerTick * decayMultiplier;
        if (invItem.currentFreshness <= 0) {
          decayed.push({ ...invItem });
          messages.push({
            id: `decay-${this.currentTick}-${invItem.itemId}`,
            text: this.textProvider.get('general.item.decayed', { itemName: definition.name }),
            type: 'warning',
            timestamp: Date.now(),
            category: 'status',
          });
          this.inventory.splice(i, 1);
          continue;
        }
      }

      if (definition.maxDurability !== undefined && invItem.currentDurability !== undefined) {
        if (invItem.currentDurability <= 0) {
          broken.push({ ...invItem });
          messages.push({
            id: `break-${this.currentTick}-${invItem.itemId}`,
            text: this.textProvider.get('general.item.broken', { itemName: definition.name }),
            type: 'warning',
            timestamp: Date.now(),
            category: 'status',
          });
          this.inventory.splice(i, 1);
        }
      }
    }

    return { decayed, broken, messages };
  }

  getTotalWeight(): number {
    let weight = 0;
    for (const invItem of this.inventory) {
      const def = this.items.get(invItem.itemId);
      if (def) {
        weight += def.baseValue * invItem.quantity * 0.1;
      }
    }
    return Math.round(weight * 100) / 100;
  }

  clearInventory(): void {
    this.inventory = [];
  }

  reset(): void {
    this.inventory = [];
    this.gatherCooldowns.clear();
    this.currentTick = 0;
    this.itemsGatheredCount = 0;
    this.itemsCollected = {};
  }
}
