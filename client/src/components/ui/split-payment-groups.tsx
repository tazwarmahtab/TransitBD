import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "./card";
import { Button } from "./button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "./dialog";
import { Input } from "./input";
import { Label } from "./label";
import { Avatar, AvatarFallback } from "./avatar";
import { Loader2, Plus, X, Users, UserPlus, Share2, Edit, Trash2 } from "lucide-react";
import { SplitPaymentGroup } from "@shared/schema";

export function SplitPaymentGroups() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [currentEditingGroup, setCurrentEditingGroup] = useState<SplitPaymentGroup | null>(null);

  const {
    data: groups,
    isLoading,
    error
  } = useQuery<SplitPaymentGroup[]>({
    queryKey: ["/api/split-payment-groups"],
    enabled: !!user
  });

  const createGroupMutation = useMutation({
    mutationFn: async (data: { name: string; members: string[] }) => {
      const res = await apiRequest("POST", "/api/split-payment-groups", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/split-payment-groups"] });
      toast({
        title: t("split_payment.group_created"),
        description: t("split_payment.group_created_description"),
      });
      handleCloseDialog();
    },
    onError: (error: Error) => {
      toast({
        title: t("split_payment.creation_failed"),
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const updateGroupMutation = useMutation({
    mutationFn: async (data: { id: number; name: string; members: string[] }) => {
      const res = await apiRequest("PATCH", `/api/split-payment-groups/${data.id}`, {
        name: data.name,
        members: data.members
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/split-payment-groups"] });
      toast({
        title: t("split_payment.group_updated"),
        description: t("split_payment.group_updated_description"),
      });
      handleCloseDialog();
    },
    onError: (error: Error) => {
      toast({
        title: t("split_payment.update_failed"),
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const deleteGroupMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/split-payment-groups/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/split-payment-groups"] });
      toast({
        title: t("split_payment.group_deleted"),
        description: t("split_payment.group_deleted_description"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("split_payment.delete_failed"),
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleAddMember = () => {
    if (!newMemberEmail) return;
    
    if (!newMemberEmail.includes('@')) {
      toast({
        title: t("split_payment.invalid_email"),
        description: t("split_payment.invalid_email_description"),
        variant: "destructive",
      });
      return;
    }
    
    if (members.includes(newMemberEmail)) {
      toast({
        title: t("split_payment.duplicate_email"),
        description: t("split_payment.duplicate_email_description"),
        variant: "destructive",
      });
      return;
    }
    
    setMembers([...members, newMemberEmail]);
    setNewMemberEmail("");
  };

  const handleRemoveMember = (email: string) => {
    setMembers(members.filter(member => member !== email));
  };

  const handleCreateGroup = () => {
    if (!groupName) {
      toast({
        title: t("split_payment.name_required"),
        description: t("split_payment.name_required_description"),
        variant: "destructive",
      });
      return;
    }
    
    if (members.length === 0) {
      toast({
        title: t("split_payment.members_required"),
        description: t("split_payment.members_required_description"),
        variant: "destructive",
      });
      return;
    }
    
    if (currentEditingGroup) {
      updateGroupMutation.mutate({
        id: currentEditingGroup.id,
        name: groupName,
        members
      });
    } else {
      createGroupMutation.mutate({
        name: groupName,
        members
      });
    }
  };

  const handleEditGroup = (group: SplitPaymentGroup) => {
    setCurrentEditingGroup(group);
    setGroupName(group.name);
    setMembers(group.members as string[]);
    setIsCreateDialogOpen(true);
  };

  const handleDeleteGroup = (id: number) => {
    if (confirm(t("split_payment.confirm_delete"))) {
      deleteGroupMutation.mutate(id);
    }
  };

  const handleOpenDialog = () => {
    setGroupName("");
    setMembers([]);
    setCurrentEditingGroup(null);
    setIsCreateDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsCreateDialogOpen(false);
    setGroupName("");
    setMembers([]);
    setNewMemberEmail("");
    setCurrentEditingGroup(null);
  };

  // Creates initials from email
  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  return (
    <>
      <Card className="shadow-lg ring-1 ring-border/10 bg-background/70 backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Split Payments</CardTitle>
          <CardDescription className="text-xs">
            Share transit costs
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-3">
          {isLoading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center py-4">
              <p className="text-destructive text-xs mb-2">{(error as Error).message}</p>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full px-3 h-8 text-xs"
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/split-payment-groups"] })}
              >
                Retry
              </Button>
            </div>
          ) : groups && groups.length > 0 ? (
            <div className="space-y-3">
              {groups.map((group) => (
                <div
                  key={group.id}
                  className="p-3 border border-border/50 rounded-lg bg-card/50 hover:bg-card/80 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-sm flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-primary" />
                        {group.name}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {(group.members as string[]).length + 1} members
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Share2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEditGroup(group)}>
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => handleDeleteGroup(group.id)}
                        disabled={deleteGroupMutation.isPending}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Avatar className="border border-primary h-6 w-6">
                      <AvatarFallback className="bg-primary text-primary-foreground text-[10px]">
                        {user?.username?.substring(0, 2).toUpperCase() || "ME"}
                      </AvatarFallback>
                    </Avatar>
                    {(group.members as string[]).map((member, index) => (
                      <Avatar key={index} className="h-6 w-6">
                        <AvatarFallback className="bg-muted text-muted-foreground text-[10px]">
                          {getInitials(member)}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground">
              <p className="text-sm">No groups yet</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="pt-0">
          <Button 
            size="sm" 
            className="w-full rounded-full text-xs" 
            onClick={handleOpenDialog}
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            New Group
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {currentEditingGroup ? "Edit Group" : "New Group"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Create a group to split transit costs
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-3">
            <div className="grid gap-1.5">
              <Label htmlFor="group-name" className="text-xs">Group Name</Label>
              <Input
                id="group-name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Enter group name"
                className="h-8 text-sm"
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="member-email" className="text-xs">Add Members</Label>
              <div className="flex gap-2">
                <Input
                  id="member-email"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="h-8 text-sm"
                />
                <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={handleAddMember}>
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {members.length > 0 && (
              <div className="grid gap-1.5">
                <Label className="text-xs">Members</Label>
                <div className="flex flex-wrap gap-1.5 border border-border/50 rounded-md p-2 bg-muted/30">
                  {members.map((member, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-1.5 bg-background py-1 px-2 rounded-full text-xs"
                    >
                      <span>{member}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full px-3 h-8 text-xs"
              onClick={handleCloseDialog}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="rounded-full px-3 h-8 text-xs"
              onClick={handleCreateGroup}
              disabled={createGroupMutation.isPending || updateGroupMutation.isPending}
            >
              {(createGroupMutation.isPending || updateGroupMutation.isPending) && (
                <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
              )}
              {currentEditingGroup ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}