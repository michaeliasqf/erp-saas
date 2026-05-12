"use client";

import { useState } from "react";
import { useT } from "@/lib/lang";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/theme-store";
import { Sun, Moon, Bell, Globe, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const t = useT();
  const { theme, toggleTheme } = useThemeStore();
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success("Configuración guardada exitosamente");
    }, 1000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <h1>{t("auth.settings")}</h1>
        <p>Configure las preferencias del sistema</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        <Card className="glass border border-border/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <CardTitle>Idioma</CardTitle>
            </div>
            <CardDescription>Configure el idioma del sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium">Idioma actual</p>
                <p className="text-sm text-muted-foreground">Español (Paraguay)</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">Único</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border border-border/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              {theme === "light" ? <Sun className="h-5 w-5 text-primary" /> : <Moon className="h-5 w-5 text-primary" />}
              <CardTitle>Apariencia</CardTitle>
            </div>
            <CardDescription>Cambie el tema de la interfaz</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium">Modo</p>
                <p className="text-sm text-muted-foreground capitalize">{theme === "light" ? "Claro" : "Oscuro"}</p>
              </div>
              <Button variant="outline" size="sm" onClick={toggleTheme}>
                {theme === "light" ? <Moon className="h-4 w-4 mr-2" /> : <Sun className="h-4 w-4 mr-2" />}
                Cambiar a {theme === "light" ? "oscuro" : "claro"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass border border-border/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle>Notificaciones</CardTitle>
            </div>
            <CardDescription>Configure las notificaciones del sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium">Notificaciones por correo</p>
                <p className="text-sm text-muted-foreground">Reciba alertas importantes por correo electrónico</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-success/10 text-success font-medium">Activado</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
