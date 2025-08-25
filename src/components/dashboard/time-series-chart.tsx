
"use client"

import { TrendingUp } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis, Tooltip } from "recharts"
import * as React from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { type RunQueryOutput } from "@/ai/flows/run-query-flow"

const chartConfig = {
  signups: {
    label: "Sign-ups",
    color: "hsl(var(--primary))",
  },
  pageviews: {
    label: "Pageviews",
    color: "hsl(var(--chart-2))",
  }
}

type TimeSeriesChartProps = {
    data: RunQueryOutput['results']
}

export function TimeSeriesChart({ data }: TimeSeriesChartProps) {

  const chartData = React.useMemo(() => {
    const dailyData: Record<string, { date: string, signups: number, pageviews: number }> = {};
    
    data.forEach(event => {
      const date = new Date(event.ts).toISOString().split('T')[0]; // Group by day
      if (!dailyData[date]) {
        dailyData[date] = { date, signups: 0, pageviews: 0 };
      }
      if (event.type === 'signup') {
        dailyData[date].signups++;
      } else if (event.type === 'pageview') {
        dailyData[date].pageviews++;
      }
    });

    return Object.values(dailyData).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [data]);


  return (
    <Card>
      <CardHeader>
        <CardTitle>Key Metrics Over Time</CardTitle>
        <CardDescription>Signups and Pageviews over the selected period.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <LineChart
            data={chartData}
            margin={{
              top: 5,
              right: 10,
              left: 10,
              bottom: 0,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <Tooltip content={<ChartTooltipContent />} />
            <Line
              dataKey="signups"
              type="monotone"
              stroke="var(--color-signups)"
              strokeWidth={2}
              dot={false}
              name="Signups"
            />
             <Line
              dataKey="pageviews"
              type="monotone"
              stroke="var(--color-pageviews)"
              strokeWidth={2}
              dot={false}
              name="Pageviews"
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 font-medium leading-none">
              Trending up <TrendingUp className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 leading-none text-muted-foreground">
              Showing key metrics for the last 30 days
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
