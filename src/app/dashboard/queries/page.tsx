'use client';

import * as React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { generateQuery } from '@/ai/flows/generate-query-flow';
import { runQuery } from '@/ai/flows/run-query-flow';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { QueryResultsChart } from '@/components/dashboard/query-results-chart';

export default function QueriesPage() {
  const [prompt, setPrompt] = React.useState('');
  const [generatedQuery, setGeneratedQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [isRunning, setIsRunning] = React.useState(false);
  const [results, setResults] = React.useState<any[] | null>(null);
  const { toast } = useToast();

  const handleGenerateQuery = async () => {
    if (!prompt) return;
    setIsLoading(true);
    setGeneratedQuery('');
    setResults(null);
    try {
      const { query } = await generateQuery({ prompt });
      setGeneratedQuery(query);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error generating query',
        description: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunQuery = async () => {
    if (!generatedQuery) return;
    setIsRunning(true);
    setResults(null);
    try {
      const response = await runQuery({ query: generatedQuery });
      setResults(response.results);
      toast({
        title: "Query Executed",
        description: `Successfully ran the query and fetched ${response.results.length} results.`,
      });
    } catch (error) {
        console.error("Error running query:", error);
        toast({
            variant: 'destructive',
            title: 'Error Running Query',
            description: 'An unexpected error occurred while running the query.',
        });
    } finally {
        setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Queries</h2>
        <p className="text-muted-foreground">
          Use natural language to query your event data.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Query Builder</CardTitle>
          <CardDescription>Enter a prompt in plain English to generate a SQL query.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="e.g., 'Show me all signups from the USA in the last 7 days'"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-[100px]"
          />
          <Button onClick={handleGenerateQuery} disabled={isLoading || !prompt}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Query
          </Button>
        </CardContent>
      </Card>

      {generatedQuery && (
        <Card>
          <CardHeader>
            <CardTitle>Generated SQL Query</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <pre className="p-4 bg-muted rounded-md overflow-x-auto">
              <code className="text-sm">{generatedQuery}</code>
            </pre>
            <Button onClick={handleRunQuery} disabled={isRunning}>
              {isRunning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Run Query
            </Button>
          </CardContent>
        </Card>
      )}

      {results && (
        <Card>
          <CardHeader>
            <CardTitle>Query Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {results.length > 0 ? (
              <>
                <QueryResultsChart data={results} />
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Event Type</TableHead>
                      <TableHead>User ID</TableHead>
                      <TableHead>Country</TableHead>
                      <TableHead>UTM Source</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((event, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Badge variant={event.type === 'purchase' ? 'default' : 'secondary'}>{event.type}</Badge>
                        </TableCell>
                        <TableCell>{event.userId}</TableCell>
                        <TableCell>{event.properties.country}</TableCell>
                        <TableCell>{event.properties.source}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            ) : (
                <p>No results found for this query.</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
