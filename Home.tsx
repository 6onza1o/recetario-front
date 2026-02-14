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

type HomeProps = {
  onOpenRecipe?: (recipe: Recipe) => void;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const formatDate = (date: string | null | undefined) => {
  if (!date) return "Aún no cocinada";
  return new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date));
};

const emojiTag = (tag: string) => {
  const key = tag.toLowerCase();
  if (key.includes("postre") || key.includes("dulce")) return "🍰";
  if (key.includes("salud") || key.includes("verde") || key.includes("ensalada")) return "🥗";
  return "🍝";
};

const substituteMap: Record<string, string[]> = {
  crema: ["leche", "mantequilla", "yogurt"],
  yogurt: ["crema"],
  mantequilla: ["aceite de oliva"],
  azúcar: ["miel"],
  queso: ["tofu"],
};

const buildRecipes = (): Recipe[] => {
  const mine = Array.from({ length: 14 }).map((_, i) => ({
    id: `mine-${i + 1}`,
    source: "mine" as const,
    title: ["Pasta Cremosa Feliz", "Bowl Arcoíris", "Tacos Doraditos", "Risotto Limoncito", "Pizza Casera Alegre"][i % 5] + ` ${i + 1}`,
    description: "Una receta fácil y deliciosa para compartir en casa con mucho sabor.",
    rating: clamp(4 + (i % 7) * 0.12, 0, 5),
    imageUrl: `https://picsum.photos/seed/mine-${i + 1}/1200/900`,
    timeMins: 15 + (i % 5) * 10,
    servings: 2 + (i % 4),
    difficulty: (["Fácil", "Media", "Difícil"] as const)[i % 3],
    tags: i % 3 === 0 ? ["Postres", "Casero", "Antojo"] : i % 3 === 1 ? ["Saludables", "Rápidas", "Colorido"] : ["Comfort", "Familia", "Cena"],
    ingredients: [
      { name: "Pasta", qty: "250g" },
      { name: "Crema", qty: "200ml" },
      { name: "Ajo", qty: "2 dientes" },
      { name: "Queso", qty: "100g" },
      { name: "Tomate", qty: "1 taza" },
      { name: "Albahaca", qty: "al gusto" },
    ],
    steps: [
      { title: "Preparar base", body: "Pica y organiza todos los ingredientes para cocinar con fluidez.", timerMins: 5 },
      { title: "Cocinar", body: "Saltea y mezcla hasta lograr una textura cremosa y apetecible.", timerMins: 12 },
      { title: "Servir", body: "Sirve caliente y decora con hierbas frescas para un look wow." },
    ],
    createdAt: new Date(2025, 0, i + 1).toISOString(),
    lastCookedAt: i % 2 === 0 ? new Date(2026, 0, i + 5).toISOString() : null,
    isFavorite: i % 4 === 0,
  }));

  const community = Array.from({ length: 10 }).map((_, i) => ({
    id: `community-${i + 1}`,
    source: "community" as const,
    title: ["Cheesecake de la Abuela", "Ensalada Glow", "Curry de Coco", "Panqueques Nube", "Sopa Thai"][i % 5] + ` ${i + 1}`,
    description: "Receta trending de la comunidad, ideal para sorprender y compartir.",
    rating: clamp(4.1 + (i % 6) * 0.14, 0, 5),
    reviewsCount: 30 + i * 17,
    imageUrl: `https://picsum.photos/seed/community-${i + 1}/1200/900`,
    timeMins: 18 + (i % 4) * 9,
    servings: 2 + (i % 3),
    difficulty: (["Fácil", "Media", "Difícil"] as const)[(i + 1) % 3],
    tags: ["Tendencia", "Foodie", i % 2 ? "Saludables" : "Postres"],
    ingredients: [
      { name: "Yogurt", qty: "150g" },
      { name: "Miel", qty: "2 cdas" },
      { name: "Frutas", qty: "1 taza" },
      { name: "Avena", qty: "100g" },
    ],
    steps: [
      { title: "Mezclar", body: "Integra todos los ingredientes con movimientos suaves." },
      { title: "Montar", body: "Emplata con estilo para que quede irresistible." },
    ],
    createdAt: new Date(2025, 1, i + 2).toISOString(),
    author: { name: ["Ana", "Luis", "Marta", "Diego", "Sofi"][i % 5], avatarUrl: `https://picsum.photos/seed/avatar-${i + 1}/100/100` },
  }));

  return [...mine, ...community];
};

