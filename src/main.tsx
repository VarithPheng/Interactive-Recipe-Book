// Entry point. MealPlanProvider sits inside RecipesProvider because it reads the recipe list.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { MealPlanProvider } from '@/context/MealPlanContext';
import { RecipesProvider } from '@/context/RecipesContext';
import { ShoppingListProvider } from '@/context/ShoppingListContext';
import { App } from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FavoritesProvider>
      <RecipesProvider>
        <ShoppingListProvider>
          <MealPlanProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </MealPlanProvider>
        </ShoppingListProvider>
      </RecipesProvider>
    </FavoritesProvider>
  </StrictMode>,
);
