import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Heart,
  Lightbulb,
  Pencil,
  RotateCcw,
  Star,
  Timer,
  Trash2,
  Users,
} from 'lucide-react';
import AIAssistant from '../components/AIAssistant';
import RecipeCard from '../components/RecipeCard';
import { FALLBACK_RECIPE_IMAGE } from '../data/recipes';
import { useRecipes } from '../context/RecipeContext';

const DIFFICULTY_STYLES = {
  Easy: 'bg-[#2E8B65]/12 text-[#2E8B65]',
  Medium: 'bg-[#B77B22]/12 text-[#B77B22]',
  Hard: 'bg-[#B23A3A]/12 text-[#B23A3A]',
};

export default function RecipeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    recipes,
    getRecipeById,
    isFavorite,
    toggleFavorite,
    deleteRecipe,
    addReview,
  } = useRecipes();

  const recipe = getRecipeById(id);

  const [checkedIngredients, setCheckedIngredients] = useState([]);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  if (!recipe) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#DCE3ED] bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-[#26364A]">Recipe Not Found</h1>
        <p className="mt-2 text-sm text-[#5C6F84]">
          The requested recipe does not exist or may have been deleted.
        </p>
        <Link
          to="/dashboard"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#203F63] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const favorited = isFavorite(recipe.id);
  const totalTime = Number(recipe.prepTime || 0) + Number(recipe.cookTime || 0);

  const relatedRecipes = recipes
    .filter((r) => r.id !== recipe.id && r.category === recipe.category)
    .slice(0, 3);

  const fallbackRelated =
    relatedRecipes.length > 0
      ? relatedRecipes
      : recipes.filter((r) => r.id !== recipe.id).slice(0, 3);

  const toggleIngredient = (idx) => {
    setCheckedIngredients((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const toggleStep = (idx) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleDelete = () => {
    deleteRecipe(recipe.id);
    navigate('/dashboard');
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewAuthor.trim()) {
      setReviewError('Please enter your name.');
      return;
    }
    if (reviewComment.trim().length < 4) {
      setReviewError('Please write a brief review.');
      return;
    }
    setReviewError('');
    addReview(recipe.id, {
      author: reviewAuthor,
      rating: reviewRating,
      comment: reviewComment,
    });
    setReviewAuthor('');
    setReviewRating(5);
    setReviewComment('');
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/recipes"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3ED] bg-white px-3.5 py-2 text-xs font-semibold text-[#26364A] transition hover:bg-[#F4F6FA]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Recipes
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/edit-recipe/${recipe.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3ED] bg-white px-3.5 py-2 text-xs font-semibold text-[#26364A] transition hover:border-[#2D5B88] hover:text-[#203F63]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Recipe
          </Link>

          {confirmDelete ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-[#B23A3A]/30 bg-red-50 px-2.5 py-1.5">
              <span className="text-xs font-semibold text-[#B23A3A]">Delete?</span>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded bg-white px-2 py-0.5 text-xs font-medium text-[#26364A]"
              >
                No
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded bg-[#B23A3A] px-2 py-0.5 text-xs font-semibold text-white"
              >
                Yes
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#B23A3A]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#B23A3A] transition hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleFavorite(recipe.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              favorited
                ? 'bg-[#B23A3A] text-white'
                : 'bg-[#203F63] text-white hover:bg-[#2D5B88]'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${favorited ? 'fill-current' : ''}`} />
            {favorited ? 'Favorited' : 'Add to Favorites'}
          </button>
        </div>
      </div>

      {/* Main Layout + Right-Side Smart Recipe Assistant */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Recipe Details */}
        <div className="space-y-6 xl:col-span-8">
          {/* Header Card */}
          <section className="overflow-hidden rounded-xl border border-[#DCE3ED] bg-white shadow-xs">
            <div className="aspect-[16/9] max-h-96 w-full overflow-hidden bg-[#EDF2F7]">
              <img
                src={recipe.image || FALLBACK_RECIPE_IMAGE}
                alt={recipe.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
                }}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#203F63] px-2.5 py-1 text-xs font-semibold text-white">
                  {recipe.category}
                </span>
                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    DIFFICULTY_STYLES[recipe.difficulty] || DIFFICULTY_STYLES.Medium
                  }`}
                >
                  {recipe.difficulty}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#B77B22]/12 px-2.5 py-1 text-xs font-semibold text-[#B77B22]">
                  <Star className="h-3.5 w-3.5 fill-[#B77B22]" />
                  {Number(recipe.rating || 4.8).toFixed(1)} ({recipe.reviews?.length || 0}{' '}
                  reviews)
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-[#26364A] sm:text-3xl">
                {recipe.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#5C6F84]">
                {recipe.description}
              </p>

              {/* Time & Servings Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <Clock className="mx-auto h-4 w-4 text-[#2D5B88]" />
                  <p className="mt-1 text-[11px] text-[#5C6F84]">Prep Time</p>
                  <p className="text-sm font-bold text-[#26364A]">{recipe.prepTime} mins</p>
                </div>
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <Flame className="mx-auto h-4 w-4 text-[#B77B22]" />
                  <p className="mt-1 text-[11px] text-[#5C6F84]">Cook Time</p>
                  <p className="text-sm font-bold text-[#26364A]">{recipe.cookTime} mins</p>
                </div>
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <Timer className="mx-auto h-4 w-4 text-[#203F63]" />
                  <p className="mt-1 text-[11px] text-[#5C6F84]">Total Time</p>
                  <p className="text-sm font-bold text-[#26364A]">{totalTime} mins</p>
                </div>
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <Users className="mx-auto h-4 w-4 text-[#2E8B65]" />
                  <p className="mt-1 text-[11px] text-[#5C6F84]">Servings</p>
                  <p className="text-sm font-bold text-[#26364A]">{recipe.servings}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Ingredients Checklist */}
          <section className="rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#26364A]">Ingredients</h2>
                <p className="text-xs text-[#5C6F84]">
                  {checkedIngredients.length} of {recipe.ingredients.length} completed
                </p>
              </div>
              {checkedIngredients.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIngredients([])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D5B88] hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {recipe.ingredients.map((ing, idx) => {
                const isChecked = checkedIngredients.includes(idx);
                const label =
                  typeof ing === 'string'
                    ? ing
                    : `${ing.quantity ? `${ing.quantity} — ` : ''}${ing.name}`;
                return (
                  <li key={idx}>
                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-xs transition ${
                        isChecked
                          ? 'border-[#2E8B65]/40 bg-[#2E8B65]/8 text-[#5C6F84] line-through'
                          : 'border-[#DCE3ED] bg-[#F4F6FA] text-[#26364A] hover:bg-white'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleIngredient(idx)}
                        className="sr-only"
                      />
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          isChecked
                            ? 'border-[#2E8B65] bg-[#2E8B65] text-white'
                            : 'border-[#94A3B8] bg-white'
                        }`}
                      >
                        {isChecked && <Check className="h-3 w-3" />}
                      </span>
                      <span>{label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Cooking Instructions */}
          <section className="rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#26364A]">
                  Cooking Instructions
                </h2>
                <p className="text-xs text-[#5C6F84]">
                  Click any step to mark it completed
                </p>
              </div>
              <span className="rounded-full bg-[#203F63]/10 px-2.5 py-0.5 text-xs font-semibold text-[#203F63]">
                {completedSteps.length}/{recipe.instructions.length} done
              </span>
            </div>

            <ol className="mt-4 space-y-3">
              {recipe.instructions.map((step, idx) => {
                const isDone = completedSteps.includes(idx);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition ${
                        isDone
                          ? 'border-[#2E8B65]/40 bg-[#2E8B65]/8'
                          : 'border-[#DCE3ED] bg-[#F4F6FA] hover:bg-white'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                          isDone ? 'bg-[#2E8B65]' : 'bg-[#203F63]'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </span>
                      <span
                        className={`text-sm leading-relaxed ${
                          isDone ? 'text-[#5C6F84] line-through' : 'text-[#26364A]'
                        }`}
                      >
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Cooking Tips */}
            {recipe.cookingTips && (
              <div className="mt-5 flex items-start gap-3 rounded-lg border border-[#B77B22]/30 bg-[#B77B22]/8 p-4">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#B77B22]" />
                <div>
                  <h3 className="text-xs font-bold text-[#26364A] uppercase">
                    Chef&apos;s Cooking Tip
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C6F84]">
                    {recipe.cookingTips}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Nutrition Information */}
          {recipe.nutrition && (
            <section className="rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#26364A]">
                Nutrition Information
              </h2>
              <p className="text-xs text-[#5C6F84]">Estimated values per serving</p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <p className="text-[11px] text-[#5C6F84]">Calories</p>
                  <p className="mt-1 text-sm font-bold text-[#203F63]">
                    {recipe.nutrition.calories} kcal
                  </p>
                </div>
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <p className="text-[11px] text-[#5C6F84]">Protein</p>
                  <p className="mt-1 text-sm font-bold text-[#2E8B65]">
                    {recipe.nutrition.protein}
                  </p>
                </div>
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <p className="text-[11px] text-[#5C6F84]">Carbs</p>
                  <p className="mt-1 text-sm font-bold text-[#26364A]">
                    {recipe.nutrition.carbs}
                  </p>
                </div>
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <p className="text-[11px] text-[#5C6F84]">Fat</p>
                  <p className="mt-1 text-sm font-bold text-[#26364A]">
                    {recipe.nutrition.fat}
                  </p>
                </div>
                <div className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-3 text-center">
                  <p className="text-[11px] text-[#5C6F84]">Fiber</p>
                  <p className="mt-1 text-sm font-bold text-[#26364A]">
                    {recipe.nutrition.fiber}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* User Ratings & Reviews */}
          <section className="rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-3">
              <h2 className="text-lg font-bold text-[#26364A]">
                User Ratings &amp; Reviews
              </h2>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#B77B22]/12 px-2.5 py-1 text-xs font-bold text-[#B77B22]">
                <Star className="h-3.5 w-3.5 fill-[#B77B22]" />
                {Number(recipe.rating || 4.8).toFixed(1)} / 5.0
              </span>
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-4 space-y-3 rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Your name"
                  className="rounded-lg border border-[#DCE3ED] bg-white px-3 py-2 text-xs text-[#26364A] focus:border-[#2D5B88] focus:outline-none"
                />
                <div className="flex items-center gap-2 rounded-lg border border-[#DCE3ED] bg-white px-3 py-2">
                  <span className="text-xs text-[#5C6F84]">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= reviewRating
                            ? 'fill-[#B77B22] text-[#B77B22]'
                            : 'text-[#CBD5E1]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your feedback on this recipe..."
                className="w-full rounded-lg border border-[#DCE3ED] bg-white px-3 py-2 text-xs text-[#26364A] focus:border-[#2D5B88] focus:outline-none"
              />
              {reviewError && (
                <p className="text-xs font-medium text-[#B23A3A]">{reviewError}</p>
              )}
              <button
                type="submit"
                className="rounded-lg bg-[#203F63] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D5B88]"
              >
                Submit Review
              </button>
            </form>

            <div className="mt-4 space-y-3">
              {(!recipe.reviews || recipe.reviews.length === 0) ? (
                <p className="text-xs text-[#5C6F84]">
                  No reviews yet. Be the first to review this dish!
                </p>
              ) : (
                recipe.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-lg border border-[#EDF2F7] bg-[#F4F6FA]/60 p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#26364A]">{rev.author}</span>
                      <span className="text-[#5C6F84]">{rev.date}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3 w-3 ${
                            s <= rev.rating
                              ? 'fill-[#B77B22] text-[#B77B22]'
                              : 'text-[#CBD5E1]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#26364A]">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Related Recipes */}
          {fallbackRelated.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#26364A]">Related Recipes</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {fallbackRelated.map((item) => (
                  <RecipeCard key={item.id} recipe={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right: Smart Recipe Assistant */}
        <div className="xl:col-span-4">
          <div className="sticky top-22">
            <AIAssistant recipe={recipe} />
          </div>
        </div>
      </div>
    </div>
  );
}
