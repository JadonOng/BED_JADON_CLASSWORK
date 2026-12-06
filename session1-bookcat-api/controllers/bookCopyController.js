const bookCopyModel = require("../models/bookCopyModel");
const copySchema = require("../validation/copySchema");
const addCopySchema = require("../validation/addCopySchema");
const bookModel = require("../models/bookModel");

async function rentCopy(req, res) {
    const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const {isbn, copyNo} = value;
  try {
    const available = await bookCopyModel.checkAvailable(isbn, copyNo);
    if (available === null) return res.status(404).json({ error: "Not found" });
    if (available === false)
      return res.status(409).json({ error: "Copy is already rented" });

    await bookCopyModel.markRented(isbn, copyNo);

    res.status(200).json({ ISBN: isbn, copyNo: copyNo, Status: "M" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

async function returnCopy(req,res) {
    const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: "Not found" });
    if (available === true)
      return res.status(409).json({ error: "Copy is not rented" });
    await bookCopyModel.markReturned(value.isbn, value.copyNo);
    res
      .status(200)
      .json({ ISBN: value.isbn, copyNo: value.copyNo, Status: "D" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

async function displayISBNandCopyNo(req,res) {
    const {isbn,copyNo} = req.params
  try {
    const book = await bookCopyModel.displayISBNandCopyNo(isbn,copyNo)

    if (!book) return res.status(404).json({error: "Not Found"});

    res.status(200).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

async function updateRate(req,res) {
    const {isbn,copyNo} = req.params;
    const {rentRate} = req.body;
  try {
    const newRate = await bookCopyModel.updateRate(isbn, copyNo, rentRate);

    if (!newRate) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(newRate);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
}

async function deleteBook(req,res) {
    const{isbn, copyNo} = req.params;
  try {
    const deleted = await bookCopyModel.deleteBook(isbn, copyNo)
    if (!deleted) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
};

async function createCopy(req, res) {
  const body = req.body || {};            // no JSON body? still a 400
  const { error, value } = addCopySchema.validate({
    isbn: req.params.isbn,                // from the URL
    copyNo: body.copyNo,                  // from the body
    rentalRate: body.rentalRate,          // from the body
  });
  if (error) return res.status(400).json({ error: error.details[0].message });
try {
    const book = await bookModel.displayBookbyISBN(value.isbn);
    if (book === null) return res.status(404).json({ error: 'Not found' });

    const existing = await bookCopyModel.displayISBNandCopyNo(value.isbn, value.copyNo);
    if (existing !== null) return res.status(409).json({ error: 'Copy already exists' });

    const copy = await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate);
    res.status(201).json(copy);
} catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }}

module.exports = {rentCopy,returnCopy, displayISBNandCopyNo, updateRate, deleteBook, createCopy};