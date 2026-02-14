import { z } from 'zod';
import { planningCenterClient, PlanningCenterPersonSummary } from '../clients/planningCenter';

export const searchPeopleInputSchema = z.object({
  query: z.string().min(2, 'Provide at least two characters'),
  limit: z.number().min(1).max(50).optional()
});

export type SearchPeopleInput = z.infer<typeof searchPeopleInputSchema>;

export async function searchPeople(input: SearchPeopleInput): Promise<PlanningCenterPersonSummary[]> {
  const { query, limit } = searchPeopleInputSchema.parse(input);
  return planningCenterClient.searchPeople(query, limit ?? 25);
}
