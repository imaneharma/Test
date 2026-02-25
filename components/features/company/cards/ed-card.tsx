import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EDAuditTrail } from '@/lib/types/company';

interface EDCardProps {
  data: EDAuditTrail[];
}

export function EDCard({ data }: EDCardProps) {
  if (!data || data.length === 0) {
    return <div className="text-muted-foreground">No ED data</div>;
  }

  const auditTrail = data[0];
  const score = parseFloat(auditTrail.Score) || 0;

  const tocadeItems = Object.entries(auditTrail)
    .filter(([key]) => key.startsWith('Tocade_'))
    .map(([key, value]) => {
      const name = key.replace('Tocade_', '');
      const storyKey = `Story_${name}`;
      return {
        name,
        floatValue: parseFloat(value as string) || 0,
        story: (auditTrail as any)[storyKey] || '',
      };
    })
    .sort((a, b) => b.floatValue - a.floatValue);

  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <CardTitle>ED Indicators</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-sm text-muted-foreground mb-2">Priority Level</div>
          <div className="text-3xl font-bold">
            {score.toFixed(2)}
          </div>
        </div>
        {tocadeItems.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tocadeItems.map((item, idx) => {
              const isActive = item.floatValue > 0;

              return (
                <Badge
                  key={idx}
                  variant={isActive ? 'default' : 'outline'}
                  className="min-w-[110px] flex-col h-auto py-2 cursor-pointer hover:-translate-y-0.5 transition-transform"
                  title={item.story}
                >
                  <div className="font-bold text-xs">{item.name}</div>
                  <div className="text-sm">{item.floatValue.toFixed(2)}</div>
                </Badge>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
