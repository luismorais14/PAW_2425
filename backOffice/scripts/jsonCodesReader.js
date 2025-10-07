const fs = require("fs")
  
/**
 * Função para ler o arquivo JSON com os códigos de país
 * @returns os códigos de país lidos do arquivo JSON
 */
function jsonCodesReader() {
  var codes = [];

  try {
    if (fs.existsSync("./CountryCodes.json")) {
      codes = JSON.parse(fs.readFileSync("./CountryCodes.json"));
    }
  } catch (err) {
    console.log(err);
  }

  return codes;
}

module.exports = jsonCodesReader