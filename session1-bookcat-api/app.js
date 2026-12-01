//const {config} = require("dotenv");
require("dotenv").config();
const express = require("express");
const sql = require("mssql"); // new line
const Joi = require("joi");

const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required(),
});
const Config = {
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT) || 1433,
  options: {
    trustServerCertificate: true,
  },
};

const app = express();
require("dotenv").config();

const port = 3000;

app.use(express.json());

console.log(process.env.DB_USER);
console.log(process.env.DB_PASSWORD);
console.log(process.env.DB_SERVER);
console.log(process.env.DB_DATABASE);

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
    const pool = await sql.connect(Config);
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
app.get("/authors", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(Config);

    const result = await connection
      .request()
      .query("select AuthorID, Name from Author");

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
    connection = await sql.connect(Config);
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
    connection = await sql.connect(Config);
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
    connection = await sql.connect(Config);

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
    connection = await sql.connect(Config);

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
    connection = await sql.connect(Config);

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
    connection = await sql.connect(Config);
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
    connection = await sql.connect(Config);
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
    connection = await sql.connect(Config);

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

async function checkAvailable(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(Config);
    const result = await connection
      .request()
      .input("isbn", sql.Char(10), isbn)
      .input("copyNo", sql.TinyInt, copyNo)
      .query(
        "SELECT Status FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo",
      );
    if (result.recordset.length === 0) return null;
    return result.recordset[0].Status === "D";
  } finally {
    if (connection) await connection.close();
  }
}

async function markRented(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(Config);
    await connection
      .request()
      .input("isbn", sql.Char(10), isbn)
      .input("copyNo", sql.TinyInt, copyNo)
      .query(
        "UPDATE BookCopy SET Status = 'M' WHERE ISBN = @isbn AND CopyNo = @copyNo",
      );
  } finally {
    if (connection) await connection.close();
  }
}

async function markReturned(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(Config);
    await connection
      .request()
      .input("isbn", sql.Char(10), isbn)
      .input("copyNo", sql.TinyInt, copyNo)
      .query(
        "UPDATE BookCopy SET Status = 'D' WHERE ISBN = @isbn AND CopyNo = @copyNo",
      );
  } finally {
    if (connection) await connection.close();
  }
}

app.put("/books/:isbn/copies/:copyNo/rent", async (req, res) => {
  //const isbn = req.params.isbn;
  //const copyNo = parseInt(req.params.copyNo);
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const isbn = value.isbn;
  const copyNo = value.copyNo;

  try {
    const available = await checkAvailable(isbn, copyNo);
    if (available === null) return res.status(404).json({ error: "Not found" });
    if (available === false)
      return res.status(409).json({ error: "Copy is already rented" });
    await markRented(isbn, copyNo);
    res.status(200).json({ ISBN: isbn, copyNo: copyNo, Status: "M" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.put("/books/:isbn/copies/:copyNo/return", async (req, res) => {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: "Not found" });
    if (available === true)
      return res.status(409).json({ error: "Copy is not rented" });
    await markReturned(value.isbn, value.copyNo);
    res
      .status(200)
      .json({ ISBN: value.isbn, copyNo: value.copyNo, Status: "D" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/books/:isbn/copies/:copyNo", async (req, res) => {
  console.log(req.params.isbn);
  console.log(req.params.copyNo);

  let connection;

  try {
    connection = await sql.connect(Config);
    const request = connection.request();
    request.input("isbn", sql.Char(10), req.params.isbn);
    request.input("copyNo", sql.Int, req.params.copyNo);
    const result = await request.query(
      "SELECT ISBN, CopyNo FROM BookCopy WHERE ISBN=@isbn AND CopyNo=@copyNo",
    );

    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Not found" });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

app.put("/books/:isbn/copies/:copyNo", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(Config);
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
    connection = await sql.connect(Config);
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
app.get("/books", async (req, res) => {
  const { title } = req.query;
  let connection;
  try {
    connection = await sql.connect(Config);
    const request = connection.request();
    let query =
      "SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book";
    if (title) {
      query += " WHERE Title LIKE '%' + @title + '%'";
      request.input("title", sql.VarChar(200), title);
    }
    const result = await request.query(query);
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  } finally {
    if (connection) await connection.close();
  }
});

app.get("/books/:isbn", async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(Config);
    const request = connection.request();
    request.input("isbn", sql.Char(10), req.params.isbn);
    const result = await request.query("SELECT * FROM Book WHERE ISBN = @isbn");
    if (result.recordset.length === 0) {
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

app.post("/books", async (req, res) => {
  const { isbn, title, yearPublish, publisherId, bookCat, authorId } = req.body;
  let connection;
  let transaction;
  try {
    connection = await sql.connect(Config);
    transaction = new sql.Transaction(connection);
    await transaction.begin();

    const bookRequest = transaction.request();
    bookRequest.input("isbn", sql.Char(10), isbn);
    bookRequest.input("title", sql.VarChar(200), title);
    bookRequest.input("yearPublish", sql.Char(4), yearPublish);
    bookRequest.input("publisherId", sql.SmallInt, publisherId);
    bookRequest.input("bookCat", sql.Char(2), bookCat);
    const bookResult = await bookRequest.query(
      "INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) " +
        "OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)",
    );

    const authorRequest = transaction.request();
    authorRequest.input("isbn", sql.Char(10), isbn);
    authorRequest.input("authorId", sql.SmallInt, authorId);
    await authorRequest.query(
      "INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)",
    );

    await transaction.commit();
    res.status(201).json(bookResult.recordset[0]);
  } catch (err) {
    console.error(err);
    if (transaction) {
      try {
        await transaction.rollback();
      } catch (rollbackErr) {
        console.error(rollbackErr);
      }
    }
    res.status(500).json({ error: "Database error" });
  } finally {
    if (connection) await connection.close();
  }
});

app.listen(port, () => {
  console.log(`bookcat-api listening on http://localhost:${port}`);
});

app.listen(3000, () => {
  console.log("Listening on port 3000");
});
