
'use client';
import { Download, Users, DollarSign, Activity, Eye, Loader2 } from "lucide-react"
import * as React from 'react';
import { Button } from "@/components/ui/button"
import { DateRangePicker } from "@/components/dashboard/date-range-picker"
import { StatsCard } from "@/components/dashboard/stats-card"
import { TimeSeriesChart } from "@/components/dashboard/time-series-chart"
import { FunnelChart } from "@/components/dashboard/funnel-chart"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { exportEvents } from "@/ai/flows/export-events-flow";
import { runQuery, type RunQueryOutput } from "@/ai/flows/run-query-flow";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearchParams } from "next/navigation";

export default function DashboardPage() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const workspaceId = searchParams.get('workspaceId') || 'ws1';

  const [isExporting, setIsExporting] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [data, setData] = React.useState<RunQueryOutput['results']>([]);

  React.useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const response = await runQuery({ query: 'SELECT * FROM events', workspaceId });
        setData(response.results);
      } catch (error) {
        console.error("Failed to load dashboard data", error);
        toast({
          variant: "destructive",
          title: "Failed to load data",
          description: "Could not load dashboard data. Please try again.",
        })
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [toast, workspaceId]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const { csv } = await exportEvents({ query: "all recent events" });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "events.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Export failed:", error);
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: "Could not export the event data. Please try again.",
      });
    } finally {
      setIsExporting(false);
    }
  };
  
  const { totalRevenue, signups, pageviews, recentEvents, activeNow } = React.useMemo(() => {
    if (!data) return { totalRevenue: 0, signups: 0, pageviews: 0, recentEvents: [], activeNow: 0 };

    const revenue = data
      .filter(e => e.type === 'purchase' && e.properties.value)
      .reduce((sum, e) => sum + (e.properties.value || 0), 0);
      
    const signupsCount = data.filter(e => e.type === 'signup').length;
    const pageviewsCount = data.filter(e => e.type === 'pageview').length;
    
    const sortedEvents = [...data].sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime());
    
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const activeUsers = new Set(
        data
        .filter(e => new Date(e.ts) > fiveMinutesAgo)
        .map(e => e.userId)
    );

    return {
      totalRevenue: revenue,
      signups: signupsCount,
      pageviews: pageviewsCount,
      recentEvents: sortedEvents.slice(0, 7),
      activeNow: activeUsers.size
    };
  }, [data]);


  return (
    <>
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <DateRangePicker />
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export CSV
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? <Skeleton className="h-[105px]" /> : <StatsCard title="Total Revenue" value={`$${totalRevenue.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} description="+20.1% from last month" icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} />}
        {isLoading ? <Skeleton className="h-[105px]" /> : <StatsCard title="Sign-ups" value={`+${signups.toLocaleString()}`} description="+180.1% from last month" icon={<Users className="h-4 w-4 text-muted-foreground" />} />}
        {isLoading ? <Skeleton className="h-[105px]" /> : <StatsCard title="Pageviews" value={pageviews.toLocaleString()} description="+19% from last month" icon={<Eye className="h-4 w-4 text-muted-foreground" />} />}
        {isLoading ? <Skeleton className="h-[105px]" /> : <StatsCard title="Active Now" value={activeNow.toString()} description="Users currently on the site" icon={<Activity className="h-4 w-4 text-muted-foreground" />} />}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-1 lg:col-span-4">
          {isLoading ? <Skeleton className="h-[433px]" /> : <TimeSeriesChart data={data} />}
        </div>
        <div className="col-span-1 lg:col-span-3">
          {isLoading ? <Skeleton className="h-[433px]" /> : <FunnelChart data={data} />}
        </div>
      </div>
      <div>
        <h3 className="text-2xl font-bold tracking-tight mb-4">Recent Events</h3>
        {isLoading ? (
          <div className="rounded-md border">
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
                {Array.from({ length: 7 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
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
            {recentEvents.map((event, index) => (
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
        )}
      </div>
    </>
  )
}
