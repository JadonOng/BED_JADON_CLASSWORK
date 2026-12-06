const bookModel = require("../models/bookModel");

async function searchBooks(req,res) {
    const { title } = req.query;
  try {
    const books = await bookModel.searchBooks(title);
    
    res.status(200).json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }}

  async function displayBookbyISBN(req,res) {
  try {
    const book = await bookModel.displayBookbyISBN(req.params.isbn)

    if (!book) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }  
  }


async function addBooks(req,res) {
  try {
    const newBook = await bookModel.addBooks(req.body)
    res.status(201).json(newBook);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}
module.exports = { searchBooks,displayBookbyISBN,addBooks };