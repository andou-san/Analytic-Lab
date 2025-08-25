import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { List, ListItem } from "@/components/ui/list";
import { CheckCircle, Users, Briefcase, BarChart, Target, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AboutPage() {
  const keyFeatures = [
    "Workspace Management: Set up workspaces, invite team members, and manage permissions.",
    "Dashboard Builder: Create and customize dashboards with various data visualizations.",
    "AI-Powered Queries: Use natural language to query your event data without writing SQL.",
    "Funnel Visualization: Understand user flows and identify drop-off points in your conversion funnels.",
    "Time Series Analysis: Track how your key metrics evolve over time.",
    "Secure Event Ingestion: Easily send data from your applications using a secure REST API endpoint.",
    "CSV Export: Export your data for further analysis in external tools.",
  ];

  const targetAudiences = [
    {
      title: "Product Managers",
      icon: <Target className="h-8 w-8 text-primary" />,
      description: "Understand feature adoption, user engagement, and identify friction points to build better products.",
    },
    {
      title: "Marketers",
      icon: <BarChart className="h-8 w-8 text-primary" />,
      description: "Track campaign performance, analyze conversion funnels, and optimize your marketing spend.",
    },
    {
      title: "Business Analysts",
      icon: <Users className="h-8 w-8 text-primary" />,
      description: "Democratize data access and answer complex questions quickly without extensive SQL knowledge.",
    },
    {
      title: "Founders & Executives",
      icon: <Briefcase className="h-8 w-8 text-primary" />,
      description: "Get a high-level overview of business health and track key performance indicators at a glance.",
    }
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">About Analytic Lab</h2>
        <p className="text-muted-foreground">
          Your all-in-one B2B analytics solution.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>What is Analytic Lab?</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Analytic Lab is a powerful B2B analytics SaaS platform designed to help you understand user behavior, track key metrics, and make data-driven decisions with ease.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Main Objective</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The primary objective of Analytic Lab is to provide businesses with a clear and intuitive way to visualize their data, uncover insights from user events, and ultimately drive growth by understanding how users interact with their products. We aim to democratize data analytics, making it accessible to everyone in your organization, not just data scientists.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Features</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {keyFeatures.map((feature, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-primary mt-1 shrink-0" />
                <span className="text-muted-foreground">{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Who Benefits from Analytic Lab?</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-6">
          {targetAudiences.map((audience) => (
            <div key={audience.title} className="flex items-start gap-4">
              <div className="shrink-0">{audience.icon}</div>
              <div>
                <h4 className="text-lg font-semibold">{audience.title}</h4>
                <p className="text-muted-foreground">{audience.description}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Ready to get started?</CardTitle>
            <CardDescription>
                Unlock the power of your data and start making smarter decisions today.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <Button asChild>
                <Link href="#">
                    Register Now <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
            </Button>
        </CardContent>
      </Card>

    </div>
  );
}
