
# LPD Database App

This is a database project for CMPS 460 at UL Lafayette, taught by Dr. Aminul Islam. It was created by Justus Blanchard and Jacob Broussard.

Steps for running this application are as follows:

1. Download and install Node.js from the [Node.js website](https://nodejs.org/en/download).
2. Open XAMPP and start the MySQL Database and Apache Web Server. **Note: The demo will not work if XAMPP's Database and Apache service aren't started.**
3. Unzip this project's files and locate `lpd_db_create.sql`.
4. Open a terminal or command prompt. Navigate to the lpd_database_app directory and open the MySQL command line (CLI) by running `mysql -u root`.
5. In MySQL's CLI, run `source lpd.db.create.sql;` This creates a new, populated database in XAMPP's database. It is needed to demo the rest of the app.
6. Exit the MySQL CLI and run `node server.js`. Give the server a few minutes to start. Once it's started, open a browser and type http://localhost:3000/index.html into the URL bar, which should take you to the app.

After these steps, you should be greeted by a homepage. From there, you can navigate to each page and modify the data within each table.
