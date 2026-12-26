import document from '../../../../api-spec/openapi.json';

export interface Schema {
  $ref?: string;
  type?: string | string[];
  properties?: Record<string, Schema>;
  required?: string[];
  additionalProperties?: Schema | boolean;
  items?: Schema;
  anyOf?: Schema[];
  oneOf?: Schema[];
  enum?: unknown[];
  const?: unknown;
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
}

interface Body {
  content?: Record<string, { schema: Schema }>;
}

export interface Operation {
  method: string;
  path: string;
  requestBody: Body | undefined;
  responses: Record<string, Body>;
  query: string[];
}

const spec = document as unknown as {
  paths: Record<
    string,
    Record<
      string,
      {
        requestBody?: Body;
        responses: Record<string, Body>;
        parameters?: { name: string; in: string }[];
      }
    >
  >;
  components: { schemas: Record<string, Schema> };
};

export const components = spec.components.schemas;

export const operations: Operation[] = Object.entries(spec.paths).flatMap(([path, methods]) =>
  Object.entries(methods).map(([method, operation]) => ({
    method: method.toUpperCase(),
    path,
    requestBody: operation.requestBody,
    responses: operation.responses,
    query: (operation.parameters ?? []).filter((p) => p.in === 'query').map((p) => p.name),
  })),
);

export function resolve(schema: Schema): Schema {
  if (!schema.$ref) return schema;
  const target = components[schema.$ref.split('/').pop() ?? ''];
  if (!target) throw new Error(`Unknown reference ${schema.$ref}`);
  return resolve(target);
}

const typeOf = (value: unknown) =>
  value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;

/** The parts of JSON Schema that the specification uses. Returns a list of problems. */
export function validate(input: Schema, value: unknown, at = 'body'): string[] {
  const schema = resolve(input);
  const choices = schema.anyOf ?? schema.oneOf;
  if (choices) {
    return choices.some((choice) => validate(choice, value, at).length === 0)
      ? []
      : [`${at}: matches no choice`];
  }
  const problems: string[] = [];
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    const actual = typeOf(value);
    const fits = types.some((type) =>
      type === 'integer' ? Number.isInteger(value) : type === actual,
    );
    if (!fits) return [`${at}: expected ${types.join(' or ')}, got ${actual}`];
  }
  if (schema.enum && !schema.enum.includes(value)) problems.push(`${at}: not an allowed value`);
  if (schema.const !== undefined && schema.const !== value) problems.push(`${at}: wrong constant`);
  if (typeof value === 'string') {
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) problems.push(`${at}: pattern`);
    if (value.length < (schema.minLength ?? 0)) problems.push(`${at}: too short`);
    if (value.length > (schema.maxLength ?? Infinity)) problems.push(`${at}: too long`);
  }
  if (typeof value === 'number') {
    if (value < (schema.minimum ?? -Infinity)) problems.push(`${at}: too small`);
    if (value > (schema.maximum ?? Infinity)) problems.push(`${at}: too large`);
  }
  if (Array.isArray(value)) {
    if (value.length < (schema.minItems ?? 0)) problems.push(`${at}: too few items`);
    if (value.length > (schema.maxItems ?? Infinity)) problems.push(`${at}: too many items`);
    value.forEach((item, index) => {
      if (schema.items) problems.push(...validate(schema.items, item, `${at}.${index}`));
    });
  }
  if (typeOf(value) === 'object') {
    const record = value as Record<string, unknown>;
    for (const name of schema.required ?? []) {
      if (!(name in record)) problems.push(`${at}.${name}: missing`);
    }
    for (const [name, child] of Object.entries(record)) {
      const known = schema.properties?.[name];
      if (known) problems.push(...validate(known, child, `${at}.${name}`));
      else if (typeof schema.additionalProperties === 'object') {
        problems.push(...validate(schema.additionalProperties, child, `${at}.${name}`));
      } else if (schema.properties) problems.push(`${at}.${name}: not in the specification`);
    }
  }
  return problems;
}
