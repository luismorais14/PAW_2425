const fetch = require('node-fetch');
let spoonController = {};
const apikey = process.env.APIKEY_SPOON

spoonController.getIngredientInformation = async (req, res) => {
  const { value } = req.query;
  const response = await fetch(`https://api.spoonacular.com/food/ingredients/${value}/information?apiKey=${apikey}&amount=1`)
  const spoon = await response.json();

  if (!spoon || !spoon.id) {
    return res.status(404).json({ error: 'Ingredient not found' });
  }

  res.status(200).json(spoon);
}

spoonController.getIngredientsBySearch = async (req, res) => {
    const { value } = req.query;
    const response = await fetch(`https://api.spoonacular.com/food/ingredients/search?query=${value}&apiKey=${apikey}`);
    const spoon = await response.json();
    
    if (!spoon || !spoon.results || spoon.results.length === 0) {
        return res.status(404).json({ error: 'No ingredients found' });
    }
    
    res.status(200).json(spoon.results);
    }
module.exports = spoonController;