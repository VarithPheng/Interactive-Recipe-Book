// Category, Recommended and protected (lock) badges for a recipe. Recommended = is_featured, set by the team in SQL.
import { LockIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Recipe } from '@/lib/types';

export function RecipeBadges({ recipe }: { recipe: Recipe }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Badge variant="secondary">{recipe.category}</Badge>
      {recipe.isFeatured && <Badge>Recommended</Badge>}
      {!recipe.canDelete && (
        <Badge variant="outline" title="Starter recipe: can't be edited or deleted">
          <LockIcon aria-hidden="true" />
          Protected
        </Badge>
      )}
    </div>
  );
}
