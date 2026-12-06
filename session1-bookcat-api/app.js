//const {config} = require("dotenv");
require("dotenv").config();
const express = require("express");
const sql = require("mssql"); // new line
const Joi = require("joi");

const bookController = require("./controllers/bookController");
const bookCopyController = require("./controllers/bookCopyController");
const authorController = require("./controllers/authorController");

const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required(),
});
const dbConfig = require("./dbConfig");

const app = express();
require("dotenv").config();

const port = 3000;

app.use(express.json());

app.get("/categories", (req, res) => {
  res.json([
    { id: 1, name: "Fiction" },
    { id: 2, name: "Non-Fiction" },
    { id: 3, name: "Biography" },
  ]);
});

app.get("/", (req, res) => {
  res.send("Welcome to the Book Category API");
});

app.get("/db-test", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .query("SELECT COUNT(*) AS Total FROM Author");
    await pool.close();
    res.json({ connected: true, authors: result.recordset[0].Total });
  } catch (err) {
    res.status(500).json({ connected: false, error: err.message });
  }
});
//wk 4
// Authors
app.get("/authors", authorController.getAllAuthors);

app.get("/authors/:id", async (req, res) => {
  const authorId = req.params.id;

  let connection;
  try {
    connection = await sql.connect(Config);

    const request = connection.request();
    request.input("id", sql.Int, authorId);

    const result = await request.query(
      "select authorID, Name from Author where AuthorID = @id",
    );

    console.log("Query result", result.recordset);

    res.status(200).json(result.recordset);
  } catch (error) {
    console.error("error executing query", error);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

app.post("/authors", async (req, res) => {
  const { id, name } = req.body;

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    request.input("name", name);
    const result = await request.query(
      "INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)",
    );
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

app.put("/authors/:id", async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { name } = req.body;

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", authorId);
    request.input("name", name);
    const result = await request.query(
      "UPDATE Author SET Name = @name WHERE AuthorID = @id",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json({ AuthorID: authorId, Name: name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

app.delete("/authors/:id", async (req, res) => {
  const authorId = req.params.id;

  let connection;
  try {
    connection = await sql.connect(dbConfig);

    const request = connection.request();
    request.input("id", sql.Int, authorId);

    const result = await request.query(
      "delete from Author where AuthorID = @id",
    );

    if (result.rowsAffected[0] === 0) {
      res.status(404).json({ message: "Author not found" });
    } else {
      res.status(204).json({ message: "Author deleted susccessfully" });
    }
  } catch (error) {
    console.error("error executing query", error);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

// Publishers
app.get("/publishers", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);

    const result = await connection
      .request()
      .query("select PublisherID, Name from Publisher");

    console.log("Query result", result.recordset);

    res.status(200).json(result.recordset);
  } catch (error) {
    console.error("error executing query", error);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

app.get("/publishers/:id", async (req, res) => {
  const authorId = req.params.id;

  let connection;
  try {
    connection = await sql.connect(dbConfig);

    const request = connection.request();
    request.input("id", sql.Int, authorId);

    const result = await request.query(
      "select PublisherID, Name from Publisher where PublisherID = @id",
    );

    console.log("Query result", result.recordset);

    res.status(200).json(result.recordset);
  } catch (error) {
    console.error("error executing query", error);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

app.post("/publishers", async (req, res) => {
  const { id, name } = req.body;

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    request.input("name", name);
    const result = await request.query(
      "INSERT INTO Publisher (PublisherID, Name) OUTPUT INSERTED.* VALUES (@id, @name)",
    );
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

app.put("/publishers/:id", async (req, res) => {
  const publisherId = parseInt(req.params.id);
  if (isNaN(publisherId)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { name } = req.body;

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", publisherId);
    request.input("name", name);
    const result = await request.query(
      "UPDATE Publisher SET Name = @name WHERE PublisherID = @id",
    );
    // An UPDATE that matches no row is not an error to SQL Server,
    // so the route has to check.
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json({ PublisherID: publisherId, Name: name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
});

app.delete("/publishers/:id", async (req, res) => {
  const publisherId = req.params.id;

  let connection;
  try {
    connection = await sql.connect(dbConfig);

    const request = connection.request();
    request.input("id", sql.Int, publisherId);

    const result = await request.query(
      "delete from Publisher where PublisherID = @id",
    );

    if (result.rowsAffected[0] === 0) {
      res.status(404).json({ message: "Publisher not found" });
    } else {
      res.status(204).json({ message: "Publisher deleted susccessfully" });
    }
  } catch (error) {
    console.error("error executing query", error);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

//wk 6

app.put("/books/:isbn/copies/:copyNo/rent", bookCopyController.rentCopy);

app.put("/books/:isbn/copies/:copyNo/return", bookCopyController.returnCopy);

app.get("/books/:isbn/copies/:copyNo", bookCopyController.displayISBNandCopyNo);

app.put("/books/:isbn/copies/:copyNo", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("isbn", sql.Char(10), req.params.isbn);
    request.input("copyNo", sql.TinyInt, req.params.copyNo);
    request.input("rentalRate", sql.SmallMoney, req.body.rentalRate);
    const result = await request.query(
      "UPDATE BookCopy SET RentalRate = @rentalRate OUTPUT INSERTED.* " +
        "WHERE ISBN = @isbn AND CopyNo = @copyNo",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

app.delete("/books/:isbn/copies/:copyNo", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("isbn", sql.Char(10), req.params.isbn);
    request.input("copyNo", sql.TinyInt, req.params.copyNo);
    const result = await request.query(
      "DELETE FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo",
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

//search
app.get("/books", bookController.searchBooks);

app.get("/books/:isbn", bookController.displayBookbyISBN);

app.post("/books", bookController.addBooks);

app.listen(port, () => {
  console.log(`bookcat-api listening on http://localhost:${port}`);
});

app.listen(3000, () => {
  console.log("Listening on port 3000");
});
