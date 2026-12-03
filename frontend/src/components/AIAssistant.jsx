import { useState } from 'react';
import { Bot, CheckCircle2, Loader2, Send, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useRecipes } from '../context/RecipeContext';

const QUICK_QUESTIONS = [
  'What can I use instead of butter?',
  'How can I make this recipe healthier?',
  'Can I prepare this recipe without an oven?',
  'How many minutes should I cook this?',
];

function formatIngredient(ing) {
  if (typeof ing === 'string') return ing;
  return `${ing.quantity ? `${ing.quantity} ` : ''}${ing.name}`.trim();
}

function buildPredefinedAnswer(recipe, question) {
  const q = question.toLowerCase();
  const title = recipe.title;
  const prep = Number(recipe.prepTime || 0);
  const cook = Number(recipe.cookTime || 0);
  const total = prep + cook;
  const ingredientsText = recipe.ingredients.map(formatIngredient).join(', ').toLowerCase();

  if (q.includes('butter') || q.includes('substitute') || q.includes('instead')) {
    if (ingredientsText.includes('butter') || ingredientsText.includes('ghee')) {
      return `For ${title}, you can replace butter or ghee 1:1 with olive oil, avocado oil, or plant-based vegan butter. For creamy gravies, unsweetened cashew cream or coconut milk also adds rich body.`;
    }
    return `If any step in ${title} uses butter or oil, swap 1:1 with extra-virgin olive oil or sunflower oil to keep the texture light and flavorful.`;
  }

  if (q.includes('healthier') || q.includes('healthy') || q.includes('calories') || q.includes('diet')) {
    return `To make ${title} lighter and healthier: reduce added oil/butter by 30%, swap heavy cream for low-fat Greek yogurt or blended cashews, boost fiber by adding extra colorful vegetables, and use whole-grain alternatives where applicable.`;
  }

  if (q.includes('oven') || q.includes('bake') || q.includes('stovetop') || q.includes('pan')) {
    if (recipe.category === 'Desserts' || title.toLowerCase().includes('cake') || title.toLowerCase().includes('pizza')) {
      return `Yes! You can prepare ${title} without an oven using a heavy-bottomed covered Dutch oven, skillet, or pressure cooker (without whistle) over low-medium heat on a preheated salt/sand layer or trivet for gentle radiant heat.`;
    }
    return `${title} does not require an oven—you can cook it completely on the stovetop using a heavy skillet, wok, or pot over medium-low heat.`;
  }

  if (q.includes('minute') || q.includes('long') || q.includes('time') || q.includes('cook')) {
    return `${title} takes ${prep} minutes to prep and ${cook} minutes to cook (${total} minutes total) for ${recipe.servings} servings. ${
      recipe.cookingTips ? `Chef tip: ${recipe.cookingTips}` : ''
    }`;
  }

  return `For ${title} (${recipe.category}, ${recipe.difficulty} level): plan for ${total} minutes total (${prep}m prep + ${cook}m cook). Key ingredients include ${recipe.ingredients
    .slice(0, 3)
    .map(formatIngredient)
    .join(', ')}. ${recipe.cookingTips || 'Follow the step-by-step instructions on the left for best results.'}`;
}

export default function AIAssistant({ recipe }) {
  const { geminiApiKey } = useRecipes();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi! I'm your Smart Recipe Assistant for ${recipe.title}. Ask about ingredient substitutions, healthier swaps, cooking methods, or timing.`,
    },
  ]);

  const keyIngredients = recipe.ingredients.slice(0, 4).map(formatIngredient);
  const simpleProcess = recipe.instructions.slice(0, 3);
  const totalTime = Number(recipe.prepTime || 0) + Number(recipe.cookTime || 0);

  const handleAsk = async (promptText) => {
    const q = (promptText ?? question).trim();
    if (!q || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setQuestion('');
    setLoading(true);

    let replyText = '';
    try {
      const data = await apiRequest('/ai/ask', {
        method: 'POST',
        body: JSON.stringify({
          recipeId: recipe.id,
          question: q,
          apiKey: geminiApiKey?.trim() || undefined,
        }),
      });
      replyText = data.answer;
    } catch {
      replyText = buildPredefinedAnswer(recipe, q);
    } finally {
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: replyText },
      ]);
      setLoading(false);
    }
  };

  return (
    <aside className="space-y-5">
      {/* Panel 1: AI Recipe Summary */}
      <section className="rounded-xl border border-[#DCE3ED] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#203F63] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#26364A]">AI Recipe Summary</h2>
              <p className="text-[11px] text-[#5C6F84]">Smart Dish Breakdown</p>
            </div>
          </div>
          <span className="rounded-full bg-[#2E8B65]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#2E8B65]">
            {totalTime}m total
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#5C6F84]">
          <strong className="text-[#26364A]">{recipe.title}</strong> is a{' '}
          {recipe.difficulty.toLowerCase()}-level {recipe.category.toLowerCase()} dish
          serving {recipe.servings} people. {recipe.description}
        </p>

        <div className="mt-4">
          <h3 className="text-xs font-bold tracking-wide text-[#203F63] uppercase">
            Quick Process Overview
          </h3>
          <ul className="mt-2 space-y-2">
            {simpleProcess.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-[#26364A]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E8B65]" />
                <span className="line-clamp-2">{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 border-t border-[#EDF2F7] pt-3">
          <h3 className="text-xs font-bold tracking-wide text-[#203F63] uppercase">
            Key Ingredients
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {keyIngredients.map((item, idx) => (
              <span
                key={idx}
                className="rounded-md border border-[#DCE3ED] bg-[#F4F6FA] px-2 py-1 text-[11px] font-medium text-[#26364A]"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Panel 2: Ask Your Recipe */}
      <section className="rounded-xl border border-[#DCE3ED] bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2D5B88] text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#26364A]">Ask Your Recipe</h2>
              <p className="text-[11px] text-[#5C6F84]">
                {geminiApiKey ? 'Gemini AI Connected' : 'Smart Assistant Ready'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <p className="mb-2 text-[11px] font-semibold text-[#5C6F84]">
            Quick questions:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleAsk(q)}
                className="rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-2.5 py-1 text-left text-[11px] font-medium text-[#203F63] transition hover:border-[#2D5B88] hover:bg-white"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto rounded-lg border border-[#EDF2F7] bg-[#F4F6FA] p-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg px-3 py-2 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'ml-6 bg-[#203F63] text-white'
                  : 'mr-4 border border-[#DCE3ED] bg-white text-[#26364A]'
              }`}
            >
              {msg.text}
            </div>
          ))}
          {loading && (
            <div className="mr-4 flex items-center gap-2 rounded-lg border border-[#DCE3ED] bg-white px-3 py-2 text-xs text-[#5C6F84]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2D5B88]" />
              Thinking...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="mt-3 flex items-center gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about this recipe..."
            className="flex-1 rounded-lg border border-[#DCE3ED] bg-[#F4F6FA] px-3 py-2 text-xs text-[#26364A] focus:border-[#2D5B88] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!question.trim() || loading}
            aria-label="Ask question"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#203F63] text-white transition hover:bg-[#2D5B88] disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </section>
    </aside>
  );
}
