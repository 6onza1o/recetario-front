import React, { useEffect, useMemo, useState } from "react";

type Recipe = {
  id: string;
  source: "mine" | "community";
  title: string;
  description: string;
  rating: number;
  reviewsCount?: number;
  imageUrl: string;
  timeMins: number;
  servings: number;
  difficulty: "Fácil" | "Media" | "Difícil";
  tags: string[];
  ingredients: { name: string; qty: string }[];
  steps: { title: string; body: string; timerMins?: number }[];
  createdAt: string;
  lastCookedAt?: string | null;
  isFavorite?: boolean;
  author?: { name: string; avatarUrl: string };
};

type RecipeDetailProps = {
  recipe?: Recipe;
  onBack?: () => void;
};

const defaultRecipe: Recipe = {
  id: "demo-detail",
  source: "mine",
  title: "Lasaña Cremosa de Domingo",
  description: "Capas doraditas con queso fundido y salsa suave. Perfecta para lucirte.",
  rating: 4.8,
  reviewsCount: 184,
  imageUrl: "https://picsum.photos/seed/recipe-detail/1200/900",
  timeMins: 55,
  servings: 4,
  difficulty: "Media",
  tags: ["Comfort", "Familia", "Horno"],
  createdAt: new Date().toISOString(),
  ingredients: [
    { name: "Pasta para lasaña", qty: "12 láminas" },
    { name: "Carne molida", qty: "400 g" },
    { name: "Salsa de tomate", qty: "2 tazas" },
    { name: "Crema", qty: "1 taza" },
    { name: "Queso mozzarella", qty: "250 g" },
    { name: "Cebolla", qty: "1 unidad" },
  ],
  steps: [
    { title: "Prepara la base", body: "Sofríe cebolla y carne hasta que estén doradas y jugosas.", timerMins: 8 },
    { title: "Agrega la salsa", body: "Incorpora tomate y crema, cocina hasta espesar.", timerMins: 10 },
    { title: "Arma las capas", body: "Alterna pasta, salsa y queso en una fuente engrasada." },
    { title: "Hornea", body: "Hornea hasta gratinar y deja reposar 5 minutos antes de servir.", timerMins: 25 },
  ],
};

const ShareDishModule: React.FC = () => {
  const [preview, setPreview] = useState<string | null>(null);
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
      <h3 className="text-lg font-semibold">Comparte tu plato</h3>
      <p className="mt-1 text-sm text-slate-600">¡Se ve increíble! Compártelo con la comunidad ✨</p>
      <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-r from-orange-400 to-amber-400 px-4 py-2 text-sm font-semibold text-white focus-within:ring-2 focus-within:ring-orange-500">
        Subir foto de mi resultado
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label="Subir foto de mi resultado"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setPreview(URL.createObjectURL(file));
          }}
        />
      </label>
      {preview && <img src={preview} alt="Resultado preparado" className="mt-4 aspect-video w-full rounded-2xl object-cover" />}
    </section>
  );
};

