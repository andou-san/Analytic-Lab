"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RefreshCw, Trash2, Eye, EyeOff } from "lucide-react";
import React from "react";
import { useToast } from "@/hooks/use-toast";


export function ApiKeyManager() {
    const [isKeyVisible, setIsKeyVisible] = React.useState(false);
    const { toast } = useToast();

    const apiKey = "ic_live_************************1234";

    const handleCopy = () => {
        navigator.clipboard.writeText(apiKey);
        toast({
            title: "API Key Copied",
            description: "The API key has been copied to your clipboard.",
        });
    }

    const handleRotate = () => {
        toast({
            title: "API Key Rotated",
            description: "A new API key has been generated.",
        });
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>
                    Manage your API keys for event ingestion. Be sure to keep them secure.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-2">
                    <Input readOnly value={isKeyVisible ? apiKey : "ic_live_************************1234"} type={isKeyVisible ? "text" : "password"} />
                    <Button variant="outline" size="icon" onClick={() => setIsKeyVisible(!isKeyVisible)}>
                        {isKeyVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button variant="outline" onClick={handleCopy}>Copy</Button>
                </div>
                <div className="mt-4 flex gap-2">
                    <Button variant="outline" onClick={handleRotate}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Rotate Key
                    </Button>
                    <Button variant="destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Revoke Key
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
