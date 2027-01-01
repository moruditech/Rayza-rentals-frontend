import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { findRoute, routes } from './mocks/routes';
import * as admin from './schemas/admin';
import { errorSchema, photoSizeSchema } from './schemas/common';
import * as landlord from './schemas/landlord';
import * as pub from './schemas/public';
import { components, operations, resolve, validate, type Schema } from './testing/spec';

const schemas: Record<string, z.ZodType> = {
  Error: errorSchema,
  PhotoSize: photoSizeSchema,
  Location: pub.locationSchema,
  ListingCard: pub.listingCardSchema,
  SearchPage: pub.searchPageSchema,
  PublicListing: pub.publicListingSchema,
  Sitemap: pub.sitemapSchema,
  Availability: pub.availabilitySchema,
  DataExport: admin.dataExportSchema,
  Account: landlord.accountSchema,
  Property: landlord.propertySchema,
  Listing: landlord.listingSchema,
  ListingStats: landlord.listingStatsSchema,
  Verification: landlord.verificationSchema,
  VerificationList: landlord.verificationListSchema,
  AdminListing: admin.adminListingSchema,
  NumberCheck: admin.numberCheckSchema,
  ApprovedVersion: admin.approvedVersionSchema,
  AdminVerification: admin.adminVerificationSchema,
  ContactRequest: admin.contactRequestSchema,
  AdminLandlord: admin.adminLandlordSchema,
  AdminRoom: admin.adminRoomSchema,
  Staff: admin.staffSchema,
  AdminReport: admin.adminReportSchema,
  ReportSummary: admin.reportSummarySchema,
  BlocklistEntry: admin.blocklistEntrySchema,
  AdminStats: admin.adminStatsSchema,
  SystemStatus: admin.systemStatusSchema,
  AuditPage: admin.auditPageSchema,
  WaitingCounts: landlord.waitingCountsSchema,
  RentSummaries: landlord.rentSummariesSchema,
  RentOverview: landlord.rentOverviewSchema,
  Tenancy: landlord.tenancySchema,
  TenancyReply: landlord.tenancyReplySchema,
  ReceiptCheck: pub.receiptCheckSchema,
};

/** Flattens "nullable" however it is written: a type list, or anyOf with null. */
function shape(input: Schema): { node: Schema; nullable: boolean } {
  const schema = resolve(input);
  const choices = schema.anyOf ?? schema.oneOf;
  if (choices) {
    const rest = choices.filter((choice) => choice.type !== 'null');
    const inner = shape(rest[0] ?? {});
    return { node: inner.node, nullable: inner.nullable || rest.length < choices.length };
  }
  if (Array.isArray(schema.type)) {
    const type = schema.type.find((t) => t !== 'null');
    return { node: { ...schema, type }, nullable: schema.type.includes('null') };
  }
  return { node: schema, nullable: false };
}

const sorted = (values: unknown[] = []) =>
  values
    .filter((v) => v !== null)
    .map(String)
    .sort();

/** Where the Zod schema and the specification disagree. */
function differences(specSchema: Schema, ours: Schema, at: string): string[] {
  const a = shape(specSchema);
  const b = shape(ours);
  const out: string[] = [];
  if (a.nullable !== b.nullable) out.push(`${at}: nullable differs`);
  if (a.node.type && a.node.type !== b.node.type) {
    out.push(`${at}: type ${String(a.node.type)} against ${String(b.node.type)}`);
  }
  if (a.node.enum && sorted(a.node.enum).join() !== sorted(b.node.enum).join()) {
    out.push(`${at}: enum differs`);
  }
  if (a.node.properties) {
    const theirs = Object.keys(a.node.properties).sort().join();
    const mine = Object.keys(b.node.properties ?? {})
      .sort()
      .join();
    if (theirs !== mine) out.push(`${at}: fields [${theirs}] against [${mine}]`);
    if (sorted(a.node.required).join() !== sorted(b.node.required).join()) {
      out.push(`${at}: required fields differ`);
    }
    for (const [name, child] of Object.entries(a.node.properties)) {
      const other = b.node.properties?.[name];
      if (other) out.push(...differences(child, other, `${at}.${name}`));
    }
  }
  if (a.node.items && b.node.items) {
    out.push(...differences(a.node.items, b.node.items, `${at}[]`));
  }
  return out;
}

describe('mocks match the specification', () => {
  it('has exactly one mock for every operation', () => {
    const inSpec = operations.map((o) => `${o.method} ${o.path}`).sort();
    const mocked = routes.map((r) => `${r.method} ${r.path}`).sort();
    expect(mocked).toEqual(inSpec);
  });

  it('gives each operation the success status and body it describes', () => {
    const problems = operations.flatMap((operation) => {
      const route = routes.find((r) => r.method === operation.method && r.path === operation.path);
      if (!route) return [`${operation.method} ${operation.path}: no mock`];
      const reply = operation.responses[String(route.status)];
      if (!reply) return [`${operation.method} ${operation.path}: status ${route.status}`];
      const schema = reply.content?.['application/json']?.schema;
      if (!schema) return [];
      return validate(schema, route.body).map((p) => `${operation.method} ${operation.path} ${p}`);
    });
    expect(problems).toEqual([]);
  });

  it('prefers a fixed path over a parameter', () => {
    expect(findRoute('GET', '/api/admin/listings/queue')?.path).toBe('/api/admin/listings/queue');
  });
});

describe('Zod schemas match the specification', () => {
  it('covers every component schema', () => {
    expect(Object.keys(schemas).sort()).toEqual(Object.keys(components).sort());
  });

  it('agrees on fields, types, enums, required and nullable', () => {
    const problems = Object.entries(schemas).flatMap(([name, schema]) => {
      const ours = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' }) as Schema;
      return differences(components[name] ?? {}, ours, name);
    });
    // Error codes stay an open string, so a new code never breaks error handling.
    expect(problems.filter((p) => p !== 'Error.error.code: enum differs')).toEqual([]);
  });
});
