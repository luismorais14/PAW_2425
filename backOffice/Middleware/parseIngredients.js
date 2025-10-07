/**
 * Verifica se existe o ingrediente na API da Spoonacular.
 * 
 * @async
 * @function verifyIngredient
 * @param {number|string} ingredientId 
 * @throws {Error} 
 * @returns {Promise<Object>} 
 */
async function verifyIngredient(ingredientId) {
  const apiKey = "4c63962ea57e46a197b71bc1742ef8c7";
  const response = await fetch(`https://api.spoonacular.com/food/ingredients/${ingredientId}/information?apiKey=${apiKey}`);
  
  if (!response.ok) {
    throw new Error("Invalid ingredient ID");
  }

  const data = await response.json();

  if (data.status === "failure" && data.code === 404) {
    throw new Error("Invalid ingredient ID");
  }

  return data;
}

/**
 * - Valida cada ingrediente usando a função verifyIngredient.
 * - Se houver erro de parsing ou validação, retorna erro 400.
 * 
 * @async
 * @function parseIngredients
 * @param {Object} req 
 * @param {Object} res 
 * @param {Function} next 
 * @returns {Promise<void>}
 */
const parseIngredients = async (req, res, next) => {
  if (!req.body.ingredients) return next();

  try {
    req.body.ingredients = req.body.ingredients.map(str => JSON.parse(str));

    for (const ingredient of req.body.ingredients) {
      if (!ingredient.id) {
        throw new Error("Invalid ingredient ID");
      }

      await verifyIngredient(ingredient.id);
    }

    next();
  } catch (err) {
    return res.status(400).json({ error: "Invalid ingredients" });
  }
};
  
  module.exports = parseIngredients;