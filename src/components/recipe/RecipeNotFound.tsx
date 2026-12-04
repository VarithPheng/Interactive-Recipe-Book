// Shown by the Detail and Edit pages when the id in the URL matches no recipe.
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function RecipeNotFound() {
  return (
    <section className="py-16">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">Recipe not found</h1>
      <p className="mt-2 text-muted-foreground">It may have been deleted, or the link is wrong.</p>
      <Button asChild className="mt-6">
        <Link to="/">Browse recipes</Link>
      </Button>
    </section>
  );
}
