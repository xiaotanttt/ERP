import { db } from './schema';
import type {
  Exercise,
  TrainingDay,
  TrainingLog,
  CyclePlan,
  UserSettings,
} from '../types';

// ─── Exercise CRUD ───

export async function addExercise(exercise: Omit<Exercise, 'id'>) {
  return db.exercises.add(exercise as Exercise);
}

export async function getExercise(id: number) {
  return db.exercises.get(id);
}

export async function getAllExercises() {
  return db.exercises.toArray();
}

export async function updateExercise(id: number, changes: Partial<Exercise>) {
  return db.exercises.update(id, changes);
}

export async function deleteExercise(id: number) {
  return db.exercises.delete(id);
}

// ─── TrainingDay CRUD ───

export async function addTrainingDay(day: Omit<TrainingDay, 'id'>) {
  return db.trainingDays.add(day as TrainingDay);
}

export async function getTrainingDay(id: number) {
  return db.trainingDays.get(id);
}

export async function getAllTrainingDays() {
  return db.trainingDays.toArray();
}

export async function updateTrainingDay(id: number, changes: Partial<TrainingDay>) {
  return db.trainingDays.update(id, changes);
}

export async function deleteTrainingDay(id: number) {
  return db.trainingDays.delete(id);
}

// ─── TrainingLog CRUD ───

export async function addTrainingLog(log: Omit<TrainingLog, 'id'>) {
  return db.trainingLogs.add(log as TrainingLog);
}

export async function getTrainingLog(id: number) {
  return db.trainingLogs.get(id);
}

export async function getLogsByDate(date: string) {
  return db.trainingLogs.where('date').equals(date).toArray();
}

export async function getLogsByTrainingDay(trainingDayId: number) {
  return db.trainingLogs.where('trainingDayId').equals(trainingDayId).toArray();
}

export async function getAllTrainingLogs() {
  return db.trainingLogs.toArray();
}

export async function updateTrainingLog(id: number, changes: Partial<TrainingLog>) {
  return db.trainingLogs.update(id, changes);
}

export async function deleteTrainingLog(id: number) {
  return db.trainingLogs.delete(id);
}

// ─── CyclePlan CRUD ───

export async function addCyclePlan(plan: Omit<CyclePlan, 'id'>) {
  return db.cyclePlans.add(plan as CyclePlan);
}

export async function getCyclePlan(id: number) {
  return db.cyclePlans.get(id);
}

export async function getAllCyclePlans() {
  return db.cyclePlans.toArray();
}

export async function updateCyclePlan(id: number, changes: Partial<CyclePlan>) {
  return db.cyclePlans.update(id, changes);
}

export async function deleteCyclePlan(id: number) {
  return db.cyclePlans.delete(id);
}

// ─── UserSettings CRUD ───

export async function getUserSettings(): Promise<UserSettings | undefined> {
  const all = await db.userSettings.toArray();
  return all[0];
}

export async function saveUserSettings(settings: Omit<UserSettings, 'id'>) {
  const existing = await getUserSettings();
  if (existing?.id) {
    return db.userSettings.update(existing.id, settings);
  }
  return db.userSettings.add(settings as UserSettings);
}
