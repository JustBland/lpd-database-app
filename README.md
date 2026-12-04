
# LPD Database Management System

This is a database project for CMPS 460 at UL Lafayette, taught by Dr. Aminul Islam. It was created by Justus Blanchard and Jacob Broussard.

## Technologies

- HTML, CSS, and javaScript
- Node.js
- Express.js
- MariaDB
- SQL

## Prerequisites

- Node.js and npm
- XAMPP

## Installation

1. Download and extract the project ZIP and open a terminal in the project directory.
2. Run `npm ci`
3. Create a copy of `.env.example` named `.env`. Update the config values to match you local MariaDB installation. **Note: it is likely the values provided in the template will work assuming a clean XAMPP installation.**
4. Open XAMPP and start the MySQL Database and Apache Web Server. **Note: The demo will not work if XAMPP's Database and Apache service aren't started.**
5. Open a shell with XAMPP. Navigate to the lpd_database_app directory and start the MySQL command line (CLI) by running `mysql -u root`.
6. In MySQL's CLI, run `source lpd.db.create.sql;` This creates a new, populated database in XAMPP's database. It is needed to demo the app with a populated database.
7. Exit the MySQL CLI and run `node server.js`. Give the server a few minutes to start. Once it's started, open a browser and type http://localhost:3000 into the URL bar, which should take you to the app.

After these steps, you should be greeted by a homepage. From there, you can navigate to each page and modify the data within each table.

## Features

- Position management
- Officer management
- Case management
- Evidence management
- Evidence checkout management
- Create, read, update, and delete operations
- SQL injection prevention through parameterized queries
- Safe rendering of database records