const recipesData = buildRecipes();

const ShareDishModule: React.FC = () => {
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-orange-100">
      <h3 className="text-lg font-semibold text-slate-800">Comparte tu plato</h3>
      <p className="mt-1 text-sm text-slate-600">¡Se ve increíble! Compártelo con la comunidad ✨</p>
      <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-2 text-sm font-semibold text-white transition hover:brightness-105 focus-within:outline-none focus-within:ring-2 focus-within:ring-orange-500">
        Subir foto de mi resultado
        <input
          aria-label="Subir foto de mi resultado"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setPreview(URL.createObjectURL(file));
          }}
        />
      </label>
      {preview && <img src={preview} alt="Vista previa del plato" className="mt-4 aspect-video w-full rounded-2xl object-cover" />}
    </section>
  );
};

const Home: React.FC<HomeProps> = ({ onOpenRecipe }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todas");
  const [ingredientInput, setIngredientInput] = useState("");
  const [ingredientChips, setIngredientChips] = useState<string[]>([]);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const mineRecipes = useMemo(() => recipesData.filter((r) => r.source === "mine"), []);
  const communityRecipes = useMemo(() => recipesData.filter((r) => r.source === "community"), []);

  const filteredMine = useMemo(() => {
    return mineRecipes
      .filter((r) => {
        if (!query.trim()) return true;
        const text = `${r.title} ${r.description} ${r.ingredients.map((i) => i.name).join(" ")}`.toLowerCase();
        return text.includes(query.toLowerCase());
      })
      .filter((r) => {
        if (filter === "Favoritas") return !!r.isFavorite;
        if (filter === "Rápidas <20m") return r.timeMins < 20;
        if (filter === "Saludables") return r.tags.some((t) => t.toLowerCase().includes("salud"));
        if (filter === "Postres") return r.tags.some((t) => t.toLowerCase().includes("postre"));
        return true;
      });
  }, [mineRecipes, query, filter]);

  const recommendations = useMemo(() => {
    const chips = ingredientChips.map((c) => c.toLowerCase());
    return recipesData
      .map((recipe) => {
        const ingredients = recipe.ingredients.map((i) => i.name.toLowerCase());
        let score = 0;
        chips.forEach((chip) => {
          const direct = ingredients.some((name) => name.includes(chip) || chip.includes(name));
          const substituteHit = Object.entries(substituteMap).some(([base, subs]) => {
            const hasBase = ingredients.some((ing) => ing.includes(base));
            const hasSub = subs.some((s) => s.includes(chip) || chip.includes(s));
            return hasBase && hasSub;
          });
          if (direct) score += 2;
          else if (substituteHit) score += 1;
        });
        return { recipe, score, total: Math.max(chips.length * 2, 1) };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [ingredientChips]);

  const shareRecipe = async (recipe: Recipe) => {
    const text = `Te comparto: ${recipe.title} ⭐${recipe.rating.toFixed(1)} - ${recipe.timeMins} min`;
    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.title, text });
        return;
      } catch {
        // noop
      }
    }
    await navigator.clipboard.writeText(text);
    alert("Texto copiado para compartir 💛");
  };

  const topWeek = [...communityRecipes].sort((a, b) => (b.reviewsCount ?? 0) - (a.reviewsCount ?? 0)).slice(0, 3);

  const addIngredientChip = () => {
    const next = ingredientInput.trim().toLowerCase();
    if (!next || ingredientChips.includes(next)) return;
    setIngredientChips((prev) => [...prev, next]);
    setIngredientInput("");
  };

  return (
    <div className="min-h-screen bg-orange-50/60 pb-24 text-slate-800">
      <header className="sticky top-0 z-20 border-b border-orange-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-6">
          <h1 className="text-xl font-bold">Mi Recetario</h1>
          <input aria-label="Buscar recetas" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar recetas, ingredientes…" className="min-h-11 flex-1 rounded-2xl border border-orange-200 bg-white px-4 text-sm outline-none transition focus:ring-2 focus:ring-orange-400" />
          <button aria-label="Nueva receta" className="min-h-11 rounded-2xl bg-gradient-to-r from-orange-400 to-amber-400 px-4 text-sm font-semibold text-white shadow-sm transition hover:brightness-105">+ Nueva receta</button>
          <button aria-label="Perfil" className="min-h-11 min-w-11 rounded-full border border-orange-200 bg-white text-lg">👩‍🍳</button>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-5 md:grid-cols-[220px,1fr] md:px-6">
        <aside className="hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-orange-100 md:block">
          <p className="font-semibold">Navegación</p>
          {['Home','Mis Recetas','Guardadas','Comunidad','Perfil'].map((item) => <button key={item} className="mt-2 block min-h-11 w-full rounded-xl px-3 text-left text-sm hover:bg-orange-50">{item}</button>)}
        </aside>

        <main className="space-y-6">
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-100 via-orange-100 to-rose-100 p-6 shadow-sm">
            <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/40 blur-2xl" />
            <div className="absolute bottom-3 right-8 text-xl">✨</div>
            <h2 className="text-2xl font-bold">¿Qué cocino hoy?</h2>
            <p className="mt-1 text-sm text-slate-600">Escribe ingredientes y descubre combinaciones felices.</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-white/80 p-2 ring-1 ring-orange-200">
              {ingredientChips.map((chip) => (
                <span key={chip} className="animate-[ping_150ms_ease-out_1] rounded-full bg-orange-100 px-3 py-1 text-sm">
                  {chip}
                  <button aria-label={`Quitar ${chip}`} className="ml-2" onClick={() => setIngredientChips((prev) => prev.filter((c) => c !== chip))}>×</button>
                </span>
              ))}
              <input
                aria-label="Agregar ingrediente"
                value={ingredientInput}
                onChange={(e) => setIngredientInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addIngredientChip())}
                placeholder="Ej. crema, tomate..."
                className="min-h-11 flex-1 bg-transparent px-2 text-sm outline-none"
              />
              <button aria-label="Recomendar" onClick={addIngredientChip} className="min-h-11 rounded-xl bg-orange-500 px-4 text-white">Recomendar</button>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {recommendations.map(({ recipe, score, total }) => (
                <article key={recipe.id} className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-orange-100">
                  <img src={recipe.imageUrl} alt={recipe.title} className="aspect-video w-full rounded-xl object-cover" />
                  <p className="mt-2 text-sm font-semibold">{recipe.title}</p>
                  <p className="text-xs text-slate-600">Match {score}/{total} · ⭐ {recipe.rating.toFixed(1)}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {["Todas", "Favoritas", "Rápidas <20m", "Saludables", "Postres"].map((item) => (
                <button key={item} onClick={() => setFilter(item)} className={`min-h-11 rounded-full px-4 text-sm transition ${filter === item ? "bg-orange-500 text-white" : "bg-white ring-1 ring-orange-200 hover:bg-orange-50"}`}>
                  {item}
                </button>
              ))}
            </div>

            <h3 className="text-xl font-semibold">Tus últimas recetas</h3>
            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-white" />)}</div>
            ) : mineRecipes.length === 0 ? (
              <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-3 h-20 w-20 rounded-full bg-orange-100 text-4xl leading-[80px]">🍳</div>
                <p className="font-semibold">Todavía no tienes recetas</p>
                <p className="text-sm text-slate-600">Crea tu primera receta y hazla brillar.</p>
              </div>
            ) : filteredMine.length === 0 ? (
              <div className="rounded-3xl bg-white p-8 text-center">No encontramos resultados para tu búsqueda.</div>
            ) : (
              <div className="grid gap-4 transition-all md:grid-cols-2 xl:grid-cols-3">
                {filteredMine.map((recipe) => (
                  <article key={recipe.id} className="rounded-3xl bg-white p-3 shadow-sm ring-1 ring-orange-100">
                    <img src={recipe.imageUrl} alt={recipe.title} className="aspect-video w-full rounded-2xl object-cover" />
                    <div className="p-1">
                      <div className="mt-2 flex items-center justify-between">
                        <h4 className="font-semibold">{recipe.title}</h4>
                        {(recipe.rating > 4.6) && <span className="rounded-full bg-rose-100 px-2 py-1 text-xs">🔥 Tendencia</span>}
                      </div>
                      <p className="text-sm">⭐ {recipe.rating.toFixed(1)} · {recipe.timeMins} min · {recipe.servings} porciones · {recipe.difficulty}</p>
                      <div className="mt-2 flex flex-wrap gap-1 text-xs">
                        {recipe.ingredients.slice(0, 4).map((ing) => <span key={ing.name} className="rounded-full bg-orange-50 px-2 py-1">{ing.name}</span>)}
                        {recipe.ingredients.length > 4 && <span className="rounded-full bg-orange-50 px-2 py-1">+{recipe.ingredients.length - 4}</span>}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1 text-xs">{recipe.tags.slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-amber-100 px-2 py-1">{emojiTag(tag)} {tag}</span>)}</div>
                      <p className="mt-2 text-xs text-slate-500">Creada: {formatDate(recipe.createdAt)} · Última vez: {formatDate(recipe.lastCookedAt)}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button onClick={() => (onOpenRecipe ? onOpenRecipe(recipe) : alert(`Abrir ${recipe.title}`))} className="min-h-11 rounded-xl bg-orange-500 px-3 text-sm text-white">Ver receta</button>
                        <button className="min-h-11 rounded-xl border border-orange-200 px-3 text-sm">Cociné hoy</button>
                        <button onClick={() => shareRecipe(recipe)} className="min-h-11 rounded-xl border border-orange-200 px-3 text-sm">Compartir</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Inspiración de la comunidad</h3>
              <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs">⭐ Favorita</span>
            </div>
            <div className="grid gap-4 lg:grid-cols-[2fr,1fr]">
              <div className="space-y-3">
                {communityRecipes.map((recipe) => (
                  <article key={recipe.id} className="flex gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-orange-100">
                    <img src={recipe.imageUrl} alt={recipe.title} className="aspect-video w-28 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{recipe.title}</p>
                      <p className="text-xs text-slate-500">por {recipe.author?.name} · ⭐ {recipe.rating.toFixed(1)} ({recipe.reviewsCount})</p>
                      <div className="mt-2 flex gap-2">
                        <button onClick={() => setSaved((s) => ({ ...s, [recipe.id]: !s[recipe.id] }))} className="min-h-11 rounded-xl border border-orange-200 px-3 text-xs">{saved[recipe.id] ? "Guardada ✓" : "Guardar"}</button>
                        <button onClick={() => setLiked((s) => ({ ...s, [recipe.id]: !s[recipe.id] }))} className="min-h-11 rounded-xl border border-orange-200 px-3 text-xs">{liked[recipe.id] ? "💛 Te gusta" : "Me gusta"}</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-orange-100">
                <h4 className="font-semibold">Top de la semana</h4>
                <ul className="mt-3 space-y-2 text-sm">
                  {topWeek.map((item, index) => <li key={item.id} className="rounded-xl bg-orange-50 p-2">#{index + 1} {item.title} · {item.reviewsCount} reseñas</li>)}
                </ul>
              </div>
            </div>
          </section>

          <ShareDishModule />
        </main>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-orange-100 bg-white/95 p-2 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md justify-between text-xs">
          {['Home','Mis Recetas','Guardadas','Comunidad','Perfil'].map((item) => <button key={item} className="min-h-11 rounded-xl px-3">{item}</button>)}
        </div>
      </nav>
    </div>
  );
};

export default Home;
