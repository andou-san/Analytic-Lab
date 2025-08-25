'use server';
/**
 * @fileOverview A flow for exporting event data to CSV format.
 * 
 * - exportEvents - A function that takes a query and returns a CSV string.
 * - ExportEventsInput - The input type for the exportEvents function.
 * - ExportEventsOutput - The return type for the exportEvents function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExportEventsInputSchema = z.object({
  query: z.string().describe('The natural language query describing which events to export.'),
});
export type ExportEventsInput = z.infer<typeof ExportEventsInputSchema>;

const ExportEventsOutputSchema = z.object({
  csv: z.string().describe('The generated CSV data as a string.'),
});
export type ExportEventsOutput = z.infer<typeof ExportEventsOutputSchema>;

// Helper function to generate a larger set of mock data
function createMockData(count: number) {
  const eventTypes = ['pageview', 'signup', 'purchase', 'button_click', 'form_submit'];
  const countries = ['USA', 'Germany', 'Canada', 'UK', 'Japan', 'Australia', 'Brazil', 'India'];
  const sources = ['google', 'facebook', 'direct', 'twitter', 'linkedin', 'organic'];
  const events = [];
  const startDate = new Date('2024-07-01T00:00:00Z').getTime();

  for (let i = 0; i < count; i++) {
    const eventType = eventTypes[i % eventTypes.length];
    const properties: any = {
        country: countries[i % countries.length],
        source: sources[i % sources.length],
        page: `/page-${i % 20}`,
    };
    if (eventType === 'purchase') {
        properties.value = Math.floor(Math.random() * 200) + 10; // Random value between 10 and 209
    }

    const timestamp = new Date(startDate + i * 60000 * 30); // 30 minutes interval
    events.push({
      type: eventType,
      userId: `user-${100 + (i % 150)}`,
      sessionId: `session-${500 + (i % 50)}`,
      ts: timestamp.toISOString(),
      properties: properties,
    });
  }
  return events;
}

const MOCK_EVENTS = createMockData(500);


function convertToCsv(data: Record<string, any>[]): string {
  if (data.length === 0) {
    return '';
  }
  // Flatten properties for CSV
  const flattenedData = data.map(event => {
    const { properties, ...rest } = event;
    return { ...rest, ...properties };
  });

  const headers = Object.keys(flattenedData[0]);
  const csvRows = [
    headers.join(','), // header row
    ...flattenedData.map(row =>
      headers.map(fieldName => JSON.stringify(row[fieldName] ?? '')).join(',')
    )
  ];
  return csvRows.join('\r\n');
}

const exportEventsFlow = ai.defineFlow(
  {
    name: 'exportEventsFlow',
    inputSchema: ExportEventsInputSchema,
    outputSchema: ExportEventsOutputSchema,
  },
  async (input) => {
    // In a real application, you would query your database based on `input.query`.
    // For this prototype, we will just use the mock data.
    const eventsToExport = MOCK_EVENTS;
    
    const csv = convertToCsv(eventsToExport);
    
    return { csv };
  }
);


export async function exportEvents(input: ExportEventsInput): Promise<ExportEventsOutput> {
    return exportEventsFlow(input);
}
