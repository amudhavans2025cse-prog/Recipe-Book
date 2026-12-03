import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search recipes...',
  className = '',
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex w-full items-center ${className}`}
      role="search"
    >
      <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#5C6F84]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] py-2 pr-9 pl-9 text-sm text-[#26364A] transition placeholder:text-[#7A8CA0] focus:border-[#2D5B88] focus:bg-white focus:ring-2 focus:ring-[#2D5B88]/15 focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 rounded-full p-0.5 text-[#5C6F84] transition hover:bg-[#DCE3ED]/50 hover:text-[#26364A]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </form>
  );
}
