/* ============================================
   RECIPES PAGE - Category Filters
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initRecipeFilters();
});

function initRecipeFilters() {
    const filterBtns = document.querySelectorAll('.recipes-page__filter');
    const recipes = document.querySelectorAll('.recipe-page-card');

    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.dataset.category;

            // Filter recipes
            recipes.forEach((recipe, index) => {
                const recipeCategory = recipe.dataset.category;

                if (category === 'all' || recipeCategory === category) {
                    recipe.style.display = 'block';
                    recipe.style.animation = `fadeInUp 0.4s ease ${index * 0.05}s forwards`;
                    recipe.style.opacity = '0';
                } else {
                    recipe.style.display = 'none';
                }
            });
        });
    });
}

// Fade in animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from { 
            opacity: 0; 
            transform: translateY(20px); 
        }
        to { 
            opacity: 1; 
            transform: translateY(0); 
        }
    }
`;
document.head.appendChild(style);
