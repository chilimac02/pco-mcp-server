import axios, { AxiosInstance } from 'axios';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const BASE_URL = 'https://api.planningcenteronline.com/people/v2';

type IncludedResource = {
  id: string;
  type: string;
  attributes?: Record<string, unknown>;
};

export interface PlanningCenterPersonSummary {
  id: string;
  fullName: string;
  firstName: string | null;
  lastName: string | null;
  status: string | null;
  membershipStatus: string | null;
  emails: string[];
  phones: string[];
  household?: {
    id: string;
    name: string | null;
  };
}

export class PlanningCenterClient {
  private readonly http: AxiosInstance;

  constructor() {
    const token = Buffer.from(`${env.PCO_CLIENT_ID}:${env.PCO_CLIENT_SECRET}`).toString('base64');

    this.http = axios.create({
      baseURL: BASE_URL,
      headers: {
        Authorization: `Basic ${token}`,
        'User-Agent': 'pco-mcp-server/0.1'
      },
      timeout: 15_000
    });
  }

  async searchPeople(query: string, limit = 25): Promise<PlanningCenterPersonSummary[]> {
    const params = {
      'where[search_name]': query,
      include: 'emails,phone_numbers,households',
      'per_page': Math.min(Math.max(limit, 1), 100)
    };

    const response = await this.http.get('/people', { params });
    const { data, included } = response.data as {
      data: Array<{ id: string; attributes: Record<string, any>; relationships?: Record<string, any> }>;
      included?: IncludedResource[];
    };

    const includedIndex = new Map<string, IncludedResource>();
    included?.forEach((item) => includedIndex.set(`${item.type}:${item.id}`, item));

    return data.map((person) => {
      const emails = this.collectValues(person, 'emails', includedIndex, 'address');
      const phones = this.collectValues(person, 'phone_numbers', includedIndex, 'number');
      const household = this.collectHousehold(person, includedIndex);

      return {
        id: person.id,
        fullName: person.attributes?.name ?? '',
        firstName: person.attributes?.first_name ?? null,
        lastName: person.attributes?.last_name ?? null,
        status: person.attributes?.status ?? null,
        membershipStatus: person.attributes?.membership ?? null,
        emails,
        phones,
        household
      } satisfies PlanningCenterPersonSummary;
    });
  }

  private collectValues(
    person: { relationships?: Record<string, any> },
    relationshipKey: string,
    includedIndex: Map<string, IncludedResource>,
    attributeKey: string
  ): string[] {
    const dataRefs = person.relationships?.[relationshipKey]?.data as Array<{ id: string; type: string }> | undefined;
    if (!dataRefs) return [];

    return dataRefs
      .map((ref) => includedIndex.get(`${ref.type}:${ref.id}`)?.attributes?.[attributeKey])
      .filter((value): value is string => typeof value === 'string');
  }

  private collectHousehold(
    person: { relationships?: Record<string, any> },
    includedIndex: Map<string, IncludedResource>
  ): PlanningCenterPersonSummary['household'] {
    const householdRef = person.relationships?.households?.data?.[0];
    if (!householdRef) return undefined;

    const household = includedIndex.get(`${householdRef.type}:${householdRef.id}`);
    if (!household) return undefined;

    return {
      id: household.id,
      name: (household.attributes?.name as string) ?? null
    };
  }
}

export const planningCenterClient = new PlanningCenterClient();

process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'Unhandled rejection in PlanningCenterClient');
});
