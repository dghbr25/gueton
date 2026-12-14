import { experienceKeys, experienceMeta } from "@/lib/contracts/experiences";
import { failure, success } from "@/lib/contracts/http";
import { listExperiences } from "@/lib/experiences";

// Público: expõe apenas quais experiências estão ativas, sem conteúdo editável.
export async function GET() {
  try {
    const experiences = await listExperiences();
    return success({
      experiences: experienceKeys.map((key) => ({
        key,
        label: experienceMeta[key].label,
        href: experienceMeta[key].href,
        enabled: experiences.find((experience) => experience.key === key)?.enabled ?? true,
      })),
    });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Experiences are unavailable.");
  }
}
