
'use server';
/**
 * @fileOverview A flow for running a SQL query against mock event data.
 *
 * - runQuery - A function that takes a SQL query and returns matching event data.
 * - RunQueryInput - The input type for the runQuery function.
 * - RunQueryOutput - The return type for the runQuery function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const RunQueryInputSchema = z.object({
  query: z.string().describe('The SQL query to execute.'),
  workspaceId: z.string().optional().describe('The ID of the workspace to query against.'),
});
export type RunQueryInput = z.infer<typeof RunQueryInputSchema>;

const EventSchema = z.object({
    type: z.string(),
    userId: z.string(),
    sessionId: z.string().optional(),
    ts: z.string(),
    properties: z.object({
        country: z.string().optional(),
        source: z.string().optional(),
        page: z.string().optional(),
        value: z.number().optional(),
    }).describe('A flat map of custom properties.'),
});

const RunQueryOutputSchema = z.object({
  results: z.array(EventSchema).describe('The results of the query.'),
});
export type RunQueryOutput = z.infer<typeof RunQueryOutputSchema>;

// Helper function to generate a larger set of mock data
function createMockData(count: number, workspaceId = 'ws1') {
  const eventTypes = ['pageview', 'signup', 'purchase', 'button_click', 'form_submit'];
  const countries = ['USA', 'Germany', 'Canada', 'UK', 'Japan', 'Australia', 'Brazil', 'India'];
  const sources = ['google', 'facebook', 'direct', 'twitter', 'linkedin', 'organic'];
  const events = [];
  const startDate = new Date('2024-07-01T00:00:00Z').getTime();

  // Seed the random number generator based on workspaceId for consistent mock data
  let seed = 1;
  if (workspaceId) {
    for (let i = 0; i < workspaceId.length; i++) {
        seed = (seed * 31 + workspaceId.charCodeAt(i)) & (workspaceId.charCodeAt(i));
    }
  }

  const random = () => {
    let x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }


  for (let i = 0; i < count; i++) {
    const eventType = eventTypes[Math.floor(random() * eventTypes.length)];
    const properties: any = {
        country: countries[Math.floor(random() * countries.length)],
        source: sources[Math.floor(random() * sources.length)],
        page: `/page-${Math.floor(random() * 20)}`,
    };
    if (eventType === 'purchase') {
        properties.value = Math.floor(random() * 200) + 10;
    }
    
    const timestamp = new Date(startDate + i * 60000 * 30 * (random() + 0.5)); // 30 minutes interval
    events.push({
      type: eventType,
      userId: `user-${100 + Math.floor(random() * 150)}`,
      sessionId: `session-${500 + Math.floor(random() * 50)}`,
      ts: timestamp.toISOString(),
      properties: properties,
    });
  }
  return events;
}



const WHERE_CLAUSE_SCHEMA = z.object({
    field: z.string(),
    operator: z.enum(['=', '!=', '>', '<', '>=', '<=']),
    value: z.union([z.string(), z.number()]),
});

const PARSED_QUERY_SCHEMA = z.object({
    select: z.array(z.string()),
    from: z.string(),
    where: z.array(WHERE_CLAUSE_SCHEMA).optional(),
    limit: z.number().optional(),
});


const prompt = ai.definePrompt({
    name: 'runQueryPrompt',
    input: { schema: RunQueryInputSchema.pick({ query: true }) },
    output: { schema: PARSED_QUERY_SCHEMA },
    prompt: `You are a SQL parser. You are given a SQL query and your task is to parse it into a structured object.
    
The query will be against a table called 'events'.

The 'events' table has the following columns which correspond to fields in a Firestore document:

- \`type\`: STRING (e.g., "pageview", "signup", "purchase")
- \`ts\`: TIMESTAMP (the time the event occurred)
- \`userId\`: STRING (the ID of the user)
- \`sessionId\`: STRING (the session ID, can be null)
- \`properties\`: JSON (a flat map of custom properties, e.g., {"country": "USA", "source": "google", "value": 99.99})

When parsing a WHERE clause, extract the field, operator, and value. For JSON properties, the field should be in the format 'properties.country'.

Query:
\`\`\`sql
{{{query}}}
\`\`\`

Return the parsed query in the specified output format.
`,
});


function applyWhereClause(event: any, clause: z.infer<typeof WHERE_CLAUSE_SCHEMA>): boolean {
    const { field, operator, value } = clause;
    let eventValue: any;

    if (field.startsWith('properties.')) {
        const propKey = field.substring('properties.'.length);
        eventValue = event.properties?.[propKey];
    } else {
        eventValue = event[field];
    }
    
    if (eventValue === undefined) return false;

    switch (operator) {
        case '=': return eventValue == value;
        case '!=': return eventValue != value;
        case '>': return eventValue > value;
        case '<': return eventValue < value;
        case '>=': return eventValue >= value;
        case '<=': return eventValue <= value;
        default: return false;
    }
}


const runQueryFlow = ai.defineFlow(
  {
    name: 'runQueryFlow',
    inputSchema: RunQueryInputSchema,
    outputSchema: RunQueryOutputSchema,
  },
  async (input) => {
    const MOCK_EVENTS = createMockData(500, input.workspaceId);

    // If query is simple, bypass the LLM
    if (input.query.trim().toLowerCase() === 'select * from events limit 100' || input.query.trim().toLowerCase() === 'select * from events') {
        const limit = input.query.includes('LIMIT') ? 100 : MOCK_EVENTS.length;
        return { results: MOCK_EVENTS.slice(0, limit) };
    }

    const { output: parsedQuery } = await prompt({query: input.query});
    if (!parsedQuery) {
        return { results: [] };
    }

    let results = [...MOCK_EVENTS];

    if(parsedQuery.where) {
        for(const clause of parsedQuery.where) {
            results = results.filter(event => applyWhereClause(event, clause));
        }
    }

    if(parsedQuery.limit) {
        results = results.slice(0, parsedQuery.limit);
    }
    
    return { results };
  }
);

export async function runQuery(input: RunQueryInput): Promise<RunQueryOutput> {
  return runQueryFlow(input);
}
