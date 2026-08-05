import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Index() {
  return (
    <div className="min-h-screen bg-background p-8">
      <Card>
        <CardHeader>
          <CardTitle>Notulensi Meeting - Doyan Group</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Aplikasi notulensi meeting sedang dimuat...
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
