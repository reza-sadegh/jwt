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
//     console.log(result[0].family);
//     .toLocaleDateString("fa-IR");
    con.end();
  });
});

// CREATE TABLE `persons` (
// 	`id` INT(11) NOT NULL AUTO_INCREMENT,
// 	`name` VARCHAR(12) NOT NULL,
// 	`family` VARCHAR(20) NOT NULL,
// 	`jub` VARCHAR(10) NOT NULL,
// 	`hire_date` DATE NOT NULL,
// 	PRIMARY KEY (`id`)
// )
// COLLATE='utf8mb4_general_ci'
// ENGINE=InnoDB
// AUTO_INCREMENT=4
// ;
