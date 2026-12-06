const sql = require("mssql");
const  dbConfig  = require("../dbConfig");

async function getAllAuthors() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);

    const result = await connection
      .request()
      .query("select AuthorID, Name from Author");

    console.log("Query result", result.recordset);
    console.log("result recordset in model: ", result.recordset);
    return result.recordset;
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

async function getByID(id) {

  let connection;
  try {
    connection = await sql.connect(dbConfig);

    const request = connection.request();
    request.input("id", sql.Int, id);

    const result = await request.query(
      "select authorID, Name from Author where AuthorID = @id",
    );

    console.log("Query result", result.recordset);
    return request.recordset[0];

  } finally {
    if (connection) {
      await connection.close();
    }
  }
}
async function addAuthor(id, name) {

  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    request.input("name", name);
    const result = await request.query(
      "INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)",
    );

    return result.recordset[0];
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
}

async function updateAuthor(id,name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input("id", id);
    request.input("name", name);
    const result = await request.query(
      "UPDATE Author SET Name = @name WHERE AuthorID = @id",
    );
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
}

async function deleteAuthor(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);

    const request = connection.request();
    request.input("id", sql.Int, id);

    const result = await request.query(
      "delete from Author where AuthorID = @id",
    );
    return result.recordset[0];
    
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

module.exports = { getAllAuthors, getByID, addAuthor, updateAuthor, deleteAuthor };