const RecipeDetail: React.FC<RecipeDetailProps> = ({ recipe = defaultRecipe, onBack }) => {
  const [favorite, setFavorite] = useState(!!recipe.isFavorite);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [doneSteps, setDoneSteps] = useState<Record<number, boolean>>({});
  const [shoppingAdded, setShoppingAdded] = useState(false);
  const [timers, setTimers] = useState<Record<number, number>>({});
  const [cookingMode, setCookingMode] = useState(false);
  const [focusStep, setFocusStep] = useState(0);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((current) => {
        const next: Record<number, number> = { ...current };
        Object.keys(next).forEach((key) => {
          const idx = Number(key);
          if (next[idx] > 0) next[idx] -= 1;
        });
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const completedCount = useMemo(() => Object.values(doneSteps).filter(Boolean).length, [doneSteps]);

  const formatTimer = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  const shareRecipe = async () => {
    const text = `Estoy cocinando ${recipe.title} ⭐${recipe.rating.toFixed(1)} - ¡se ve brutal!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.title, text });
        return;
      } catch {
        // noop
      }
    }
    await navigator.clipboard.writeText(text);
    alert("Mensaje copiado para compartir 💛");
  };

  useEffect(() => {
    if (completedCount === recipe.steps.length && recipe.steps.length > 0) {
      setCelebrate(true);
      const timer = setTimeout(() => setCelebrate(false), 2200);
      return () => clearTimeout(timer);
    }
  }, [completedCount, recipe.steps.length]);

  if (cookingMode) {
    const step = recipe.steps[focusStep];
    return (
      <div className="relative min-h-screen bg-slate-900 p-4 text-white">
        {celebrate && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 18 }).map((_, i) => (
              <span key={i} className="absolute h-2 w-2 animate-bounce rounded-full" style={{ left: `${(i * 5 + 7) % 100}%`, top: `${(i * 13 + 8) % 60}%`, background: ["#fbbf24", "#fb7185", "#34d399"][i % 3] }} />
            ))}
          </div>
        )}
        <button onClick={() => setCookingMode(false)} className="min-h-11 rounded-2xl border border-white/40 px-4 text-sm">Salir del modo cocina</button>
        <p className="mt-4 text-sm text-amber-300">Pantalla activa: mantén este modo abierto para cocinar sin distracciones.</p>
        <div className="mt-6 rounded-3xl bg-white/10 p-6 backdrop-blur">
          <p className="text-sm text-slate-200">Paso {focusStep + 1}/{recipe.steps.length}</p>
          <h2 className="mt-2 text-3xl font-bold leading-tight">{step.title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-100">{step.body}</p>
          {step.timerMins && <p className="mt-4 text-xl">⏱️ {formatTimer(timers[focusStep] ?? step.timerMins * 60)}</p>}
        </div>
        <div className="mt-6 flex gap-2">
          <button onClick={() => setFocusStep((s) => Math.max(0, s - 1))} className="min-h-11 flex-1 rounded-2xl bg-white/15">Anterior</button>
          <button onClick={() => setDoneSteps((d) => ({ ...d, [focusStep]: true }))} className="min-h-11 flex-1 rounded-2xl bg-emerald-400 text-emerald-950">Marcar listo</button>
          <button onClick={() => setFocusStep((s) => Math.min(recipe.steps.length - 1, s + 1))} className="min-h-11 flex-1 rounded-2xl bg-white/15">Siguiente</button>
        </div>
        {completedCount === recipe.steps.length && <button className="mt-4 min-h-11 w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 font-semibold text-slate-900">Finalizar 🎉</button>}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50/60 pb-10 text-slate-800">
      <section className="relative overflow-hidden">
        <img src={recipe.imageUrl} alt={recipe.title} className="aspect-video w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/30 to-transparent" />
        <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
          <button aria-label="Volver" onClick={() => (onBack ? onBack() : history.back())} className="min-h-11 min-w-11 rounded-full bg-white/90">←</button>
          <div className="flex gap-2">
            <button aria-label="Favorito" onClick={() => setFavorite((f) => !f)} className="min-h-11 min-w-11 rounded-full bg-white/90">{favorite ? "💛" : "🤍"}</button>
            <button aria-label="Compartir" onClick={shareRecipe} className="min-h-11 min-w-11 rounded-full bg-white/90">🔗</button>
          </div>
        </div>
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h1 className="text-3xl font-bold md:text-4xl">{recipe.title}</h1>
          <p className="mt-2 text-sm">⭐ {recipe.rating.toFixed(1)} · {recipe.timeMins} min · {recipe.servings} porciones · {recipe.difficulty}</p>
          {(recipe.rating > 4.6 || (recipe.reviewsCount ?? 0) > 120) && <span className="mt-3 inline-flex rounded-full bg-amber-300/95 px-3 py-1 text-xs font-semibold text-amber-950">🔥 Tendencia</span>}
        </div>
      </section>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 pt-6 md:px-6">
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Ingredientes</h2>
            <button onClick={() => setShoppingAdded((v) => !v)} className="min-h-11 rounded-2xl bg-orange-500 px-4 text-sm font-semibold text-white">{shoppingAdded ? "Añadido ✓" : "Agregar a lista de compras"}</button>
          </div>
          <ul className="space-y-2">
            {recipe.ingredients.map((ing) => (
              <li key={ing.name}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl bg-orange-50 px-3">
                  <input type="checkbox" checked={!!checkedIngredients[ing.name]} onChange={() => setCheckedIngredients((c) => ({ ...c, [ing.name]: !c[ing.name] }))} className="h-5 w-5" />
                  <span className="text-sm font-medium">{ing.name}</span>
                  <span className="ml-auto text-xs text-slate-500">{ing.qty}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Pasos</h2>
            <button onClick={() => setCookingMode(true)} className="min-h-11 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-4 text-sm font-semibold text-white">Modo Cocina</button>
          </div>
          <div className="space-y-3">
            {recipe.steps.map((step, index) => (
              <article key={step.title} className="rounded-2xl border border-orange-100 p-4">
                <p className="text-xs text-slate-500">Paso {index + 1}</p>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{step.body}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => setDoneSteps((d) => ({ ...d, [index]: !d[index] }))} className="min-h-11 rounded-xl border border-orange-200 px-3 text-sm">{doneSteps[index] ? "Listo ✓" : "Marcar listo"}</button>
                  {step.timerMins && (
                    <button onClick={() => setTimers((t) => ({ ...t, [index]: step.timerMins! * 60 }))} className="min-h-11 rounded-xl border border-orange-200 px-3 text-sm">
                      Iniciar temporizador {timers[index] !== undefined ? `(${formatTimer(timers[index])})` : `(${step.timerMins} min)`}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <ShareDishModule />
      </main>
    </div>
  );
};

export default RecipeDetail;
