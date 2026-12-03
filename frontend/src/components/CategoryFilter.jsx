import { RECIPE_CATEGORIES } from '../data/recipes';

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  counts = {},
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Recipe categories">
      {RECIPE_CATEGORIES.map((category) => {
        const isActive = selectedCategory === category;
        const count = counts[category];

        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(category)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
              isActive
                ? 'border-[#203F63] bg-[#203F63] text-white shadow-xs'
                : 'border-[#DCE3ED] bg-white text-[#26364A] hover:border-[#2D5B88] hover:bg-[#F4F6FA]'
            }`}
          >
            <span>{category}</span>
            {typeof count === 'number' && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[#F4F6FA] text-[#5C6F84]'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
