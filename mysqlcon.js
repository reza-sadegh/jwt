var mysql = require('mysql2');
 
var con = mysql.createConnection({
//   host: "localhost",
   host: "192.168.10.12",

  user: "reza",
  password: "123",
  database: "mydb"
});
 
con.connect(function(err) {
  if (err) throw err;
  con.query("SELECT * FROM persons", function (err, result, fields) {
    if (err) throw err;
for (let i = 0; i < result.length; i++) {
    console.log(result[i].id+" "+result[i].name +" "+result[i].family+
        " "+result[i].hire_date.toLocaleDateString("fa-IR"));
}
    con.end();
  });
});
