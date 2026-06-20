import { MemoryDatabaseService } from "./memory";
import type { DatabaseService } from "./interface";

// Instantiate the active database service.
// Swapping databases is as simple as creating an SQLDatabaseService or SupabaseDatabaseService
// and instantiating it here instead.
export const db: DatabaseService = new MemoryDatabaseService();
export type { DatabaseService };
export * from "./interface";
export * from "../fasal-data";
export * from "../fasal-orders";
