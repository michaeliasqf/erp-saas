"use client";

import { useT } from "@/lib/lang";
import { useAuthStore } from "@/stores/auth-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User, Mail, Shield, Calendar } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function ProfilePage() {
  const t = useT();
  const { user } = useAuthStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <h1>{t("auth.profile")}</h1>
        <p>Información de su cuenta de usuario</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass border border-border/50 col-span-2 md:col-span-1">
          <CardHeader>
            <CardTitle>Información Personal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg font-semibold">{user?.firstName} {user?.lastName}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Nombre</Label>
                <Input value={user?.firstName || ""} readOnly className="bg-muted/50" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Apellido</Label>
                <Input value={user?.lastName || ""} readOnly className="bg-muted/50" />
              </div>
              <div className="space-y-1 col-span-2">
                <Label className="text-xs text-muted-foreground">Correo Electrónico</Label>
                <Input value={user?.email || ""} readOnly className="bg-muted/50" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border border-border/50 col-span-2 md:col-span-1">
          <CardHeader>
            <CardTitle>Información de la Cuenta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Shield className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Rol</p>
                <p className="text-sm text-muted-foreground capitalize">{user?.role || "-"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Miembro desde</p>
                <p className="text-sm text-muted-foreground">
                  {user?.createdAt ? formatDate(user.createdAt) : "-"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
