
"use client"
import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, PlusCircle } from "lucide-react";
import { useRouter } from "next/navigation";

type Member = {
  email: string;
  role: string;
};

const workspaces = [
    { id: "ws1", name: "Analytic Lab" },
    { id: "ws2", name: "Marketing Team" },
    { id: "ws3", name: "Product Development" },
];

export function UserNav() {
  const { toast } = useToast();
  const router = useRouter();
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [members, setMembers] = React.useState<Member[]>([{ email: '', role: 'Analyst' }]);
  const [activeWorkspace, setActiveWorkspace] = React.useState(workspaces[0]);


  const handleCreateTeam = () => {
    setDialogOpen(false);
    toast({
        title: "Workspace Created",
        description: "Your new workspace has been created successfully.",
    });
    setMembers([{ email: '', role: 'Analyst' }]);
  }

  const handleAddMember = () => {
    setMembers([...members, { email: '', role: 'Analyst' }]);
  }

  const handleMemberChange = (index: number, field: keyof Member, value: string) => {
    const newMembers = [...members];
    newMembers[index][field] = value;
    setMembers(newMembers);
  };
  
  const handleWorkspaceChange = (workspace: typeof workspaces[0]) => {
    setActiveWorkspace(workspace);
    router.push(`/dashboard?workspaceId=${workspace.id}`);
  }


  return (
    <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              <AvatarImage src="https://placehold.co/32x32.png" alt="@shadcn" />
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{activeWorkspace.name}</p>
              <p className="text-xs leading-none text-muted-foreground">
                m@example.com
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
             {workspaces.map((ws) => (
                <DropdownMenuItem key={ws.id} onSelect={() => handleWorkspaceChange(ws)}>
                  {ws.id === activeWorkspace.id && <Check className="w-4 h-4 mr-2" />}
                  {ws.name}
                </DropdownMenuItem>
             ))}
            <DialogTrigger asChild>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Create Workspace
                </DropdownMenuItem>
            </DialogTrigger>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">Settings</Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/">Log out</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a new workspace</DialogTitle>
          <DialogDescription>
            Enter a name and invite team members to your new workspace.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="workspaceName">Workspace Name</Label>
                <Input id="workspaceName" placeholder="e.g., Marketing Team" />
            </div>
            <div className="space-y-2">
                <Label>Invite Team Members</Label>
                {members.map((member, index) => (
                    <div key={index} className="flex items-center gap-2">
                        <Input 
                            type="email" 
                            placeholder="member@example.com" 
                            value={member.email}
                            onChange={(e) => handleMemberChange(index, 'email', e.target.value)}
                        />
                         <Select
                            value={member.role}
                            onValueChange={(value) => handleMemberChange(index, 'role', value)}
                        >
                            <SelectTrigger className="w-[120px]">
                                <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Analyst">Analyst</SelectItem>
                                <SelectItem value="Viewer">Viewer</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                ))}
            </div>
            <Button variant="outline" size="sm" onClick={handleAddMember}>Add another</Button>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateTeam}>Create Workspace</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
