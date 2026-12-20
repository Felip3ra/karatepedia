import type { Organization } from "@/domain/organizations/organization";

/** O agregado inteiro é lido e gravado de uma vez (membros, faixas, exames, convites e treinos). */
export interface OrganizationRepository {
  list(): Promise<readonly Organization[]>;
  findBySlug(slug: string): Promise<Organization | null>;
  findByInviteHash(tokenHash: string): Promise<Organization | null>;
  insert(organization: Organization): Promise<void>;
  update(organization: Organization): Promise<void>;
}
