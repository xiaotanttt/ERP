import Dexie, { type EntityTable } from 'dexie';
import type {
  Exercise,
  TrainingDay,
  TrainingLog,
  CyclePlan,
  UserSettings,
} from '../types';

export class RPEDatabase extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>;
  trainingDays!: EntityTable<TrainingDay, 'id'>;
  trainingLogs!: EntityTable<TrainingLog, 'id'>;
  cyclePlans!: EntityTable<CyclePlan, 'id'>;
  userSettings!: EntityTable<UserSettings, 'id'>;

  constructor() {
    super('RPETrainerDB');
    this.version(1).stores({
      exercises: '++id, name',
      trainingDays: '++id, name',
      trainingLogs: '++id, trainingDayId, date',
      cyclePlans: '++id, name',
      userSettings: '++id',
    });
  }
}

export const db = new RPEDatabase();
