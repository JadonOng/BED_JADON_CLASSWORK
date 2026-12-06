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

async function getByID(req,res) {
  const authorId = req.params.id;

  try {
  const author = await authorModel.getByID(authorId)

    res.status(200).json(author);
  } catch (error) {
    console.error("error executing query", error);
  }
}

async function addAuthor(req, res) {
  const { id, name } = req.body;

  try {
  const newAuthor = await authorModel.addAuthor(id,name)
    res.status(201).json(newAuthor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

async function updateAuthor(req,res) {
  const id = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { name } = req.body;

  try {
    const author = await authorModel.updateAuthor(id, name)
    if (!author) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json({ AuthorID: id, Name: name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } 
}

async function deleteAuthor(req,res) {
  const id = req.params.id;

  try {
    const deleted = await authorModel.deleteAuthor(id)

    if (!deleted) {
      res.status(404).json({ message: "Author not found" });
    } else {
      res.status(204).json({ message: "Author deleted susccessfully" });
    }
  } catch (error) {
    console.error("error executing query", error);
  }
}

module.exports ={ getAllAuthors, getByID, addAuthor, updateAuthor, deleteAuthor };