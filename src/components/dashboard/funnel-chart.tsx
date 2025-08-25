
"use client"

import { Funnel, FunnelChart as RechartsFunnelChart, LabelList, ResponsiveContainer, Tooltip } from "recharts"
import * as React from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { type RunQueryOutput } from "@/ai/flows/run-query-flow"

const chartConfig = {
  value: {
    label: "Value",
  },
  name: {
    label: "Name",
  },
}

type FunnelChartProps = {
    data: RunQueryOutput['results']
}

export function FunnelChart({ data }: FunnelChartProps) {
  const chartData = React.useMemo(() => {
    const pageviews = data.filter(e => e.type === 'pageview').length;
    const formSubmits = data.filter(e => e.type === 'form_submit').length;
    const signups = data.filter(e => e.type === 'signup').length;
    const purchases = data.filter(e => e.type === 'purchase').length;
    
    // A logical funnel should be a subset of the previous step.
    // We'll create a more logical sequence.
    const funnelSteps = [
        { value: pageviews, name: 'Page View', fill: 'hsl(var(--chart-1))' },
        { value: formSubmits, name: 'Form Submit', fill: 'hsl(var(--chart-2))' },
        { value: signups, name: 'Signup', fill: 'hsl(var(--chart-3))' },
        { value: purchases, name: 'Purchase', fill: 'hsl(var(--chart-5))' },
    ].sort((a,b) => b.value - a.value); // Sort to ensure funnel shape

    return funnelSteps;
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Conversion Funnel</CardTitle>
        <CardDescription>Represents the user journey from initial page view to final purchase.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[300px]">
          <RechartsFunnelChart>
            <Tooltip content={<ChartTooltipContent />} />
            <Funnel
                dataKey="value"
                data={chartData}
                nameKey="name"
            >
                <LabelList position="right" stroke="none" dataKey="name" className="fill-foreground" />
            </Funnel>
          </RechartsFunnelChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
