import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  FALLBACK_RECIPE_IMAGE,
  RECIPE_CATEGORIES,
} from '../data/recipes';
import { useRecipes } from '../context/RecipeContext';

const FORM_CATEGORIES = RECIPE_CATEGORIES.filter((cat) => cat !== 'All');

const PRESET_IMAGES = [
  { label: 'Biryani', path: '/images/chicken-biryani.jpg' },
  { label: 'Pasta', path: '/images/vegetable-pasta.jpg' },
  { label: 'Pizza', path: '/images/homemade-pizza.jpg' },
  { label: 'Salad', path: '/images/fresh-fruit-salad.jpg' },
];

export default function AddRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addRecipe, updateRecipe, getRecipeById, showNotification } = useRecipes();

  const isEditing = Boolean(id);
  const existingRecipe = isEditing ? getRecipeById(id) : null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/images/homemade-pizza.jpg');
  const [category, setCategory] = useState('Dinner');
  const [difficulty, setDifficulty] = useState('Medium');
  const [prepTime, setPrepTime] = useState('15');
  const [cookTime, setCookTime] = useState('25');
  const [servings, setServings] = useState('4');
  const [cookingTips, setCookingTips] = useState('');
  const [ingredients, setIngredients] = useState([
    { name: '', quantity: '' },
    { name: '', quantity: '' },
  ]);
  const [instructions, setInstructions] = useState(['', '']);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && existingRecipe) {
      setTitle(existingRecipe.title || '');
      setDescription(existingRecipe.description || '');
      setImage(existingRecipe.image || FALLBACK_RECIPE_IMAGE);
      setCategory(existingRecipe.category || 'Dinner');
      setDifficulty(existingRecipe.difficulty || 'Medium');
      setPrepTime(String(existingRecipe.prepTime ?? 15));
      setCookTime(String(existingRecipe.cookTime ?? 25));
      setServings(String(existingRecipe.servings ?? 4));
      setCookingTips(existingRecipe.cookingTips || '');

      const mappedIngredients = (existingRecipe.ingredients || []).map((ing) =>
        typeof ing === 'string'
          ? { name: ing, quantity: '' }
          : { name: ing.name || '', quantity: ing.quantity || '' }
      );
      setIngredients(
        mappedIngredients.length ? mappedIngredients : [{ name: '', quantity: '' }]
      );

      setInstructions(
        existingRecipe.instructions?.length ? existingRecipe.instructions : ['']
      );
    }
  }, [isEditing, existingRecipe]);

  if (isEditing && !existingRecipe) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#DCE3ED] bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-[#26364A]">Recipe Not Found</h1>
        <p className="mt-2 text-sm text-[#5C6F84]">
          The recipe you are trying to edit could not be found.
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

  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please choose a valid image file (PNG, JPG, WEBP).',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
        setErrors((prev) => ({ ...prev, image: undefined }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleIngredientChange = (index, field, value) => {
    setIngredients((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleAddIngredient = () => {
    setIngredients((prev) => [...prev, { name: '', quantity: '' }]);
  };

  const handleRemoveIngredient = (index) => {
    setIngredients((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  };

  const handleInstructionChange = (index, value) => {
    setInstructions((prev) => prev.map((step, idx) => (idx === index ? value : step)));
  };

  const handleAddInstruction = () => {
    setInstructions((prev) => [...prev, '']);
  };

  const handleRemoveInstruction = (index) => {
    setInstructions((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  };

  const validate = () => {
    const nextErrors = {};
    const validIngredients = ingredients
      .map((item) => ({ name: item.name.trim(), quantity: item.quantity.trim() }))
      .filter((item) => item.name.length > 0);
    const validInstructions = instructions.map((s) => s.trim()).filter(Boolean);

    if (title.trim().length < 2) {
      nextErrors.title = 'Recipe title is mandatory (at least 2 characters).';
    }
    if (description.trim().length < 8) {
      nextErrors.description = 'Please enter a short description (at least 8 characters).';
    }
    if (!image.trim()) {
      nextErrors.image = 'Please upload an image or provide an image URL.';
    }
    if (prepTime === '' || Number(prepTime) < 0 || Number.isNaN(Number(prepTime))) {
      nextErrors.prepTime = 'Enter a valid preparation time.';
    }
    if (cookTime === '' || Number(cookTime) < 0 || Number.isNaN(Number(cookTime))) {
      nextErrors.cookTime = 'Enter a valid cooking time.';
    }
    if (!servings || Number(servings) < 1) {
      nextErrors.servings = 'Servings must be at least 1.';
    }
    if (validIngredients.length === 0) {
      nextErrors.ingredients = 'At least one ingredient is required.';
    }
    if (validInstructions.length === 0) {
      nextErrors.instructions = 'At least one cooking instruction step is required.';
    }

    setErrors(nextErrors);
    return {
      isValid: Object.keys(nextErrors).length === 0,
      validIngredients,
      validInstructions,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { isValid, validIngredients, validInstructions } = validate();

    if (!isValid) {
      showNotification('Please fill in all mandatory fields.', 'error');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      image: image.trim(),
      category,
      difficulty,
      prepTime: Number(prepTime),
      cookTime: Number(cookTime),
      servings: Number(servings),
      cookingTips: cookingTips.trim(),
      ingredients: validIngredients,
      instructions: validInstructions,
    };

    if (isEditing) {
      await updateRecipe(id, payload);
      navigate(`/recipes/${id}`);
    } else {
      const created = await addRecipe(payload);
      navigate(`/recipes/${created.id}`);
    }
  };

  return (
    <div className="animate-fade-in mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold tracking-wide text-[#2D5B88] uppercase">
            {isEditing ? 'Edit Recipe' : 'Create Recipe'}
          </span>
          <h1 className="mt-1 text-2xl font-bold text-[#26364A]">
            {isEditing ? `Update "${existingRecipe.title}"` : 'Add New Recipe'}
          </h1>
        </div>
        <Link
          to={isEditing ? `/recipes/${id}` : '/dashboard'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE3ED] bg-white px-3.5 py-2 text-xs font-semibold text-[#26364A] hover:bg-[#F4F6FA]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-xl border border-[#DCE3ED] bg-white p-6 shadow-xs"
      >
        {/* Title & Description */}
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label
              htmlFor="recipe-title"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Recipe Title *
            </label>
            <input
              id="recipe-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Creamy Garlic Herb Risotto"
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2.5 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-[#B23A3A]">{errors.title}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="recipe-desc"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Recipe Description *
            </label>
            <textarea
              id="recipe-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the dish, flavors, and serving style..."
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2.5 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-[#B23A3A]">
                {errors.description}
              </p>
            )}
          </div>

          {/* Upload Recipe Image */}
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-[#26364A]">
              Upload Recipe Image *
            </label>
            <div className="grid gap-4 sm:grid-cols-12">
              <div className="space-y-3 sm:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#2D5B88] bg-[#F4F6FA] px-3.5 py-2 text-xs font-semibold text-[#203F63] transition hover:bg-[#EDF2F7]">
                    <Upload className="h-4 w-4" />
                    Upload Image File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="sr-only"
                    />
                  </label>
                  <span className="text-xs text-[#5C6F84]">or paste image URL below</span>
                </div>

                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://... or /images/homemade-pizza.jpg"
                  className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2 text-xs text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-[#5C6F84]">Presets:</span>
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setImage(preset.path)}
                      className="rounded-md border border-[#DCE3ED] bg-[#F4F6FA] px-2 py-1 text-[11px] font-medium text-[#203F63] hover:bg-[#EDF2F7]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                {errors.image && (
                  <p className="text-xs font-medium text-[#B23A3A]">{errors.image}</p>
                )}
              </div>

              <div className="flex h-32 items-center justify-center overflow-hidden rounded-xl border border-[#DCE3ED] bg-[#F4F6FA] sm:col-span-4">
                {image ? (
                  <img
                    src={image}
                    alt="Recipe preview"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-xs text-[#5C6F84]">
                    <ImageIcon className="h-5 w-5" />
                    Preview
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Category & Difficulty */}
          <div>
            <label
              htmlFor="recipe-category"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Category *
            </label>
            <select
              id="recipe-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2.5 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            >
              {FORM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="recipe-difficulty"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Difficulty Level *
            </label>
            <select
              id="recipe-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2.5 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            >
              {DIFFICULTY_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Times & Servings */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="prep-time"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Preparation Time (mins) *
            </label>
            <input
              id="prep-time"
              type="number"
              min="0"
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2.5 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            />
            {errors.prepTime && (
              <p className="mt-1 text-xs font-medium text-[#B23A3A]">{errors.prepTime}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="cook-time"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Cooking Time (mins) *
            </label>
            <input
              id="cook-time"
              type="number"
              min="0"
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2.5 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            />
            {errors.cookTime && (
              <p className="mt-1 text-xs font-medium text-[#B23A3A]">{errors.cookTime}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="servings"
              className="mb-1.5 block text-xs font-semibold text-[#26364A]"
            >
              Servings *
            </label>
            <input
              id="servings"
              type="number"
              min="1"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2.5 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
            />
            {errors.servings && (
              <p className="mt-1 text-xs font-medium text-[#B23A3A]">{errors.servings}</p>
            )}
          </div>
        </div>

        {/* Ingredients + Ingredient Quantity */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-semibold text-[#26364A]">
              Ingredients &amp; Quantities *
            </label>
            <button
              type="button"
              onClick={handleAddIngredient}
              className="inline-flex items-center gap-1 rounded-lg bg-[#203F63]/10 px-2.5 py-1 text-xs font-semibold text-[#203F63] hover:bg-[#203F63]/15"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Ingredient
            </button>
          </div>
          <div className="space-y-2.5">
            {ingredients.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) =>
                    handleIngredientChange(idx, 'name', e.target.value)
                  }
                  placeholder={`Ingredient ${idx + 1} (e.g., Basmati rice)`}
                  className="col-span-7 rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3 py-2 text-xs text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none sm:col-span-7"
                />
                <input
                  type="text"
                  value={item.quantity}
                  onChange={(e) =>
                    handleIngredientChange(idx, 'quantity', e.target.value)
                  }
                  placeholder="Quantity (e.g., 2 cups)"
                  className="col-span-4 rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3 py-2 text-xs text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none sm:col-span-4"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveIngredient(idx)}
                  disabled={ingredients.length === 1}
                  aria-label="Remove ingredient"
                  className="col-span-1 flex items-center justify-center rounded-lg border border-[#DCE3ED] text-[#5C6F84] hover:border-[#B23A3A] hover:text-[#B23A3A] disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          {errors.ingredients && (
            <p className="mt-1 text-xs font-medium text-[#B23A3A]">
              {errors.ingredients}
            </p>
          )}
        </div>

        {/* Cooking Instructions */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-semibold text-[#26364A]">
              Cooking Instructions *
            </label>
            <button
              type="button"
              onClick={handleAddInstruction}
              className="inline-flex items-center gap-1 rounded-lg bg-[#203F63]/10 px-2.5 py-1 text-xs font-semibold text-[#203F63] hover:bg-[#203F63]/15"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Step
            </button>
          </div>
          <div className="space-y-2.5">
            {instructions.map((step, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#203F63] text-[11px] font-bold text-white">
                  {idx + 1}
                </span>
                <textarea
                  rows={2}
                  value={step}
                  onChange={(e) => handleInstructionChange(idx, e.target.value)}
                  placeholder={`Step ${idx + 1} instructions...`}
                  className="flex-1 rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3 py-2 text-xs text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveInstruction(idx)}
                  disabled={instructions.length === 1}
                  aria-label="Remove step"
                  className="mt-1 rounded-lg border border-[#DCE3ED] p-2 text-[#5C6F84] hover:border-[#B23A3A] hover:text-[#B23A3A] disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          {errors.instructions && (
            <p className="mt-1 text-xs font-medium text-[#B23A3A]">
              {errors.instructions}
            </p>
          )}
        </div>

        {/* Cooking Tips */}
        <div>
          <label
            htmlFor="cooking-tips"
            className="mb-1.5 block text-xs font-semibold text-[#26364A]"
          >
            Cooking Tips (Optional)
          </label>
          <textarea
            id="cooking-tips"
            rows={2}
            value={cookingTips}
            onChange={(e) => setCookingTips(e.target.value)}
            placeholder="Share any pro tips, storage advice, or serving suggestions..."
            className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3.5 py-2.5 text-sm text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Form Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#EDF2F7] pt-5">
          <Link
            to={isEditing ? `/recipes/${id}` : '/dashboard'}
            className="rounded-lg border border-[#DCE3ED] bg-white px-4 py-2 text-sm font-semibold text-[#26364A] transition hover:bg-[#F4F6FA]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#203F63] px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#2D5B88]"
          >
            <Save className="h-4 w-4" />
            Save Recipe
          </button>
        </div>
      </form>
    </div>
  );
}
