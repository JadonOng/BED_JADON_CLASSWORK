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

module.exports = { getAllAuthors };
