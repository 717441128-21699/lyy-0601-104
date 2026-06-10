import {
  Recipe,
  RecipeUnlockCondition,
  CraftResult,
  DisplayMessage,
  ItemDefinition,
  InventoryItem,
  PlacedFacility,
  FacilityDefinition,
} from './types';
import { TextProvider } from './texts';
import { ResourceManager } from './resource-manager';

export class CraftingSystem {
  private recipes: Map<string, Recipe> = new Map();
  private textProvider: TextProvider;
  private resourceManager: ResourceManager;
  private currentTick: number = 0;
  private itemsCrafted: number = 0;
  private recipesUnlocked: number = 0;

  constructor(textProvider: TextProvider, resourceManager: ResourceManager) {
    this.textProvider = textProvider;
    this.resourceManager = resourceManager;
  }

  getItemsCrafted(): number {
    return this.itemsCrafted;
  }

  getRecipesUnlockedCount(): number {
    return this.recipesUnlocked;
  }

  registerRecipe(recipe: Omit<Recipe, 'unlocked'>): void {
    if (this.recipes.has(recipe.id)) {
      throw new Error(`Recipe with id "${recipe.id}" already registered.`);
    }
    const fullRecipe: Recipe = {
      ...recipe,
      unlocked: !recipe.unlockCondition,
    };
    this.recipes.set(recipe.id, fullRecipe);
    if (fullRecipe.unlocked) {
      this.recipesUnlocked++;
    }
  }

  registerRecipes(recipes: Omit<Recipe, 'unlocked'>[]): void {
    recipes.forEach((r) => this.registerRecipe(r));
  }

  getRecipe(id: string): Recipe | undefined {
    return this.recipes.get(id);
  }

  getAllRecipes(): Recipe[] {
    return Array.from(this.recipes.values());
  }

  getUnlockedRecipes(): Recipe[] {
    return this.getAllRecipes().filter((r) => r.unlocked);
  }

  getLockedRecipes(): Recipe[] {
    return this.getAllRecipes().filter((r) => !r.unlocked);
  }

  unlockRecipe(recipeId: string): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    const recipe = this.recipes.get(recipeId);
    if (recipe && !recipe.unlocked) {
      recipe.unlocked = true;
      this.recipesUnlocked++;
      messages.push({
        id: `unlock-recipe-${this.currentTick}-${recipeId}`,
        text: this.textProvider.get('craft.unlock', { recipeName: recipe.name }),
        type: 'success',
        timestamp: Date.now(),
        category: 'crafting',
      });
    }
    return messages;
  }

  checkUnlockConditions(
    survivalDays: number,
    builtFacilities: PlacedFacility[],
    facilityDefs: Map<string, FacilityDefinition>,
    flags: Record<string, boolean>
  ): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    const builtFacilityIds = builtFacilities.map((f) => f.facilityId);

    for (const recipe of this.recipes.values()) {
      if (recipe.unlocked || !recipe.unlockCondition) continue;

      const condition = recipe.unlockCondition;
      let canUnlock = true;

      if (condition.minSurvivalDays !== undefined && survivalDays < condition.minSurvivalDays) {
        canUnlock = false;
      }

      if (canUnlock && condition.requiredFacilities) {
        for (const facId of condition.requiredFacilities) {
          if (!builtFacilityIds.includes(facId)) {
            canUnlock = false;
            break;
          }
        }
      }

      if (canUnlock && condition.requiredItems) {
        for (const itemId of condition.requiredItems) {
          if (this.resourceManager.getInventoryQuantity(itemId) <= 0) {
            canUnlock = false;
            break;
          }
        }
      }

      if (canUnlock && condition.customCondition && !condition.customCondition()) {
        canUnlock = false;
      }

      if (canUnlock) {
        messages.push(...this.unlockRecipe(recipe.id));
      }
    }

    return messages;
  }

  canCraft(
    recipeId: string,
    placedFacilities: PlacedFacility[] = []
  ): { canCraft: boolean; reason?: string } {
    const recipe = this.recipes.get(recipeId);
    if (!recipe) {
      return { canCraft: false, reason: 'Recipe not found.' };
    }

    if (!recipe.unlocked) {
      return { canCraft: false, reason: this.textProvider.get('craft.fail.locked') };
    }

    if (!this.resourceManager.hasItems(recipe.inputs)) {
      return {
        canCraft: false,
        reason: this.textProvider.get('craft.fail.missingMaterials', { itemName: recipe.name }),
      };
    }

    if (recipe.requiredTools && recipe.requiredTools.length > 0) {
      for (const toolId of recipe.requiredTools) {
        if (this.resourceManager.getInventoryQuantity(toolId) <= 0) {
          const toolDef = this.resourceManager.getItemDefinition(toolId);
          return {
            canCraft: false,
            reason: this.textProvider.get('craft.fail.missingTool', {
              toolName: toolDef?.name || toolId,
            }),
          };
        }
      }
    }

    if (recipe.requiredFacility) {
      const hasFacility = placedFacilities.some(
        (f) => f.facilityId === recipe.requiredFacility && f.isActive
      );
      if (!hasFacility) {
        const facilityNames: Record<string, string> = {};
        return {
          canCraft: false,
          reason: this.textProvider.get('craft.fail.missingFacility', {
            facilityName: facilityNames[recipe.requiredFacility] || recipe.requiredFacility,
          }),
        };
      }
    }

    return { canCraft: true };
  }

  craft(
    recipeId: string,
    placedFacilities: PlacedFacility[] = []
  ): CraftResult {
    const recipe = this.recipes.get(recipeId);

    if (!recipe) {
      return {
        success: false,
        consumedItems: [],
        message: 'Recipe not found.',
        ticksSpent: 0,
      };
    }

    const check = this.canCraft(recipeId, placedFacilities);
    if (!check.canCraft) {
      return {
        success: false,
        consumedItems: [],
        message: check.reason || 'Cannot craft.',
        ticksSpent: 0,
      };
    }

    const consumedItems = [...recipe.inputs];
    this.resourceManager.consumeItems(recipe.inputs);

    if (recipe.requiredTools) {
      for (const toolId of recipe.requiredTools) {
        const toolItem = this.resourceManager.getInventoryItem(toolId);
        const toolDef = this.resourceManager.getItemDefinition(toolId);
        if (toolItem && toolDef && toolDef.maxDurability !== undefined) {
          this.resourceManager.useItem(toolId);
        }
      }
    }

    const outputItem = this.resourceManager.addItem(
      recipe.output.itemId,
      recipe.output.quantity
    );

    this.itemsCrafted++;

    const outputDef = this.resourceManager.getItemDefinition(recipe.output.itemId);

    return {
      success: true,
      outputItem: outputItem || undefined,
      consumedItems,
      message: this.textProvider.get('craft.success', {
        itemName: outputDef?.name || recipe.output.itemId,
        quantity: recipe.output.quantity,
      }),
      ticksSpent: recipe.craftTimeTicks,
    };
  }

  tick(): void {
    this.currentTick++;
  }

  reset(): void {
    this.currentTick = 0;
    this.itemsCrafted = 0;
    this.recipesUnlocked = 0;
    for (const recipe of this.recipes.values()) {
      recipe.unlocked = !recipe.unlockCondition;
      if (recipe.unlocked) {
        this.recipesUnlocked++;
      }
    }
  }
}
