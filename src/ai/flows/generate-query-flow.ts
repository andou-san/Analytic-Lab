'use server';
/**
 * @fileOverview A flow for generating SQL queries from natural language.
 *
 * - generateQuery - A function that takes a natural language prompt and returns a SQL query.
 * - GenerateQueryInput - The input type for the generateQuery function.
 * - GenerateQueryOutput - The return type for the generateQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQueryInputSchema = z.object({
  prompt: z.string().describe('The natural language prompt to convert to a SQL query.'),
});
export type GenerateQueryInput = z.infer<typeof GenerateQueryInputSchema>;

const GenerateQueryOutputSchema = z.object({
  query: z.string().describe('The generated SQL query.'),
});
export type GenerateQueryOutput = z.infer<typeof GenerateQueryOutputSchema>;

export async function generateQuery(input: GenerateQueryInput): Promise<GenerateQueryOutput> {
  return generateQueryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQueryPrompt',
  input: {schema: GenerateQueryInputSchema},
  output: {schema: GenerateQueryOutputSchema},
  prompt: `You are a SQL expert. You are given a natural language prompt and you must convert it to a SQL query that would run on a table called 'events'.

The 'events' table has the following columns which correspond to fields in a Firestore document:

- \`type\`: STRING (e.g., "pageview", "signup", "purchase")
- \`ts\`: TIMESTAMP (the time the event occurred)
- \`userId\`: STRING (the ID of the user)
- \`sessionId\`: STRING (the session ID, can be null)
- \`properties\`: JSON (a flat map of custom properties, e.g., {"country": "USA", "source": "google"})

When querying properties, you should use syntax for accessing JSON fields, for example: \`JSON_EXTRACT(properties, '$.country') = 'USA'\`.

Prompt: {{{prompt}}}
`,
});

const generateQueryFlow = ai.defineFlow(
  {
    name: 'generateQueryFlow',
    inputSchema: GenerateQueryInputSchema,
    outputSchema: GenerateQueryOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
