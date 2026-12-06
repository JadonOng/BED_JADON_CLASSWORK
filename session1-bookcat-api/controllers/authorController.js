const authorModel = require("../models/authorModel")

async function getAllAuthors(req, res){
  try {
    const authors = await authorModel.getAllAuthors();
    console.log("authors in controller: ", authors);
    res.status(200).json(authors);
  } catch (error) {
    console.error("error executing query", error);
  } 
}

module.exports ={ getAllAuthors };