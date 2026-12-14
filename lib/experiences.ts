import { connection } from "next/server";
import { db } from "@/lib/db";
import {
  experienceKeys,
  getDefaultConfig,
  parseExperienceConfig,
  type ExperienceKey,
  type ExperienceRecord,
} from "@/lib/contracts/experiences";

// Sem registro salvo, ou com o banco indisponível, a experiência usa o conteúdo padrão e permanece ativa.
export async function getExperience<K extends ExperienceKey>(key: K): Promise<ExperienceRecord<K>> {
  await connection();
  return readExperience(key);
}

export async function readExperience<K extends ExperienceKey>(key: K): Promise<ExperienceRecord<K>> {
  try {
    const row = await db.storefrontExperience.findUnique({ where: { key } });
    if (row) {
      try {
        return { key, enabled: row.isEnabled, config: parseExperienceConfig(key, row.config) };
      } catch {
        return { key, enabled: row.isEnabled, config: getDefaultConfig(key) };
      }
    }
  } catch {}
  return { key, enabled: true, config: getDefaultConfig(key) };
}

export async function listExperiences(): Promise<ExperienceRecord[]> {
  return Promise.all(experienceKeys.map((key) => readExperience(key) as Promise<ExperienceRecord>));
}
